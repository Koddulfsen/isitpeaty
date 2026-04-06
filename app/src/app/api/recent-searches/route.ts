import { db } from "@/lib/db";

export async function GET() {
  const result = await db.execute(
    `SELECT s.query, s.score, s.created_at, e.slug
     FROM searches s
     LEFT JOIN entries e ON LOWER(s.query) = LOWER(e.query)
     WHERE s.score IS NOT NULL
     ORDER BY s.id DESC LIMIT 30`
  );

  const searches = result.rows.map((row) => ({
    query: row.query as string,
    score: row.score as number,
    createdAt: row.created_at as string,
    slug: (row.slug as string) || null,
  }));

  return Response.json(searches);
}
