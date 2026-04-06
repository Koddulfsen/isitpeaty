"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import { LiveChat } from "@/components/LiveChat";

// ── Types ──
type ArenaMessage = {
  agent: string;
  phase: "selection" | "research" | "arena" | "moderator" | "synthesis" | "agent-state";
  content: string;
  round: number;
  state?: "waiting" | "researching" | "searching";
};

// ── Verdict parser ──
function parseVerdict(content: string) {
  const clean = content.replace(/\*\*/g, "").replace(/^#{1,3}\s*/gm, "");
  const scoreMatch = clean.match(/Score:\s*(\d+\.?\d*)/);
  const verdictMatch = clean.match(/Verdict:\s*(.+)/);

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
    return clean.slice(start, end).trim() || null;
  }

  return {
    score: scoreMatch ? parseFloat(scoreMatch[1]) : null,
    verdict: verdictMatch?.[1]?.trim() ?? null,
    breakdown: between("Breakdown", ["Peat Quote"]),
    peatQuote: between("Peat Quote", []),
  };
}

// ── Score circle (liquid fill) ──
function ScoreCircle({ score, size = 160 }: { score: number; size?: number }) {
  const pct = (score / 10) * 100;
  const r = size / 2;
  const border = Math.max(4, size * 0.035);
  const innerR = r - border;
  const fillY = size - (pct / 100) * size;
  const color = score >= 7 ? "#f97316" : score >= 4 ? "#eab308" : "#ef4444";
  const borderColor = score >= 7 ? "#c2410c" : score >= 4 ? "#a16207" : "#b91c1c";
  const fontSize = size * 0.22;

  return (
    <div className="inline-block relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <clipPath id={`clip-${score}-${size}`}>
            <circle cx={r} cy={r} r={innerR} />
          </clipPath>
        </defs>
        <circle cx={r} cy={r} r={r - border / 2} fill="none" stroke={borderColor} strokeWidth={border} />
        <rect x={0} y={fillY} width={size} height={size - fillY} fill={color} opacity={0.2} clipPath={`url(#clip-${score}-${size})`} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-bold tabular-nums" style={{ color, fontSize, letterSpacing: "-0.04em" }}>
          {score.toFixed(1)}
        </span>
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

// ── Peat titles ──
function peatTitle(score: number): string {
  if (score >= 9.8) return "Gigachad Raypist Maxxing Enjoyer";
  if (score >= 9) return "Turbo Raypist";
  if (score >= 7) return "Certified Raypist";
  if (score >= 6) return "Aspiring RayPeast";
  if (score >= 4) return "Curious Peatard";
  if (score >= 2) return "Certified Peatard";
  return "Absolute Peatard";
}

function titleColor(score: number): string {
  if (score >= 9.8) return "text-orange-400";
  if (score >= 7) return "text-orange-500";
  if (score >= 6) return "text-amber-500";
  if (score >= 4) return "text-[#a09880]";
  return "text-red-400";
}

// ── Live search feed ──
type RecentSearch = { query: string; score: number; createdAt: string; slug: string | null };

function LiveFeed() {
  const [feed, setFeed] = useState<RecentSearch[]>([]);
  const knownRef = useRef<Set<string>>(new Set());

  // Fetch and poll every 5s
  useEffect(() => {
    function poll() {
      fetch("/api/recent-searches")
        .then((r) => r.json())
        .then((data: RecentSearch[]) => {
          const newItems: RecentSearch[] = [];
          for (const s of data) {
            const key = `${s.query}-${s.score}-${s.createdAt}`;
            if (!knownRef.current.has(key)) {
              knownRef.current.add(key);
              newItems.push(s);
            }
          }
          if (newItems.length > 0) {
            setFeed((prev) => [...newItems, ...prev].slice(0, 8));
          }
        })
        .catch(() => {});
    }

    poll();
    const interval = setInterval(poll, 5000);
    return () => clearInterval(interval);
  }, []);

  if (feed.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 items-end pointer-events-none">
      {feed.map((s, i) => {
        const inner = (
          <>
            <span className={`text-xs font-semibold ${titleColor(s.score)}`}>
              {peatTitle(s.score)}
            </span>
            <span className="text-xs text-[#6a6050] mx-1.5">searched</span>
            <span className="text-xs text-[#c8be9e]">&quot;{s.query}&quot;</span>
            <span className={`text-xs font-bold ml-1.5 ${s.score >= 7 ? "text-orange-500" : s.score >= 4 ? "text-amber-500" : "text-red-400"}`}>
              {s.score.toFixed(1)}
            </span>
          </>
        );
        const cls = "animate-feed-in px-4 py-2.5 rounded-2xl bg-[#18150e]/90 border border-[#302a20] backdrop-blur-sm";
        return s.slug ? (
          <a
            key={`${s.query}-${s.createdAt}`}
            href={`/s/${s.slug}`}
            className={`${cls} pointer-events-auto hover:border-[#504a38] transition-colors`}
            style={{ animationDelay: `${i * 100}ms` }}
          >
            {inner}
          </a>
        ) : (
          <div
            key={`${s.query}-${s.createdAt}`}
            className={cls}
            style={{ animationDelay: `${i * 100}ms` }}
          >
            {inner}
          </div>
        );
      })}
    </div>
  );
}

// ── Auth status type ──
type AuthStatus = {
  loggedIn: boolean;
  email?: string;
  subscriber: boolean;
  usage: { used: number; limit: number } | null;
};

// ── Main page ──
export default function Home() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [phase, setPhase] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [statusText, setStatusText] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [synthesis, setSynthesis] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [slug, setSlug] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [auth, setAuth] = useState<AuthStatus | null>(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [paywallEmail, setPaywallEmail] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginSent, setLoginSent] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Fetch auth status on mount and after auth redirects
  useEffect(() => {
    fetch("/api/auth/status").then(r => r.json()).then(setAuth).catch(() => {});

    // Clean up auth query params
    const params = new URLSearchParams(window.location.search);
    if (params.has("auth")) {
      window.history.replaceState(null, "", "/");
    }
  }, []);

  const isActive = phase !== "idle";

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setAnalysis("");
    setSynthesis("");
    setShowResults(false);
    setShowPaywall(false);
    setActiveQuery(query.trim());
    setPhase("loading");
    setStatusText("Searching Peat's writings...");

    // Delay showing results area so the slide-up finishes first
    setTimeout(() => setShowResults(true), 2000);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    (async () => {
      try {
        const res = await fetch("/api/arena", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: query.trim() }),
          signal: controller.signal,
        });

        // Handle usage limit
        if (res.status === 429) {
          const data = await res.json();
          setAuth(prev => prev ? { ...prev, usage: { used: data.used, limit: data.limit } } : prev);
          setShowPaywall(true);
          setPhase("idle");
          return;
        }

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
              if (data === "[DONE]") setPhase("done");
              continue;
            }

            try {
              const parsed: ArenaMessage = JSON.parse(data);
              if ((parsed as unknown as { error: boolean }).error) {
                setPhase("error");
                continue;
              }

              // Slug message from system — update URL
              if (parsed.agent === "system" && parsed.phase === "selection") {
                const newSlug = parsed.content;
                if (newSlug) {
                  setSlug(newSlug);
                  window.history.replaceState(null, "", `/s/${newSlug}`);
                }
                continue;
              }

              if (parsed.phase === "selection") {
                setStatusText("Searching Peat's writings...");
              } else if (parsed.phase === "agent-state") {
                setStatusText("Reading and analyzing excerpts...");
              } else if (parsed.phase === "research") {
                setStatusText("Forming verdict...");
                setAnalysis(parsed.content);
              } else if (parsed.phase === "synthesis") {
                setSynthesis(parsed.content);
                setPhase("done");
              }
            } catch {
              // skip malformed
            }
          }
        }

        setPhase((prev) => (prev === "error" ? "error" : "done"));
        // Refresh usage count
        fetch("/api/auth/status").then(r => r.json()).then(setAuth).catch(() => {});
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setPhase("error");
      }
    })();
  }, [query]);

  const verdict = synthesis ? parseVerdict(synthesis) : null;
  const hasPeatQuote = verdict?.peatQuote && verdict.peatQuote !== "None" && verdict.peatQuote !== "none";

  function handleNewSearch() {
    setPhase("idle");
    setQuery("");
    setActiveQuery("");
    setAnalysis("");
    setSynthesis("");
    setStatusText("");
    setShowResults(false);
    setSlug(null);
    setCopied(false);
    window.history.replaceState(null, "", "/");
  }

  return (
    <div className="min-h-screen bg-[#0e0c08] relative overflow-x-hidden">

      {/* Peat background */}
      <div
        className="fixed bottom-0 right-0 w-[900px] pointer-events-none"
        style={{
          maskImage: "linear-gradient(to top, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.1) 40%, transparent 75%), linear-gradient(to right, transparent 0%, black 25%, black 100%)",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.1) 40%, transparent 75%), linear-gradient(to right, transparent 0%, black 25%, black 100%)",
          maskComposite: "intersect",
          WebkitMaskComposite: "destination-in",
        }}
      >
        <img src="/peat-chad.png" alt="" className="w-full h-auto mix-blend-lighten" />
      </div>

      {/* Search section — slides from center to top */}
      <div
        className="relative z-10 w-full h-screen flex items-center justify-center p-8"
        style={{
          transform: isActive ? "translateY(-35vh)" : "translateY(0)",
          transition: "transform 2s cubic-bezier(0.7, 0, 0.15, 1)",
        }}
      >
        <div className="w-full max-w-4xl space-y-8 text-center">
          <div className={isActive ? "cursor-pointer" : ""} onClick={isActive ? handleNewSearch : undefined}>
            <h1 className="text-6xl font-bold text-orange-500 mb-3">
              Is It Peaty?
            </h1>
            <p className="text-[#a09880] text-xl">
              Evaluate anything through Ray Peat&apos;s bioenergetics framework
            </p>
          </div>

          <form onSubmit={handleSearch} className="relative max-w-4xl mx-auto w-full group">
            {/* Animated gradient border */}
            <div className="absolute rounded-full animate-border-glow -inset-[4px] opacity-0 group-focus-within:opacity-100 transition-all duration-400"
              style={{ background: "conic-gradient(from var(--border-angle, 0deg), #e8cfa0, #c9956a, #e8cfa0, #d4b896, #e8cfa0)" }}
            >
              <div className="absolute inset-[4px] rounded-full bg-[#18150e]" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="cold shower, raw milk, ibuprofen, AirPods..."
              className="relative w-full bg-[#18150e] border-[4px] border-transparent rounded-full px-10 py-8 pr-36 text-[#f5efe0] placeholder-[#6a6050] focus:outline-none text-xl"
              autoFocus
            />
            <button
              type="submit"
              disabled={!query.trim() || phase === "loading"}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-orange-500 text-white font-bold text-lg px-8 py-4 rounded-full border-b-[7px] border-orange-700 hover:border-b-[3px] hover:translate-y-[calc(-50%+4px)] active:border-b-0 active:translate-y-[calc(-50%+7px)] disabled:opacity-50 transition-all cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Usage counter + account — top right */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-3">
        {auth?.subscriber ? (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#18150e] border border-orange-500/30">
            <span className="text-xs text-orange-500 font-semibold">Unlimited</span>
            <span className="text-xs text-[#6a6050]">{auth.email}</span>
          </div>
        ) : (
          <>
            {auth?.usage && (
              <span className="text-xs text-[#6a6050]">
                {auth.usage.used}/{auth.usage.limit} free searches
              </span>
            )}
            {auth?.loggedIn ? (
              <span className="text-xs text-[#6a6050]">{auth.email}</span>
            ) : (
              <button
                onClick={() => setShowLogin(true)}
                className="text-xs text-[#a09880] hover:text-[#f5efe0] transition-colors cursor-pointer"
              >
                Log in
              </button>
            )}
          </>
        )}
      </div>

      {/* Paywall overlay */}
      {showPaywall && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#18150e] border-2 border-[#302a20] rounded-3xl p-8 max-w-md w-full text-center">
            <div className="text-5xl mb-4">🔒</div>
            <h2 className="text-2xl font-bold text-[#f5efe0] mb-2">You&apos;ve used all 5 free searches</h2>
            <p className="text-[#a09880] mb-6">Unlock unlimited searches for $2/month</p>

            <div className="space-y-3">
              <input
                type="email"
                value={paywallEmail}
                onChange={(e) => setPaywallEmail(e.target.value)}
                placeholder="Your email"
                className="w-full bg-[#0e0c08] border-2 border-[#302a20] rounded-full px-5 py-3 text-[#f5efe0] placeholder-[#6a6050] focus:outline-none focus:border-orange-500/60 text-sm"
              />
              <button
                onClick={async () => {
                  if (!paywallEmail.includes("@")) return;
                  const res = await fetch("/api/checkout", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: paywallEmail }),
                  });
                  const { url } = await res.json();
                  if (url) window.location.href = url;
                }}
                className="w-full bg-orange-500 text-white font-bold text-base px-6 py-3 rounded-full border-b-[5px] border-orange-700 hover:border-b-[2px] hover:mt-[3px] active:border-b-0 active:mt-[5px] transition-all cursor-pointer"
              >
                Subscribe — $2/mo
              </button>
            </div>

            <p className="text-[#6a6050] text-xs mt-4">Cancel anytime. Powered by Stripe.</p>

            <button
              onClick={() => setShowPaywall(false)}
              className="mt-4 text-[#6a6050] text-xs hover:text-[#a09880] cursor-pointer"
            >
              Maybe later
            </button>
          </div>
        </div>
      )}

      {/* Login modal */}
      {showLogin && (
        <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#18150e] border-2 border-[#302a20] rounded-3xl p-8 max-w-md w-full text-center">
            <h2 className="text-xl font-bold text-[#f5efe0] mb-2">Log in</h2>
            <p className="text-[#a09880] text-sm mb-6">We&apos;ll send you a magic link — no password needed</p>

            {loginSent ? (
              <div>
                <p className="text-orange-500 font-semibold mb-2">Check your email!</p>
                <p className="text-[#a09880] text-sm">We sent a login link to {loginEmail}</p>
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="Your email"
                  className="w-full bg-[#0e0c08] border-2 border-[#302a20] rounded-full px-5 py-3 text-[#f5efe0] placeholder-[#6a6050] focus:outline-none focus:border-orange-500/60 text-sm"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (!loginEmail.includes("@")) return;
                      fetch("/api/auth/login", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ email: loginEmail }),
                      }).then(() => setLoginSent(true));
                    }
                  }}
                />
                <button
                  onClick={async () => {
                    if (!loginEmail.includes("@")) return;
                    await fetch("/api/auth/login", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ email: loginEmail }),
                    });
                    setLoginSent(true);
                  }}
                  className="w-full bg-orange-500 text-white font-bold text-base px-6 py-3 rounded-full border-b-[5px] border-orange-700 hover:border-b-[2px] hover:mt-[3px] active:border-b-0 active:mt-[5px] transition-all cursor-pointer"
                >
                  Send magic link
                </button>
              </div>
            )}

            <button
              onClick={() => { setShowLogin(false); setLoginSent(false); }}
              className="mt-4 text-[#6a6050] text-xs hover:text-[#a09880] cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Live search feed — fixed bottom right */}
      <LiveFeed />
      <LiveChat />

      {/* Results — positioned just below the slid-up search bar */}
      {isActive && (
        <div
          className={`absolute z-10 w-full max-w-4xl left-1/2 -translate-x-1/2 px-4 pb-16 transition-opacity duration-700 ${showResults ? "opacity-100" : "opacity-0"}`}
          style={{ top: "32vh" }}
        >
          {/* Loading */}
          {phase === "loading" && !analysis && (
            <div className="flex items-center justify-center gap-3 py-16">
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
              <span className="text-[#a09880] text-sm">{statusText}</span>
            </div>
          )}

          {/* Verdict */}
          {verdict?.score && (
            <div className="animate-fade-in text-center">
              <div className="mb-6">
                <ScoreCircle score={verdict.score} />
              </div>

              <p className="text-2xl text-[#f5efe0] mb-2 font-semibold">{verdict.verdict}</p>
              <p className="text-sm text-[#7a7060] mb-4 uppercase tracking-widest">Peatiness Score</p>

              {slug && (
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`https://isitpeaty.com/s/${slug}`);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="mb-10 inline-flex items-center gap-2.5 px-7 py-3 rounded-full text-base font-semibold border-2 border-[#302a20] hover:border-orange-500/60 bg-[#18150e] text-[#c8be9e] hover:text-[#f5efe0] transition-all cursor-pointer"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  {copied ? "Link copied!" : "Share result"}
                </button>
              )}

              {hasPeatQuote && (
                <div className="flex items-start gap-6 mb-8 text-left max-w-2xl mx-auto">
                  <div className="shrink-0 w-28 h-28 rounded-2xl border-2 border-[#302a20] overflow-hidden">
                    <img src={peatPortrait(verdict.score)} alt="Ray Peat" className="w-full h-full object-cover" />
                  </div>
                  <div className="relative bg-[#18150e] rounded-2xl p-5 border-2 border-[#302a20] flex-1">
                    <div className="absolute left-[-9px] top-6 w-0 h-0 border-t-[9px] border-t-transparent border-b-[9px] border-b-transparent border-r-[9px] border-r-[#302a20]" />
                    <p className="text-[15px] text-[#c8be9e] italic leading-relaxed">
                      &ldquo;{verdict.peatQuote}&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {analysis && (
                <div className="text-left max-w-2xl mx-auto mt-8 text-[#9a9080] text-[17px] leading-relaxed [&_ul]:pl-5 [&_li]:mb-2 [&_strong]:text-[#b0a890] [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base [&_h1]:text-[#c8be9e] [&_h2]:text-[#c8be9e] [&_h3]:text-[#c8be9e] [&_h1]:mb-3 [&_h2]:mb-3 [&_h3]:mb-2 [&_p]:mb-3">
                  <ReactMarkdown>{analysis}</ReactMarkdown>
                </div>
              )}
            </div>
          )}

          {phase === "error" && (
            <div className="text-center py-12 text-red-400 text-sm animate-fade-in">
              Something went wrong. Try again.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
