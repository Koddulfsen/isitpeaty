export function ScoreCircle({ score, size = 160 }: { score: number; size?: number }) {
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

export function peatPortrait(score: number | null): string {
  if (!score) return "/4+.png";
  if (score >= 8) return "/8+.png";
  if (score >= 6) return "/6+.png";
  if (score >= 4) return "/4+.png";
  return "/0+.png";
}

export function peatTitle(score: number): string {
  if (score >= 9.8) return "Gigachad Raypist Maxxing Enjoyer";
  if (score >= 9) return "Turbo Raypist";
  if (score >= 7) return "Certified Raypist";
  if (score >= 6) return "Aspiring RayPeast";
  if (score >= 4) return "Curious Peatard";
  if (score >= 2) return "Certified Peatard";
  return "Absolute Peatard";
}

export function titleColor(score: number): string {
  if (score >= 9.8) return "text-orange-400";
  if (score >= 7) return "text-orange-500";
  if (score >= 6) return "text-amber-500";
  if (score >= 4) return "text-[#a09880]";
  return "text-red-400";
}
