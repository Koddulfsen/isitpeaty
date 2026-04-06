import { anthropic } from "./anthropic";
import { queryPeatChunks } from "./rag";
import { db } from "./db";
import { getUniqueSlug } from "./slugify";
import { tweetSearchResult } from "./twitter";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ArenaMessage = {
  agent: string;
  phase:
    | "selection"
    | "research"
    | "arena"
    | "moderator"
    | "synthesis"
    | "agent-state";
  content: string;
  summary?: string;
  round: number;
  arenaGroup?: string;
  state?: "waiting" | "researching" | "searching";
  searchQuery?: string;
};

const MODEL = "claude-haiku-4-5-20251001";

const PEAT_SYSTEM_PROMPT = `You are the analyst for "Is It Peaty?" — a platform that evaluates anything through Ray Peat's bioenergetics framework.

You receive excerpts from Peat's actual published articles.

## Your job:
Find what Peat said about the topic. Then score how peaty it is.

The score (1.0-10.0) means: would Peat approve of this? If Peat recommended it, it's peaty. If Peat warned against it, it's not peaty. Caveats and conditions can nudge the score a bit, but not a lot. Simple.

## Peat's Core Principles (for when excerpts don't cover the topic):
Pro: oxidative metabolism, sugar, fructose, orange juice, saturated fat, thyroid/T3, progesterone, CO2, light/sunlight, calcium, salt, aspirin, gelatin/glycine, warmth, vitamins D/A/E/K
Anti: PUFA/seed oils, estrogen dominance, serotonin, cortisol/stress, lactic acid, endotoxin, iron excess, cold exposure

## Output:

### Analysis
What Peat said, with article citations. Bullet points. Be direct.

### FINAL VERDICT
Score: [1.0-10.0]
Verdict: [One-liner]
Breakdown: [2-3 sentences max]
Peat Quote: [A real quote from the excerpts, or "None"]

Respond in the same language as the query.`;

// ---------------------------------------------------------------------------
// Rate limit retry
// ---------------------------------------------------------------------------

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 5): Promise<T> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      const isRateLimit =
        error instanceof Error &&
        (error.message.includes("429") ||
          error.message.includes("rate") ||
          (error as { status?: number }).status === 429);

      if (!isRateLimit || attempt === maxRetries) throw error;

      const retryAfterMatch =
        error instanceof Error && error.message.match(/retry-after.*?(\d+)/i);
      const waitSec = retryAfterMatch ? parseInt(retryAfterMatch[1]) : 60;
      const waitMs = Math.min(waitSec * 1000, 120000);

      console.log(
        `[arena] Rate limited, waiting ${waitMs / 1000}s (attempt ${attempt + 1}/${maxRetries})`
      );
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw new Error("Unreachable");
}

// ---------------------------------------------------------------------------
// Main Pipeline
// ---------------------------------------------------------------------------

export async function* runArena(
  query: string
): AsyncGenerator<ArenaMessage, void, unknown> {
  // Announce
  yield {
    agent: "peat-rag",
    phase: "selection",
    content: `Searching Peat's writings for "${query}"`,
    round: 0,
  };

  yield {
    agent: "peat-rag",
    phase: "agent-state",
    content: "",
    round: 0,
    state: "researching",
  };

  // RAG search
  const chunks = await queryPeatChunks(query, 12, query);
  console.log(`[arena] RAG returned ${chunks.length} chunks (${chunks.filter(c => c.keywordMatch).length} keyword matches)`);

  const chunksText = chunks
    .map((c) => {
      const marker = c.keywordMatch
        ? `[KEYWORD MATCH]\n`
        : "";
      return `${marker}From "${c.articleTitle}" (${c.sourceUrl}):\n${c.chunkText}`;
    })
    .join("\n\n---\n\n");

  const keywordCount = chunks.filter((c) => c.keywordMatch).length;
  const keywordNote =
    keywordCount > 0
      ? `\n\nNote: ${keywordCount} excerpts directly mention "${query}" (marked [KEYWORD MATCH]).`
      : "";

  const userMessage = `The following excerpts are from Ray Peat's actual published articles.\n\n${chunksText}\n\n---${keywordNote}\n\nEvaluate: "${query}"`;

  // Single agent call
  const response = await withRetry(() =>
    anthropic.messages.create({
      model: MODEL,
      max_tokens: 3000,
      system: PEAT_SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    })
  );

  console.log(
    `[arena] peat-rag: ${response.usage.input_tokens} input / ${response.usage.output_tokens} output tokens`
  );

  const content =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Split into analysis + verdict
  const verdictIdx = content.indexOf("FINAL VERDICT");
  let score: number | null = null;

  if (verdictIdx !== -1) {
    const analysis = content.slice(0, verdictIdx).trim();
    const verdict = content.slice(verdictIdx);

    const scoreMatch = verdict.match(/Score:\s*(\d+\.?\d*)/);
    score = scoreMatch ? parseFloat(scoreMatch[1]) : null;

    yield {
      agent: "peat-rag",
      phase: "research",
      content: analysis,
      round: 0,
    };

    yield {
      agent: "moderator",
      phase: "synthesis",
      content: verdict,
      round: 1,
    };
  } else {
    yield {
      agent: "moderator",
      phase: "synthesis",
      content,
      round: 1,
    };
  }

  // Save search log
  try {
    await db.execute({
      sql: "INSERT INTO searches (query, score) VALUES (?, ?)",
      args: [query, score],
    });
  } catch (e) {
    console.error("[arena] Failed to save search:", e);
  }

  // Save to entries for permanent result page
  let slug: string | null = null;
  try {
    // Check if this query already has an entry
    const existing = await db.execute({
      sql: "SELECT slug FROM entries WHERE LOWER(query) = LOWER(?)",
      args: [query],
    });

    if (existing.rows.length > 0) {
      slug = existing.rows[0].slug as string;
    } else {
      slug = await getUniqueSlug(query);
      const verdictText = content.match(/Verdict:\s*(.+)/)?.[1]?.trim() ?? null;
      const breakdownText = content.match(/Breakdown:\s*([\s\S]*?)(?:\nPeat Quote:|$)/)?.[1]?.trim() ?? null;
      const peatQuoteText = content.match(/Peat Quote:\s*([\s\S]*?)$/)?.[1]?.trim() ?? null;
      const analysisRaw = verdictIdx !== -1 ? content.slice(0, verdictIdx).trim() : null;
      const synthesisRaw = verdictIdx !== -1 ? content.slice(verdictIdx) : content;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      await db.execute({
        sql: `INSERT INTO entries (id, slug, query, title, score, verdict, breakdown, peat_quote, analysis_raw, synthesis_raw, status)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'complete')`,
        args: [id, slug, query, query, score, verdictText, breakdownText, peatQuoteText, analysisRaw, synthesisRaw],
      });

      // Auto-tweet (fire and forget — don't block the response)
      if (score !== null) {
        tweetSearchResult(query, score, slug).catch(() => {});
      }
    }

    yield {
      agent: "system",
      phase: "selection",
      content: slug,
      round: 0,
      state: undefined,
      searchQuery: undefined,
    } as unknown as ArenaMessage;
  } catch (e) {
    console.error("[arena] Failed to save entry:", e);
  }
}
