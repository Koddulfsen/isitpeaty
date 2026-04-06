"use client";

import ReactMarkdown from "react-markdown";
import { ScoreCircle, peatPortrait, peatTitle, titleColor } from "@/components/ScoreCircle";

type Entry = {
  slug: string;
  query: string;
  title: string;
  score: number | null;
  verdict: string | null;
  breakdown: string | null;
  peat_quote: string | null;
  analysis_raw: string | null;
  synthesis_raw: string | null;
};

export function ResultPage({ entry }: { entry: Entry }) {
  const hasPeatQuote = entry.peat_quote && entry.peat_quote !== "None" && entry.peat_quote !== "none";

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

      {/* Header */}
      <div className="relative z-10 pt-12 pb-4 text-center">
        <a href="/" className="inline-block">
          <h1 className="text-4xl font-bold text-orange-500 mb-1">Is It Peaty?</h1>
          <p className="text-[#a09880] text-sm">Evaluate anything through Ray Peat&apos;s bioenergetics framework</p>
        </a>
      </div>

      {/* Result */}
      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 pb-16">
        <div className="text-center">
          <p className="text-[#6a6050] text-lg mb-6">
            &ldquo;{entry.query}&rdquo;
          </p>

          {entry.score !== null && (
            <div className="animate-fade-in text-center">
              <div className="mb-2">
                <ScoreCircle score={entry.score} />
              </div>

              <p className={`text-sm font-semibold mb-1 ${titleColor(entry.score)}`}>
                {peatTitle(entry.score)}
              </p>
              <p className="text-sm text-[#7a7060] mb-6 uppercase tracking-widest">Peatiness Score</p>

              {entry.verdict && (
                <p className="text-2xl text-[#f5efe0] mb-10 font-semibold">{entry.verdict}</p>
              )}

              {hasPeatQuote && (
                <div className="flex items-start gap-6 mb-8 text-left max-w-2xl mx-auto">
                  <div className="shrink-0 w-28 h-28 rounded-2xl border-2 border-[#302a20] overflow-hidden">
                    <img src={peatPortrait(entry.score)} alt="Ray Peat" className="w-full h-full object-cover" />
                  </div>
                  <div className="relative bg-[#18150e] rounded-2xl p-5 border-2 border-[#302a20] flex-1">
                    <div className="absolute left-[-9px] top-6 w-0 h-0 border-t-[9px] border-t-transparent border-b-[9px] border-b-transparent border-r-[9px] border-r-[#302a20]" />
                    <p className="text-[15px] text-[#c8be9e] italic leading-relaxed">
                      &ldquo;{entry.peat_quote}&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {entry.analysis_raw && (
                <div className="text-left max-w-2xl mx-auto mt-8 text-[#9a9080] text-[17px] leading-relaxed [&_ul]:pl-5 [&_li]:mb-2 [&_strong]:text-[#b0a890] [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base [&_h1]:text-[#c8be9e] [&_h2]:text-[#c8be9e] [&_h3]:text-[#c8be9e] [&_h1]:mb-3 [&_h2]:mb-3 [&_h3]:mb-2 [&_p]:mb-3">
                  <ReactMarkdown>{entry.analysis_raw}</ReactMarkdown>
                </div>
              )}
            </div>
          )}

          {entry.score === null && (
            <p className="text-[#9a9080] py-12">No score available for this entry.</p>
          )}

          {/* Search CTA */}
          <div className="mt-16 mb-8">
            <a
              href="/"
              className="inline-block bg-orange-500 text-white font-bold text-lg px-8 py-4 rounded-full border-b-[7px] border-orange-700 hover:border-b-[3px] hover:mt-[4px] active:border-b-0 active:mt-[7px] transition-all cursor-pointer"
            >
              Search something else
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
