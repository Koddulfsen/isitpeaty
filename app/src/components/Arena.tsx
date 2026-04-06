"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import ReactMarkdown from "react-markdown";

type ArenaMessage = {
  agent: string;
  phase: "selection" | "research" | "arena" | "moderator" | "synthesis" | "agent-state";
  content: string;
  summary?: string;
  round: number;
  arenaGroup?: string;
  state?: "waiting" | "researching" | "searching";
  searchQuery?: string;
};

type AgentStatus = {
  slug: string;
  name: string;
  color: string;
  state: "waiting" | "researching" | "searching" | "done";
  searchQuery?: string;
  message?: ArenaMessage;
};

const AGENT_META: Record<string, { name: string; color: string }> = {
  "peat-rag": { name: "Peat's Writings", color: "text-blue-400" },
  moderator: { name: "Verdict", color: "text-amber-500" },
};

// ---------------------------------------------------------------------------
// Verdict parser
// ---------------------------------------------------------------------------

function parseVerdict(content: string) {
  // Strip markdown formatting for reliable parsing
  const clean = content.replace(/\*\*/g, "").replace(/^#{1,3}\s*/gm, "");

  const scoreMatch = clean.match(/Score:\s*(\d+\.?\d*)/);
  const verdictMatch = clean.match(/Verdict:\s*(.+)/);

  // Extract text between labeled sections
  function between(label: string, nextLabels: string[]): string | null {
    const startRe = new RegExp(`${label}:\\s*\\n?`);
    const m = clean.match(startRe);
    if (!m) return null;
    const start = m.index! + m[0].length;
    let end = clean.length;
    for (const next of nextLabels) {
      const nextRe = new RegExp(`\\n+${next}:`);
      const nm = clean.slice(start).match(nextRe);
      if (nm) end = Math.min(end, start + nm.index!);
    }
    const result = clean.slice(start, end).trim();
    return result || null;
  }

  return {
    score: scoreMatch ? parseFloat(scoreMatch[1]) : null,
    verdict: verdictMatch?.[1]?.trim() ?? null,
    breakdown: between("Breakdown", ["Peat Quote"]),
    peatQuote: between("Peat Quote", []),
    assumptions: null,
    disagreements: null,
  };
}

function scoreColor(score: number | null): string {
  if (!score) return "text-zinc-400";
  if (score >= 8) return "text-emerald-400";
  if (score >= 6) return "text-yellow-400";
  if (score >= 4) return "text-orange-400";
  return "text-red-400";
}

function scoreBorder(score: number | null): string {
  if (!score) return "border-zinc-700";
  if (score >= 8) return "border-emerald-700/50";
  if (score >= 6) return "border-yellow-700/50";
  if (score >= 4) return "border-orange-700/50";
  return "border-red-700/50";
}

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

function AgentCard({ message }: { message: ArenaMessage }) {
  const [expanded, setExpanded] = useState(false);
  const meta = AGENT_META[message.agent] ?? {
    name: message.agent,
    color: "text-zinc-400",
  };

  const displayText = expanded
    ? message.content
    : message.summary || message.content;
  const canExpand = message.summary && message.content !== message.summary;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
      <div className="px-3 py-2 border-b border-zinc-800/50 flex items-center justify-between">
        <span className={`text-xs font-semibold ${meta.color}`}>
          {meta.name}
        </span>
        {canExpand && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            {expanded ? "Summary" : "Full analysis"}
          </button>
        )}
      </div>
      <div className="px-3 py-2.5 prose-agent">
        <ReactMarkdown>{displayText}</ReactMarkdown>
      </div>
    </div>
  );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-center gap-3 pt-6 pb-3">
      <div className="flex-1 h-px bg-zinc-800" />
      <div className="text-center">
        <span className="text-xs text-zinc-500 uppercase tracking-wider">
          {title}
        </span>
        {subtitle && (
          <p className="text-[10px] text-zinc-600 mt-0.5">{subtitle}</p>
        )}
      </div>
      <div className="flex-1 h-px bg-zinc-800" />
    </div>
  );
}

function SelectionSection({ message }: { message: ArenaMessage }) {
  // Extract agent names from content like: 'Selecting agents for "query": Name1, Name2'
  const lastColonIdx = message.content.lastIndexOf(": ");
  const agentsPart = lastColonIdx !== -1 ? message.content.slice(lastColonIdx + 2) : "";
  const agentNames = agentsPart
    ? agentsPart.split(", ").map((n) => n.trim())
    : [];

  return (
    <div>
      <SectionHeading title="Agent Selection" />
      <div className="flex flex-wrap gap-2 justify-center">
        {agentNames.map((name, i) => {
          const slug = Object.keys(AGENT_META).find(
            (k) =>
              AGENT_META[k].name.toLowerCase() ===
              name.toLowerCase().replace("the ", "")
          );
          const meta = slug ? AGENT_META[slug] : null;
          return (
            <span
              key={i}
              className={`text-xs px-3 py-1 rounded-full border border-zinc-700 ${
                meta?.color ?? "text-zinc-400"
              } bg-zinc-900`}
            >
              {meta?.name ?? name}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function AgentPlaceholder({ agent }: { agent: AgentStatus }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden">
      <div className="px-3 py-2 border-b border-zinc-800/50">
        <span className={`text-xs font-semibold ${agent.color}`}>
          {agent.name}
        </span>
      </div>
      <div className="px-3 py-6 flex flex-col items-center justify-center gap-1">
        {agent.state === "waiting" && (
          <span className="text-[11px] text-zinc-600">Waiting...</span>
        )}
        {agent.state === "researching" && (
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
            <span className="text-[11px] text-zinc-500">Researching...</span>
          </div>
        )}
        {agent.state === "searching" && (
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
              <span className="text-[11px] text-zinc-500">Searching...</span>
            </div>
            {agent.searchQuery && (
              <p className="text-[10px] text-zinc-600 italic text-center px-2 line-clamp-2">
                &quot;{agent.searchQuery}&quot;
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ResearchSection({ agents }: { agents: AgentStatus[] }) {
  const doneCount = agents.filter((a) => a.state === "done").length;

  return (
    <div>
      <SectionHeading
        title="Individual Research"
        subtitle={`${doneCount}/${agents.length} agents complete`}
      />
      <div className="flex gap-3 overflow-x-auto pb-2">
        {agents.map((agent) => (
          <div key={agent.slug} className="min-w-[220px] flex-1">
            {agent.state === "done" && agent.message ? (
              <AgentCard message={agent.message} />
            ) : (
              <AgentPlaceholder agent={agent} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ModeratorCard({ message }: { message: ArenaMessage }) {
  const [expanded, setExpanded] = useState(false);
  const preview =
    message.content.length > 300
      ? message.content.slice(0, 300) + "..."
      : message.content;

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-lg overflow-hidden">
      <div className="px-3 py-2 border-b border-zinc-800/50 flex items-center justify-between">
        <span className="text-xs font-semibold text-amber-500">Moderator</span>
        {message.content.length > 300 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            {expanded ? "Collapse" : "Full review"}
          </button>
        )}
      </div>
      <div className="px-3 py-2.5 prose-agent prose-agent-muted">
        <ReactMarkdown>{expanded ? message.content : preview}</ReactMarkdown>
      </div>
    </div>
  );
}

function DiscussionSection({
  round,
  moderator,
  agents,
}: {
  round: number;
  moderator: ArenaMessage;
  agents: ArenaMessage[];
}) {
  // Group agents by arenaGroup for multi-arena support
  const arenaGroups = new Map<string, ArenaMessage[]>();
  for (const msg of agents) {
    const group = msg.arenaGroup || "default";
    if (!arenaGroups.has(group)) arenaGroups.set(group, []);
    arenaGroups.get(group)!.push(msg);
  }
  const groups = [...arenaGroups.entries()];

  return (
    <div>
      <SectionHeading
        title={agents.length > 0 ? `Arena Round ${round}` : "Moderator Review"}
        subtitle={
          agents.length > 0
            ? `${groups.length} arena${groups.length > 1 ? "s" : ""}, ${agents.length} agents`
            : undefined
        }
      />
      <div className="space-y-3">
        <ModeratorCard message={moderator} />
        {groups.length > 0 && (
          <div className="flex gap-3 overflow-x-auto pb-2">
            {groups.map(([groupId, groupAgents]) => (
              <div
                key={groupId}
                className="min-w-[280px] flex-1 bg-zinc-950/50 border border-zinc-800/50 rounded-lg p-3 space-y-2"
              >
                <p className="text-[10px] text-zinc-600 uppercase tracking-wider">
                  {groupId.replace(/round-\d+-/, "").replace("-", " ")}
                </p>
                {groupAgents.map((msg, i) => (
                  <AgentCard key={i} message={msg} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SynthesisSection({ message }: { message: ArenaMessage }) {
  const [showRaw, setShowRaw] = useState(false);
  const verdict = parseVerdict(message.content);

  if (!verdict.score) {
    // Fallback if parsing fails
    return (
      <div>
        <SectionHeading title="Final Verdict" />
        <div className="bg-zinc-900 border border-amber-700/50 rounded-xl p-4">
          <p className="text-sm text-zinc-200 whitespace-pre-wrap">
            {message.content}
          </p>
        </div>
      </div>
    );
  }

  function peatPortrait(score: number | null): string {
    if (!score) return "/4+.png";
    if (score >= 8) return "/8+.png";
    if (score >= 6) return "/6+.png";
    if (score >= 4) return "/4+.png";
    return "/0+.png";
  }

  const hasPeatQuote =
    verdict.peatQuote &&
    verdict.peatQuote !== "None" &&
    verdict.peatQuote !== "none";

  return (
    <div>
      <SectionHeading title="Final Verdict" />
      <div
        className={`bg-zinc-900 border ${scoreBorder(
          verdict.score
        )} rounded-xl p-5 space-y-5`}
      >
        {/* Peat Portrait + Speech Bubble */}
        <div className="flex items-start gap-4">
          <img
            src={peatPortrait(verdict.score)}
            alt="Ray Peat"
            className="w-36 h-36 rounded-lg object-cover shrink-0"
          />
          <div className="flex-1 flex flex-col gap-2">
            {/* Score + Verdict */}
            <div className="flex items-baseline gap-3">
              <div
                className={`text-4xl font-bold ${scoreColor(verdict.score)}`}
              >
                {verdict.score?.toFixed(1)}
                <span className="text-lg text-zinc-600">/10</span>
              </div>
              <p className="text-base text-zinc-100 font-medium">
                {verdict.verdict}
              </p>
            </div>
            {/* Speech bubble with Peat quote */}
            {hasPeatQuote && (
              <div className="relative bg-zinc-800 rounded-lg p-3 text-sm text-zinc-300 italic">
                <div className="absolute -left-2 top-3 w-0 h-0 border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent border-r-[8px] border-r-zinc-800" />
                &ldquo;{verdict.peatQuote}&rdquo;
              </div>
            )}
          </div>
        </div>

        {/* Breakdown */}
        {verdict.breakdown && (
          <p className="text-sm text-zinc-300 leading-relaxed">
            {verdict.breakdown}
          </p>
        )}

        {/* Raw toggle */}
        <button
          onClick={() => setShowRaw(!showRaw)}
          className="text-[10px] text-zinc-600 hover:text-zinc-400 transition-colors"
        >
          {showRaw ? "Hide raw output" : "Show raw output"}
        </button>
        {showRaw && (
          <pre className="text-[10px] text-zinc-500 whitespace-pre-wrap bg-zinc-950 rounded p-3 mt-1">
            {message.content}
          </pre>
        )}
      </div>
    </div>
  );
}

function LoadingIndicator({ phase }: { phase: string }) {
  const labels: Record<string, string> = {
    selection: "Selecting agents...",
    research: "Agents researching...",
    moderator: "Moderator reviewing...",
    arena: "Agents discussing...",
    synthesis: "Synthesizing verdict...",
  };

  return (
    <div className="flex justify-center py-6">
      <div className="flex items-center gap-2 text-zinc-500 text-sm">
        <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
        {labels[phase] ?? "Working..."}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Section grouping
// ---------------------------------------------------------------------------

type Discussion = {
  round: number;
  moderator: ArenaMessage;
  agents: ArenaMessage[];
};

function groupSections(messages: ArenaMessage[]) {
  const selection = messages.find((m) => m.phase === "selection");

  const discussions: Discussion[] = [];
  const moderatorMsgs = messages.filter((m) => m.phase === "moderator");
  const arenaMsgs = messages.filter((m) => m.phase === "arena");

  for (const mod of moderatorMsgs) {
    const roundAgents = arenaMsgs.filter((a) => a.round === mod.round);
    discussions.push({ round: mod.round, moderator: mod, agents: roundAgents });
  }

  const synthesis = messages.find((m) => m.phase === "synthesis");

  return { selection, discussions, synthesis };
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

type ArenaProps = {
  query: string;
};

export function Arena({ query }: ArenaProps) {
  const [messages, setMessages] = useState<ArenaMessage[]>([]);
  const [researchAgents, setResearchAgents] = useState<AgentStatus[]>([]);
  const [status, setStatus] = useState<"loading" | "done" | "error">(
    "loading"
  );
  const [currentPhase, setCurrentPhase] = useState("selection");
  const bottomRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const { selection, discussions, synthesis } = useMemo(
    () => groupSections(messages),
    [messages]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, researchAgents]);

  function stopPipeline() {
    abortRef.current?.abort();
    setStatus("done");
  }

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const controller = new AbortController();
    abortRef.current = controller;

    async function run() {
      try {
        const res = await fetch("/api/arena", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query }),
          signal: controller.signal,
        });

        const reader = res.body?.getReader();
        if (!reader) throw new Error("No reader");

        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            const data = line.replace(/^data: /, "").trim();
            if (!data || data === "[DONE]") {
              if (data === "[DONE]") setStatus("done");
              continue;
            }

            try {
              const parsed: ArenaMessage = JSON.parse(data);
              if ((parsed as unknown as { error: boolean }).error) {
                setStatus("error");
                continue;
              }

              if (parsed.phase === "agent-state") {
                setCurrentPhase("research");
                setResearchAgents((prev) => {
                  const existing = prev.find((a) => a.slug === parsed.agent);
                  if (existing) {
                    return prev.map((a) =>
                      a.slug === parsed.agent
                        ? { ...a, state: parsed.state ?? "waiting", searchQuery: parsed.searchQuery }
                        : a
                    );
                  }
                  const meta = AGENT_META[parsed.agent] ?? {
                    name: parsed.agent,
                    color: "text-zinc-400",
                  };
                  return [
                    ...prev,
                    {
                      slug: parsed.agent,
                      name: meta.name,
                      color: meta.color,
                      state: parsed.state ?? "waiting",
                      searchQuery: parsed.searchQuery,
                    },
                  ];
                });
              } else if (parsed.phase === "research") {
                setCurrentPhase(parsed.phase);
                setResearchAgents((prev) =>
                  prev.map((a) =>
                    a.slug === parsed.agent
                      ? { ...a, state: "done", message: parsed }
                      : a
                  )
                );
                setMessages((prev) => [...prev, parsed]);
              } else {
                setCurrentPhase(parsed.phase);
                setMessages((prev) => [...prev, parsed]);
              }
            } catch {
              // skip malformed
            }
          }
        }

        setStatus((prev) => (prev === "error" ? "error" : "done"));
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          setStatus("done");
        } else {
          setStatus("error");
        }
      }
    }

    run();
  }, [query]);

  return (
    <div className="max-w-4xl mx-auto px-4 pb-12">
      {/* Header */}
      <div className="py-6 text-center relative">
        {status === "loading" && (
          <button
            onClick={stopPipeline}
            className="absolute top-6 right-0 text-xs px-3 py-1.5 rounded-lg border border-zinc-700 text-zinc-400 hover:text-red-400 hover:border-red-700/50 transition-colors"
          >
            Stop
          </button>
        )}
        <p className="text-zinc-500 text-sm">Evaluating</p>
        <p className="text-zinc-100 text-lg font-medium mt-1">{query}</p>
      </div>

      {/* Sections */}
      <div className="space-y-2">
        {selection && <SelectionSection message={selection} />}
        {researchAgents.length > 0 && (
          <ResearchSection agents={researchAgents} />
        )}
        {discussions.map((d, i) => (
          <DiscussionSection
            key={`disc-${i}`}
            round={d.round}
            moderator={d.moderator}
            agents={d.agents}
          />
        ))}
        {synthesis && <SynthesisSection message={synthesis} />}
      </div>

      {/* Loading / Error states */}
      {status === "loading" && <LoadingIndicator phase={currentPhase} />}

      {status === "error" && (
        <div className="text-center py-6 text-red-400 text-sm">
          Something went wrong. Try again.
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
