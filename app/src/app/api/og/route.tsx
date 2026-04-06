import { ImageResponse } from "@vercel/og";
import { db } from "@/lib/db";

export const runtime = "nodejs";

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
  if (score >= 9.8) return "#fb923c";
  if (score >= 7) return "#f97316";
  if (score >= 6) return "#f59e0b";
  if (score >= 4) return "#a09880";
  return "#f87171";
}

function scoreColor(score: number): string {
  if (score >= 7) return "#f97316";
  if (score >= 4) return "#eab308";
  return "#ef4444";
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");

  if (!slug) {
    return new Response("Missing slug", { status: 400 });
  }

  const result = await db.execute({
    sql: "SELECT query, score, verdict FROM entries WHERE slug = ?",
    args: [slug],
  });

  const entry = result.rows[0];
  if (!entry) {
    return new Response("Not found", { status: 404 });
  }

  const query = entry.query as string;
  const score = entry.score as number;
  const verdict = entry.verdict as string;
  const color = scoreColor(score);
  const title = peatTitle(score);
  const tColor = titleColor(score);

  // Score circle parameters
  const size = 200;
  const r = size / 2;
  const border = 8;
  const innerR = r - border;
  const pct = (score / 10) * 100;
  const fillY = size - (pct / 100) * size;
  const borderColor = score >= 7 ? "#c2410c" : score >= 4 ? "#a16207" : "#b91c1c";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0e0c08",
          fontFamily: "sans-serif",
        }}
      >
        {/* Logo */}
        <div style={{ color: "#f97316", fontSize: 32, fontWeight: 700, marginBottom: 8 }}>
          Is It Peaty?
        </div>

        {/* Query */}
        <div style={{ color: "#c8be9e", fontSize: 24, marginBottom: 32, opacity: 0.7 }}>
          &ldquo;{query}&rdquo;
        </div>

        {/* Score circle */}
        <div style={{ display: "flex", position: "relative", width: size, height: size, marginBottom: 16 }}>
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
            <circle cx={r} cy={r} r={r - border / 2} fill="none" stroke={borderColor} strokeWidth={border} />
            <defs>
              <clipPath id="clip">
                <circle cx={r} cy={r} r={innerR} />
              </clipPath>
            </defs>
            <rect x={0} y={fillY} width={size} height={size - fillY} fill={color} opacity={0.2} clipPath="url(#clip)" />
          </svg>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color, fontSize: 52, fontWeight: 700, letterSpacing: "-0.04em" }}>
              {score.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Peat title */}
        <div style={{ color: tColor, fontSize: 18, fontWeight: 600, marginBottom: 4 }}>
          {title}
        </div>

        {/* Peatiness Score label */}
        <div style={{ color: "#7a7060", fontSize: 14, textTransform: "uppercase", letterSpacing: "0.15em", marginBottom: 20 }}>
          Peatiness Score
        </div>

        {/* Verdict */}
        <div style={{ color: "#f5efe0", fontSize: 28, fontWeight: 600, textAlign: "center", maxWidth: 800, lineHeight: 1.3 }}>
          {verdict}
        </div>

        {/* URL */}
        <div style={{ position: "absolute", bottom: 24, color: "#6a6050", fontSize: 16 }}>
          isitpeaty.com
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
