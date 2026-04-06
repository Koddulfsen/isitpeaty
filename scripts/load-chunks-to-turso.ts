/**
 * Loads embedded Peat chunks from JSON into Turso peat_chunks table.
 */

import { createClient } from "@libsql/client";
import { readFileSync } from "fs";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

type Chunk = {
  id: string;
  source_url: string;
  article_title: string;
  chunk_text: string;
  chunk_index: number;
  embedding: number[];
};

async function main() {
  const chunks: Chunk[] = JSON.parse(
    readFileSync("./data/peat-chunks-embedded.json", "utf-8")
  );

  console.log(`Loading ${chunks.length} chunks into Turso...\n`);

  const BATCH_SIZE = 20;
  let loaded = 0;

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);

    const statements = batch.map((chunk) => ({
      sql: `INSERT OR REPLACE INTO peat_chunks (id, source_url, article_title, chunk_text, chunk_index, embedding)
            VALUES (?, ?, ?, ?, ?, vector32(?))`,
      args: [
        chunk.id,
        chunk.source_url,
        chunk.article_title,
        chunk.chunk_text,
        chunk.chunk_index,
        JSON.stringify(chunk.embedding),
      ],
    }));

    await db.batch(statements);
    loaded += batch.length;
    process.stdout.write(
      `\r  ${loaded}/${chunks.length} chunks loaded...`
    );
  }

  console.log(`\n\nDone! Verifying...`);
  const count = await db.execute("SELECT COUNT(*) as cnt FROM peat_chunks");
  console.log(`  Rows in peat_chunks: ${count.rows[0].cnt}`);
}

main();
