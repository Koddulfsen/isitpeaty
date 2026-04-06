export default function Showcase() {
  return (
    <div className="min-h-screen bg-[#0e0c08] text-[#f5efe0]">

      {/* ── HOMEPAGE MOCKUP ── */}
      <section className="border-b-2 border-[#2a2418]">
        <p className="text-xs text-[#5a5040] px-6 pt-4">Homepage</p>
        <div className="flex items-center justify-center p-16">
          <div className="w-full max-w-xl space-y-8 text-center">
            <div>
              <h1 className="text-6xl font-bold text-orange-500 mb-3">Is It Peaty?</h1>
              <p className="text-[#a09880] text-xl">Evaluate anything through Ray Peat&apos;s bioenergetics framework</p>
            </div>
            <div className="flex gap-3">
              <input
                type="text"
                defaultValue="orange juice"
                readOnly
                className="flex-1 bg-[#18150e] border-3 border-[#e8dcc0]/25 rounded-full px-7 py-4 text-[#f5efe0] text-xl"
              />
              <button className="bg-orange-500 text-white font-bold text-lg px-9 py-4 rounded-full border-b-[5px] border-orange-700 hover:border-b-[2px] hover:mt-[3px] active:border-b-0 active:mt-[5px] transition-all cursor-pointer">
                Search
              </button>
            </div>
            <button className="text-sm text-[#6a6050] hover:text-orange-400 transition-colors cursor-pointer">
              Skip clarifier — just send it
            </button>
          </div>
        </div>
      </section>

      {/* ── SVG GALLERY: Peaty Icons ── */}
      <section className="border-b-2 border-[#2a2418]">
        <p className="text-xs text-[#5a5040] px-6 pt-4">SVG Gallery — Peaty Icons (line art)</p>
        <div className="p-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-8 max-w-4xl mx-auto">
            {[
              { name: "Orange Juice", svg: <OrangeJuiceSvg /> },
              { name: "Sunlight", svg: <SunlightSvg /> },
              { name: "Coffee", svg: <CoffeeSvg /> },
              { name: "Milk", svg: <MilkSvg /> },
              { name: "Thyroid", svg: <ThyroidSvg /> },
              { name: "Coconut Oil", svg: <CoconutSvg /> },
              { name: "Aspirin", svg: <AspirinSvg /> },
              { name: "Liver", svg: <LiverSvg /> },
              { name: "Gelatin", svg: <GelatinSvg /> },
              { name: "Seed Oil", svg: <SeedOilSvg /> },
            ].map((item) => (
              <div key={item.name} className="flex flex-col items-center gap-3">
                <div className="w-20 h-20 flex items-center justify-center">
                  {item.svg}
                </div>
                <p className="text-xs text-[#8a8070]">{item.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SVG GALLERY: Filled / Warm style ── */}
      <section className="border-b-2 border-[#2a2418]">
        <p className="text-xs text-[#5a5040] px-6 pt-4">SVG Gallery — Filled warm style (on cards)</p>
        <div className="p-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 max-w-4xl mx-auto">
            {[
              { name: "Orange Juice", svg: <OrangeJuiceSvg filled />, score: 9.5 },
              { name: "Sunlight", svg: <SunlightSvg filled />, score: 9.0 },
              { name: "Coffee", svg: <CoffeeSvg filled />, score: 5.5 },
              { name: "Milk", svg: <MilkSvg filled />, score: 8.5 },
              { name: "Thyroid", svg: <ThyroidSvg filled />, score: 9.0 },
              { name: "Coconut Oil", svg: <CoconutSvg filled />, score: 8.0 },
              { name: "Aspirin", svg: <AspirinSvg filled />, score: 8.5 },
              { name: "Liver", svg: <LiverSvg filled />, score: 9.0 },
              { name: "Gelatin", svg: <GelatinSvg filled />, score: 8.0 },
              { name: "Seed Oil", svg: <SeedOilSvg filled />, score: 1.5 },
            ].map((item) => (
              <div key={item.name} className="bg-[#18150e] border-2 border-[#302a20] rounded-2xl p-5 flex flex-col items-center gap-3">
                <div className="w-16 h-16 flex items-center justify-center">
                  {item.svg}
                </div>
                <p className="text-sm text-[#c8be9e] font-medium">{item.name}</p>
                <p className={`text-lg font-bold ${item.score >= 7 ? "text-orange-500" : item.score >= 4 ? "text-yellow-500" : "text-red-500"}`}>
                  {item.score.toFixed(1)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SVG GALLERY: Hero / Badge style ── */}
      <section className="border-b-2 border-[#2a2418]">
        <p className="text-xs text-[#5a5040] px-6 pt-4">SVG Gallery — Large hero illustrations</p>
        <div className="p-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10 max-w-4xl mx-auto">
            {[
              { name: "Orange Juice", svg: <OrangeJuiceSvg filled size={100} />, tagline: "Peak Peat fuel", score: 9.5 },
              { name: "Sunlight", svg: <SunlightSvg filled size={100} />, tagline: "Metabolic activator", score: 9.0 },
              { name: "Seed Oil", svg: <SeedOilSvg filled size={100} />, tagline: "Metabolic poison", score: 1.5 },
            ].map((item) => (
              <div key={item.name} className="bg-[#16130e] border-2 border-[#302a20] rounded-3xl p-8 flex flex-col items-center text-center">
                <div className="w-24 h-24 flex items-center justify-center mb-4">
                  {item.svg}
                </div>
                <p className="text-xl text-[#f5efe0] font-semibold mb-1">{item.name}</p>
                <p className="text-sm text-[#8a8070] mb-4">{item.tagline}</p>
                <ScoreCircle score={item.score} size={90} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SVG GALLERY: Pro vs Anti banner ── */}
      <section className="border-b-2 border-[#2a2418]">
        <p className="text-xs text-[#5a5040] px-6 pt-4">SVG Gallery — Pro vs Anti Peat</p>
        <div className="p-12 max-w-4xl mx-auto">
          <div className="grid grid-cols-2 gap-8">
            {/* Pro */}
            <div>
              <p className="text-sm text-orange-500 font-semibold mb-5 uppercase tracking-widest text-center">Peat Approved</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { svg: <OrangeJuiceSvg filled size={44} />, name: "Orange Juice" },
                  { svg: <SunlightSvg filled size={44} />, name: "Sunlight" },
                  { svg: <MilkSvg filled size={44} />, name: "Milk" },
                  { svg: <CoconutSvg filled size={44} />, name: "Coconut Oil" },
                  { svg: <AspirinSvg filled size={44} />, name: "Aspirin" },
                  { svg: <LiverSvg filled size={44} />, name: "Liver" },
                ].map((item) => (
                  <div key={item.name} className="flex items-center gap-3 bg-[#18150e] border border-[#302a20] rounded-xl p-3">
                    <div className="w-10 h-10 flex items-center justify-center shrink-0">{item.svg}</div>
                    <p className="text-sm text-[#c8be9e]">{item.name}</p>
                  </div>
                ))}
              </div>
            </div>
            {/* Anti */}
            <div>
              <p className="text-sm text-red-500 font-semibold mb-5 uppercase tracking-widest text-center">Peat Warned Against</p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { svg: <SeedOilSvg filled size={44} />, name: "Seed Oils" },
                  { svg: <SoySvg filled size={44} />, name: "Soy" },
                  { svg: <IceBathSvg filled size={44} />, name: "Cold Exposure" },
                  { svg: <FishOilSvg filled size={44} />, name: "Fish Oil" },
                  { svg: <SerotoninSvg filled size={44} />, name: "Serotonin" },
                  { svg: <IronSvg filled size={44} />, name: "Iron Excess" },
                ].map((item) => (
                  <div key={item.name} className="flex items-center gap-3 bg-[#18150e] border border-[#302a20] rounded-xl p-3">
                    <div className="w-10 h-10 flex items-center justify-center shrink-0">{item.svg}</div>
                    <p className="text-sm text-[#c8be9e]">{item.name}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── VERDICT MOCKUPS ── */}
      <section className="border-b-2 border-[#2a2418]">
        <p className="text-xs text-[#5a5040] px-6 pt-4">Verdict — high score</p>
        <div className="flex items-center justify-center p-16">
          <div className="w-full max-w-2xl text-center">
            <div className="mb-8"><ScoreCircle score={9.0} /></div>
            <p className="text-2xl text-[#f5efe0] mb-2 font-semibold">Orange juice is peak Peat.</p>
            <p className="text-sm text-[#7a7060] mb-10 uppercase tracking-widest">Peatiness Score</p>
            <div className="flex items-start gap-6 mb-8 text-left max-w-lg mx-auto">
              <div className="shrink-0 w-28 h-28 rounded-2xl bg-[#1a1710] border-2 border-[#302a20] flex items-center justify-center overflow-hidden">
                portrait
              </div>
              <div className="relative bg-[#18150e] rounded-2xl p-5 border-2 border-[#302a20] flex-1">
                <div className="absolute left-[-9px] top-6 w-0 h-0 border-t-[9px] border-t-transparent border-b-[9px] border-b-transparent border-r-[9px] border-r-[#302a20]" />
                <p className="text-[15px] text-[#c8be9e] italic leading-relaxed">
                  &quot;Orange juice, besides being a good source of sugar, is a good source of magnesium,
                  and its citrate is an anti-inflammatory.&quot;
                </p>
              </div>
            </div>
            <div className="bg-[#18150e] rounded-2xl p-7 border-2 border-[#302a20] text-left max-w-lg mx-auto">
              <p className="text-[15px] text-[#c8be9e] leading-relaxed">
                Peat recommended orange juice as a cornerstone of his dietary framework — a reliable source of
                natural fructose, potassium, and vitamin C that supports oxidative metabolism.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <p className="text-xs text-[#5a5040] px-6 pt-4">Verdict — low score</p>
        <div className="flex items-center justify-center p-16">
          <div className="w-full max-w-2xl text-center">
            <div className="mb-8"><ScoreCircle score={1.5} /></div>
            <p className="text-2xl text-[#f5efe0] mb-2 font-semibold">Canola oil is anti-Peat incarnate.</p>
            <p className="text-sm text-[#7a7060] mb-10 uppercase tracking-widest">Peatiness Score</p>
            <div className="flex items-start gap-6 mb-8 text-left max-w-lg mx-auto">
              <div className="shrink-0 w-28 h-28 rounded-2xl bg-[#1a1710] border-2 border-[#302a20] flex items-center justify-center overflow-hidden">
                portrait
              </div>
              <div className="relative bg-[#18150e] rounded-2xl p-5 border-2 border-[#302a20] flex-1">
                <div className="absolute left-[-9px] top-6 w-0 h-0 border-t-[9px] border-t-transparent border-b-[9px] border-b-transparent border-r-[9px] border-r-[#302a20]" />
                <p className="text-[15px] text-[#c8be9e] italic leading-relaxed">
                  &quot;The polyunsaturated oils from seeds are the worst source of calories.&quot;
                </p>
              </div>
            </div>
            <div className="bg-[#18150e] rounded-2xl p-7 border-2 border-[#302a20] text-left max-w-lg mx-auto">
              <p className="text-[15px] text-[#c8be9e] leading-relaxed">
                Peat consistently warned against PUFA-rich seed oils as a primary driver of metabolic dysfunction,
                inflammation, and degenerative disease.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

// ── Score Circle ──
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

// ═══════════════════════════════════════════
// SVG ICONS
// ═══════════════════════════════════════════

function OrangeJuiceSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#f97316" : "#c8be9e";
  const fill = filled ? "#f9731620" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Glass */}
      <path d="M18 16h28l-4 38H22L18 16z" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Liquid level */}
      <path d="M19.5 24h25l-3.5 28H23L19.5 24z" fill={filled ? "#f9731640" : "#f9731618"} />
      {/* Orange slice on rim */}
      <circle cx="42" cy="14" r="8" stroke={stroke} strokeWidth="2" fill={filled ? "#f9731630" : "none"} />
      <line x1="42" y1="8" x2="42" y2="20" stroke={stroke} strokeWidth="1.5" />
      <line x1="36" y1="14" x2="48" y2="14" stroke={stroke} strokeWidth="1.5" />
      <line x1="37.5" y1="9.5" x2="46.5" y2="18.5" stroke={stroke} strokeWidth="1.5" />
      <line x1="46.5" y1="9.5" x2="37.5" y2="18.5" stroke={stroke} strokeWidth="1.5" />
      {/* Straw */}
      <line x1="28" y1="6" x2="24" y2="30" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SunlightSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#f59e0b" : "#c8be9e";
  const fill = filled ? "#f59e0b30" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="12" stroke={stroke} strokeWidth="2.5" fill={fill} />
      {/* Rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = 32 + Math.cos(rad) * 17;
        const y1 = 32 + Math.sin(rad) * 17;
        const x2 = 32 + Math.cos(rad) * 26;
        const y2 = 32 + Math.sin(rad) * 26;
        return <line key={angle} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />;
      })}
    </svg>
  );
}

function CoffeeSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#d97706" : "#c8be9e";
  const fill = filled ? "#d9770620" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Cup body */}
      <path d="M12 22h32v22c0 4-4 8-8 8H20c-4 0-8-4-8-8V22z" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Liquid */}
      <path d="M14 28h28v14c0 3-3 6-6 6H20c-3 0-6-3-6-6V28z" fill={filled ? "#d9770640" : "#d9770615"} />
      {/* Handle */}
      <path d="M44 26c6 0 10 3 10 8s-4 8-10 8" stroke={stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* Steam */}
      <path d="M22 18c0-4 4-4 4-8" stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M30 16c0-4 4-4 4-8" stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M38 18c0-4 4-4 4-8" stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function MilkSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#fef3c7" : "#c8be9e";
  const fill = filled ? "#fef3c720" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Bottle body */}
      <path d="M22 24h20v30c0 2-2 4-4 4H26c-2 0-4-2-4-4V24z" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Neck */}
      <path d="M26 12h12v12H26V12z" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Shoulders */}
      <path d="M26 24V18h-4v6" stroke={stroke} strokeWidth="2" fill="none" />
      <path d="M38 24V18h4v6" stroke={stroke} strokeWidth="2" fill="none" />
      {/* Cap */}
      <rect x="24" y="8" width="16" height="4" rx="1" stroke={stroke} strokeWidth="2" fill={filled ? "#fef3c740" : "none"} />
      {/* Liquid level */}
      <path d="M23.5 32h17v20c0 1.5-1.5 3-3 3H26.5c-1.5 0-3-1.5-3-3V32z" fill={filled ? "#fef3c725" : "#fef3c710"} />
    </svg>
  );
}

function ThyroidSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#f97316" : "#c8be9e";
  const fill = filled ? "#f9731620" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Butterfly/shield shape */}
      <path d="M32 14v36" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
      {/* Left lobe */}
      <path d="M32 20c-4 2-14 4-14 16s10 12 14 14" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinecap="round" />
      {/* Right lobe */}
      <path d="M32 20c4 2 14 4 14 16s-10 12-14 14" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinecap="round" />
      {/* Isthmus */}
      <ellipse cx="32" cy="32" rx="4" ry="3" stroke={stroke} strokeWidth="2" fill={filled ? "#f9731630" : "none"} />
    </svg>
  );
}

function CoconutSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#f59e0b" : "#c8be9e";
  const fill = filled ? "#f59e0b20" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Half coconut */}
      <path d="M10 32c0 14 10 22 22 22s22-8 22-22" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinecap="round" />
      {/* Flat top / cut */}
      <line x1="10" y1="32" x2="54" y2="32" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
      {/* Inner meat */}
      <path d="M16 34c0 10 7 16 16 16s16-6 16-16" stroke={stroke} strokeWidth="1.5" fill={filled ? "#fef3c715" : "none"} strokeLinecap="round" />
      {/* Oil drops */}
      <ellipse cx="26" cy="18" rx="3" ry="4" stroke={stroke} strokeWidth="1.5" fill={filled ? "#f59e0b30" : "none"} />
      <ellipse cx="38" cy="20" rx="2.5" ry="3.5" stroke={stroke} strokeWidth="1.5" fill={filled ? "#f59e0b30" : "none"} />
    </svg>
  );
}

function AspirinSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#f5f0e8" : "#c8be9e";
  const fill = filled ? "#f5f0e815" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Pill shape */}
      <ellipse cx="32" cy="32" rx="20" ry="14" stroke={stroke} strokeWidth="2.5" fill={fill} />
      {/* Dividing line */}
      <line x1="32" y1="18" x2="32" y2="46" stroke={stroke} strokeWidth="2" />
      {/* Cross / plus mark */}
      <line x1="26" y1="32" x2="38" y2="32" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <line x1="32" y1="26" x2="32" y2="38" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function LiverSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#dc2626" : "#c8be9e";
  const fill = filled ? "#dc262620" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Organic liver shape */}
      <path d="M14 28c-2-10 6-16 16-16 6 0 10 2 14 6 4 4 10 6 10 14s-6 14-14 18c-6 3-12 4-18 2s-10-6-10-14c0-4 1-7 2-10z"
        stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Lobe division */}
      <path d="M30 14c-2 8-2 20 2 30" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      {/* Vessels */}
      <path d="M24 26c4 2 8 2 12 0" stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function GelatinSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#f59e0b" : "#c8be9e";
  const fill = filled ? "#f59e0b20" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Jello / gelatin mold shape */}
      <path d="M12 44c0 0 2 8 20 8s20-8 20-8" stroke={stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M12 44c0-4 2-8 4-12 2-4 1-8 1-12 0-4 4-8 15-8s15 4 15 8c0 4-1 8 1 12 2 4 4 8 4 12"
        stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Wobble lines */}
      <path d="M20 30c4 2 8 2 12 0s8-2 12 0" stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M18 38c4 2 10 2 14 0s10-2 14 0" stroke={stroke} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function SeedOilSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#ef4444" : "#c8be9e";
  const fill = filled ? "#ef444420" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Bottle */}
      <path d="M24 20h16v34c0 2-2 4-4 4H28c-2 0-4-2-4-4V20z" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Neck */}
      <rect x="28" y="10" width="8" height="10" rx="1" stroke={stroke} strokeWidth="2" fill="none" />
      {/* Cap */}
      <rect x="27" y="6" width="10" height="5" rx="1.5" stroke={stroke} strokeWidth="2" fill={filled ? "#ef444430" : "none"} />
      {/* Liquid */}
      <path d="M25.5 30h13v22c0 1.5-1.5 3-3 3H28.5c-1.5 0-3-1.5-3-3V30z" fill={filled ? "#ef444425" : "#ef444410"} />
      {/* X mark (bad!) */}
      <line x1="18" y1="18" x2="46" y2="46" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="46" y1="18" x2="18" y2="46" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function SoySvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#ef4444" : "#c8be9e";
  const fill = filled ? "#ef444420" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Soy pod */}
      <path d="M16 40c-2-8 4-18 16-22s20 2 18 10-10 18-20 20-12-2-14-8z"
        stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Beans inside */}
      <ellipse cx="26" cy="32" rx="4" ry="5" stroke={stroke} strokeWidth="1.5" fill={filled ? "#ef444415" : "none"} />
      <ellipse cx="36" cy="28" rx="4" ry="5" stroke={stroke} strokeWidth="1.5" fill={filled ? "#ef444415" : "none"} />
      {/* Stem */}
      <path d="M48 22c4-4 6-10 6-14" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function IceBathSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#3b82f6" : "#c8be9e";
  const fill = filled ? "#3b82f620" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Tub */}
      <path d="M8 28h48v20c0 4-4 8-8 8H16c-4 0-8-4-8-8V28z" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Water */}
      <path d="M10 34h44v12c0 3-3 6-6 6H16c-3 0-6-3-6-6V34z" fill={filled ? "#3b82f625" : "#3b82f610"} />
      {/* Ice cubes */}
      <rect x="18" y="30" width="8" height="7" rx="1" stroke={stroke} strokeWidth="1.5" fill={filled ? "#93c5fd30" : "none"} />
      <rect x="30" y="28" width="8" height="7" rx="1" stroke={stroke} strokeWidth="1.5" fill={filled ? "#93c5fd30" : "none"} transform="rotate(10 34 31.5)" />
      {/* Snowflake */}
      <line x1="32" y1="10" x2="32" y2="22" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="26" y1="16" x2="38" y2="16" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="28" y1="12" x2="36" y2="20" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
      <line x1="36" y1="12" x2="28" y2="20" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function FishOilSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#ef4444" : "#c8be9e";
  const fill = filled ? "#ef444420" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Capsule shape */}
      <ellipse cx="32" cy="32" rx="22" ry="11" stroke={stroke} strokeWidth="2.5" fill={fill} />
      {/* Dividing line */}
      <ellipse cx="32" cy="32" rx="22" ry="11" stroke={stroke} strokeWidth="2.5" fill="none" />
      <path d="M36 21.5c0 0-2 10.5-2 10.5s-2-10.5-2-10.5" stroke={stroke} strokeWidth="0" />
      {/* Shiny highlight */}
      <path d="M18 28c4-2 10-3 14-3" stroke={filled ? "#ef444440" : "#c8be9e40"} strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Fish inside */}
      <path d="M22 32c4-4 8-4 12 0c-4 4-8 4-12 0z" stroke={stroke} strokeWidth="1.5" fill={filled ? "#ef444430" : "none"} />
      <circle cx="30" cy="31" r="1" fill={stroke} />
    </svg>
  );
}

function SerotoninSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#a855f7" : "#c8be9e";
  const fill = filled ? "#a855f720" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Hexagonal ring (indole) */}
      <path d="M24 22l8-6 8 6v12l-8 6-8-6V22z" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Pentagon ring fused */}
      <path d="M40 22l6 8-4 10H40" stroke={stroke} strokeWidth="2.5" fill={fill} strokeLinejoin="round" />
      {/* Side chain */}
      <path d="M24 40l-4 6-6 2" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* NH2 group */}
      <circle cx="12" cy="50" r="4" stroke={stroke} strokeWidth="1.5" fill={filled ? "#a855f730" : "none"} />
      {/* OH group */}
      <path d="M40 16l4-6" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <circle cx="46" cy="8" r="3" stroke={stroke} strokeWidth="1.5" fill={filled ? "#a855f730" : "none"} />
    </svg>
  );
}

function IronSvg({ filled, size = 64 }: { filled?: boolean; size?: number }) {
  const stroke = filled ? "#ef4444" : "#c8be9e";
  const fill = filled ? "#ef444420" : "none";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Fe text stylized */}
      <rect x="12" y="12" width="40" height="40" rx="8" stroke={stroke} strokeWidth="2.5" fill={fill} />
      <text x="32" y="40" textAnchor="middle" fill={stroke} fontSize="22" fontWeight="bold" fontFamily="inherit">Fe</text>
      {/* Warning marks */}
      <line x1="10" y1="10" x2="16" y2="16" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <line x1="54" y1="10" x2="48" y2="16" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <line x1="10" y1="54" x2="16" y2="48" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <line x1="54" y1="54" x2="48" y2="48" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
