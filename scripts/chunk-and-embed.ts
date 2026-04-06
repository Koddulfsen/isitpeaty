/**
 * Reads scraped Peat articles, chunks them, embeds with Voyage AI,
 * and saves everything to a JSON file ready for Turso import.
 */

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "fs";

const VOYAGE_API_KEY = process.env.VOYAGE_API_KEY;
if (!VOYAGE_API_KEY) {
  console.error("Missing VOYAGE_API_KEY env var");
  process.exit(1);
}

const RAW_DIR = "./data/raw-articles";
const OUT_FILE = "./data/peat-chunks-embedded.json";
const CHUNK_SIZE = 600; // words per chunk
const CHUNK_OVERLAP = 100; // overlap in words
const BATCH_SIZE = 10; // chunks per Voyage API call

type Chunk = {
  id: string;
  source_url: string;
  article_title: string;
  chunk_text: string;
  chunk_index: number;
  embedding?: number[];
};

function chunkText(text: string, chunkSize: number, overlap: number): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];

  if (words.length <= chunkSize) {
    return [text];
  }

  let start = 0;
  while (start < words.length) {
    const end = Math.min(start + chunkSize, words.length);
    chunks.push(words.slice(start, end).join(" "));
    if (end === words.length) break;
    start += chunkSize - overlap;
  }

  return chunks;
}

function cleanArticleText(raw: string): { title: string; url: string; text: string } {
  const lines = raw.split("\n");
  const titleLine = lines.find((l) => l.startsWith("TITLE: ")) ?? "TITLE: Unknown";
  const urlLine = lines.find((l) => l.startsWith("SOURCE: ")) ?? "SOURCE: unknown";
  const title = titleLine.replace("TITLE: ", "").trim();
  const url = urlLine.replace("SOURCE: ", "").trim();

  // Remove header lines and nav junk
  const navJunk = [
    "Home", "Articles", "About Ray Peat", "Products", "Art Gallery",
    "Books/Newsletter", "Contact", "Links", "RayPeat.com", "-->",
    "A R T I C L E",
  ];

  const contentLines = lines
    .slice(2) // skip TITLE and SOURCE
    .filter((l) => {
      const trimmed = l.trim();
      if (!trimmed) return false;
      if (navJunk.includes(trimmed)) return false;
      if (trimmed.includes("©") || trimmed.includes("&copy;")) return false;
      if (trimmed.includes("All Rights Reserved")) return false;
      return true;
    });

  return { title, url, text: contentLines.join("\n") };
}

async function embedBatch(texts: string[]): Promise<number[][]> {
  const res = await fetch("https://api.voyageai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${VOYAGE_API_KEY}`,
    },
    body: JSON.stringify({
      input: texts,
      model: "voyage-3-large",
      input_type: "document",
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Voyage API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.data.map((d: { embedding: number[] }) => d.embedding);
}

async function main() {
  const files = readdirSync(RAW_DIR).filter((f) => f.endsWith(".txt"));
  console.log(`Processing ${files.length} articles...\n`);

  const allChunks: Chunk[] = [];

  // Step 1: Chunk all articles
  for (const file of files) {
    const raw = readFileSync(`${RAW_DIR}/${file}`, "utf-8");
    const { title, url, text } = cleanArticleText(raw);
    const slug = file.replace(".txt", "");

    const textChunks = chunkText(text, CHUNK_SIZE, CHUNK_OVERLAP);

    for (let i = 0; i < textChunks.length; i++) {
      allChunks.push({
        id: `${slug}-${i}`,
        source_url: url,
        article_title: title,
        chunk_text: textChunks[i],
        chunk_index: i,
      });
    }

    console.log(`  ${slug}: ${textChunks.length} chunks`);
  }

  console.log(`\nTotal chunks: ${allChunks.length}`);
  console.log(`Embedding in batches of ${BATCH_SIZE}...\n`);

  // Step 2: Embed in batches
  for (let i = 0; i < allChunks.length; i += BATCH_SIZE) {
    const batch = allChunks.slice(i, i + BATCH_SIZE);
    const texts = batch.map((c) => c.chunk_text);

    process.stdout.write(
      `  Batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(allChunks.length / BATCH_SIZE)}...`
    );

    let embeddings: number[][];
    let retries = 0;
    while (true) {
      try {
        embeddings = await embedBatch(texts);
        break;
      } catch {
        retries++;
        const wait = Math.min(retries * 22, 65);
        console.log(` rate limited, waiting ${wait}s... (retry ${retries})`);
        await new Promise((r) => setTimeout(r, wait * 1000));
        if (retries > 10) throw new Error("Too many retries");
      }
    }

    for (let j = 0; j < batch.length; j++) {
      batch[j].embedding = embeddings[j];
    }

    console.log(` done (${embeddings[0].length} dims)`);

    // Standard rate limits — short pause between batches
    await new Promise((r) => setTimeout(r, 500));
  }

  // Step 3: Save
  mkdirSync("./data", { recursive: true });
  writeFileSync(OUT_FILE, JSON.stringify(allChunks, null, 2));
  console.log(`\nSaved ${allChunks.length} embedded chunks to ${OUT_FILE}`);
}

main();
