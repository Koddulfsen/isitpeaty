import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { ResultPage } from "./ResultPage";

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

async function getEntry(slug: string): Promise<Entry | null> {
  const result = await db.execute({
    sql: "SELECT slug, query, title, score, verdict, breakdown, peat_quote, analysis_raw, synthesis_raw FROM entries WHERE slug = ? AND status = 'complete'",
    args: [slug],
  });
  if (result.rows.length === 0) return null;
  const row = result.rows[0];
  return {
    slug: row.slug as string,
    query: row.query as string,
    title: row.title as string,
    score: row.score as number | null,
    verdict: row.verdict as string | null,
    breakdown: row.breakdown as string | null,
    peat_quote: row.peat_quote as string | null,
    analysis_raw: row.analysis_raw as string | null,
    synthesis_raw: row.synthesis_raw as string | null,
  };
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) return { title: "Not Found — Is It Peaty?" };

  const scoreText = entry.score !== null ? `${entry.score.toFixed(1)}/10` : "";
  const title = `Is ${entry.query} peaty? ${scoreText} — Is It Peaty?`;
  const description = entry.verdict
    ? `${entry.verdict}${entry.breakdown ? ` ${entry.breakdown}` : ""}`
    : `Find out if ${entry.query} is peaty according to Ray Peat's bioenergetics framework.`;

  return {
    title,
    description: description.slice(0, 160),
    openGraph: {
      title,
      description: description.slice(0, 160),
      siteName: "Is It Peaty?",
      type: "article",
      url: `https://isitpeaty.com/s/${slug}`,
      images: [`https://isitpeaty.com/api/og?slug=${slug}`],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description.slice(0, 160),
      images: [`https://isitpeaty.com/api/og?slug=${slug}`],
    },
  };
}

export default async function SlugPage({ params }: PageProps) {
  const { slug } = await params;
  const entry = await getEntry(slug);
  if (!entry) notFound();

  return <ResultPage entry={entry} />;
}
