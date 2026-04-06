/**
 * Adds usage tracking, subscribers, and magic_links tables.
 */
import { createClient } from "@libsql/client";

const db = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

const TABLES = [
  `CREATE TABLE IF NOT EXISTS usage (
    ip TEXT NOT NULL,
    search_count INTEGER NOT NULL DEFAULT 0,
    reset_date TEXT NOT NULL DEFAULT (date('now')),
    PRIMARY KEY (ip)
  )`,

  `CREATE TABLE IF NOT EXISTS subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  `CREATE TABLE IF NOT EXISTS magic_links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    token TEXT UNIQUE NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,

  `CREATE INDEX IF NOT EXISTS idx_subscribers_email ON subscribers(email)`,
  `CREATE INDEX IF NOT EXISTS idx_subscribers_stripe ON subscribers(stripe_customer_id)`,
  `CREATE INDEX IF NOT EXISTS idx_magic_links_token ON magic_links(token)`,
  `CREATE INDEX IF NOT EXISTS idx_usage_ip ON usage(ip)`,
];

async function main() {
  console.log("Adding auth tables...\n");

  for (const sql of TABLES) {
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
