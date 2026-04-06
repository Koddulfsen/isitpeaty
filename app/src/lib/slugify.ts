import { db } from "./db";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export async function getUniqueSlug(query: string): Promise<string> {
  const base = slugify(query);
  if (!base) return `search-${Date.now()}`;

  const existing = await db.execute({
    sql: "SELECT slug FROM entries WHERE slug = ? OR slug LIKE ?",
    args: [base, `${base}-%`],
  });

  const taken = new Set(existing.rows.map((r) => r.slug as string));
  if (!taken.has(base)) return base;

  let i = 2;
  while (taken.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}
