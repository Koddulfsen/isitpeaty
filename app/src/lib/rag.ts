import { db } from "./db";

export type PeatChunk = {
  articleTitle: string;
  chunkText: string;
  sourceUrl: string;
  distance: number;
  keywordMatch: boolean;
};

async function embedQuery(text: string): Promise<number[]> {
  const res = await fetch("https://api.voyageai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.VOYAGE_API_KEY}`,
    },
    body: JSON.stringify({
      input: [text],
      model: "voyage-3-large",
      input_type: "query",
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Voyage API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.data[0].embedding;
}

export async function queryPeatChunks(
  query: string,
  topK: number = 8,
  keywordQuery?: string
): Promise<PeatChunk[]> {
  const embedding = await embedQuery(query);

  // Hybrid search: keyword matches first, then fill with vector results
  const keyword = keywordQuery ?? query;
  const keywordPattern = `%${keyword.toLowerCase()}%`;

  let keywordResults;
  try {
    keywordResults = await db.execute({
      sql: `SELECT article_title, chunk_text, source_url
            FROM peat_chunks
            WHERE lower(chunk_text) LIKE ?
            LIMIT ?`,
      args: [keywordPattern, Math.ceil(topK / 2)],
    });
    console.log(`[rag] Keyword "${keyword}": ${keywordResults.rows.length} matches`);
  } catch (e) {
    console.error("[rag] Keyword search failed:", e);
    keywordResults = { rows: [] };
  }

  const vectorResults = await db.execute({
    sql: `SELECT article_title, chunk_text, source_url,
          vector_distance_cos(embedding, vector32(?)) as distance
          FROM peat_chunks
          ORDER BY distance
          LIMIT ?`,
    args: [JSON.stringify(embedding), topK],
  });
  console.log(`[rag] Vector "${query.slice(0, 40)}": ${vectorResults.rows.length} results`);

  // Merge: keyword matches first (boosted), then vector results (deduplicated)
  const seen = new Set<string>();
  const merged: PeatChunk[] = [];

  for (const row of keywordResults.rows) {
    const key = `${row.article_title}:${(row.chunk_text as string).slice(0, 50)}`;
    if (!seen.has(key)) {
      seen.add(key);
      merged.push({
        articleTitle: row.article_title as string,
        chunkText: row.chunk_text as string,
        sourceUrl: row.source_url as string,
        distance: 0,
        keywordMatch: true,
      });
    }
  }

  for (const row of vectorResults.rows) {
    const key = `${row.article_title}:${(row.chunk_text as string).slice(0, 50)}`;
    if (!seen.has(key) && merged.length < topK) {
      seen.add(key);
      merged.push({
        articleTitle: row.article_title as string,
        chunkText: row.chunk_text as string,
        sourceUrl: row.source_url as string,
        distance: row.distance as number,
        keywordMatch: false,
      });
    }
  }

  console.log(`[rag] Final: ${merged.length} chunks (${keywordResults.rows.length} keyword + ${merged.length - keywordResults.rows.length} vector)`);
  return merged;
}
