/**
 * Creates all tables in the Turso database.
 * Run once to set up the schema.
 */

import { createClient } from "@libsql/client";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

const SCHEMA = [
  // Main entries table
  `CREATE TABLE IF NOT EXISTS entries (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    query TEXT NOT NULL,
    title TEXT NOT NULL,
    score INTEGER,
    verdict TEXT,
    breakdown TEXT,
    peat_quote TEXT,
    sources TEXT,
    assumptions TEXT,
    category_id TEXT,
    subtype TEXT,
    version INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  // Entry version history (self-healing snapshots)
  `CREATE TABLE IF NOT EXISTS entry_versions (
    id TEXT PRIMARY KEY,
    entry_id TEXT NOT NULL,
    version INTEGER NOT NULL,
    score INTEGER,
    verdict TEXT,
    breakdown TEXT,
    peat_quote TEXT,
    sources TEXT,
    assumptions TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (entry_id) REFERENCES entries(id)
  )`,

  // Categories for browsing
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT
  )`,

  // Search aliases for fuzzy matching
  `CREATE TABLE IF NOT EXISTS search_aliases (
    id TEXT PRIMARY KEY,
    alias TEXT NOT NULL,
    entry_id TEXT NOT NULL,
    FOREIGN KEY (entry_id) REFERENCES entries(id)
  )`,

  // Arena sessions (pipeline runs)
  `CREATE TABLE IF NOT EXISTS arena_sessions (
    id TEXT PRIMARY KEY,
    entry_id TEXT NOT NULL,
    trigger_type TEXT NOT NULL,
    agents_selected TEXT,
    rounds INTEGER DEFAULT 0,
    started_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT,
    FOREIGN KEY (entry_id) REFERENCES entries(id)
  )`,

  // Arena messages (the discussion users see)
  `CREATE TABLE IF NOT EXISTS arena_messages (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    agent_slug TEXT NOT NULL,
    phase TEXT NOT NULL,
    content TEXT NOT NULL,
    summary TEXT,
    round_number INTEGER NOT NULL DEFAULT 0,
    arena_group TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (session_id) REFERENCES arena_sessions(id)
  )`,

  // User flags (anonymous)
  `CREATE TABLE IF NOT EXISTS flags (
    id TEXT PRIMARY KEY,
    entry_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    comment TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (entry_id) REFERENCES entries(id)
  )`,

  // Self-healing review log
  `CREATE TABLE IF NOT EXISTS flag_reviews (
    id TEXT PRIMARY KEY,
    entry_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    flags_reviewed INTEGER NOT NULL,
    outcome TEXT NOT NULL,
    changes_made TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (entry_id) REFERENCES entries(id),
    FOREIGN KEY (session_id) REFERENCES arena_sessions(id)
  )`,

  // RAG: Peat article chunks with embeddings
  `CREATE TABLE IF NOT EXISTS peat_chunks (
    id TEXT PRIMARY KEY,
    source_url TEXT NOT NULL,
    article_title TEXT NOT NULL,
    chunk_text TEXT NOT NULL,
    chunk_index INTEGER NOT NULL,
    embedding F32_BLOB(1024)
  )`,

  // Vector index for similarity search
  `CREATE INDEX IF NOT EXISTS peat_chunks_vec_idx ON peat_chunks (
    libsql_vector_idx(embedding)
  )`,

  // Useful indexes
  `CREATE INDEX IF NOT EXISTS idx_entries_slug ON entries(slug)`,
  `CREATE INDEX IF NOT EXISTS idx_entries_status ON entries(status)`,
  `CREATE INDEX IF NOT EXISTS idx_entries_category ON entries(category_id)`,
  `CREATE INDEX IF NOT EXISTS idx_search_aliases_alias ON search_aliases(alias)`,
  `CREATE INDEX IF NOT EXISTS idx_arena_messages_session ON arena_messages(session_id)`,
  `CREATE INDEX IF NOT EXISTS idx_flags_entry ON flags(entry_id)`,
];

async function main() {
  console.log("Creating tables in Turso...\n");

  for (const sql of SCHEMA) {
    const name = sql.match(/(?:TABLE|INDEX)\s+(?:IF NOT EXISTS\s+)?(\w+)/)?.[1] ?? "unknown";
    process.stdout.write(`  ${name}...`);
    try {
      await db.execute(sql);
      console.log(" OK");
    } catch (err) {
      console.log(` FAIL: ${err}`);
    }
  }

  console.log("\nDone!");
}

main();
