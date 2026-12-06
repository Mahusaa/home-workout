// Apply one reviewed SQL file to the shared database.
// Refuses anything that touches objects outside this app's `workout_` prefix.
// Usage: bun --env-file=.env.local scripts/db-apply.mjs drizzle/0001_x.sql
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const file = process.argv[2];
if (!file) throw new Error("usage: db-apply.mjs <file.sql>");
const statements = readFileSync(file, "utf8")
  .split("--> statement-breakpoint")
  .map((s) => s.trim())
  .filter(Boolean);

const bad = statements.filter((s) => /\b(DROP|ALTER|TRUNCATE)\b/i.test(s) && !/"workout_/.test(s));
if (bad.length) {
  console.error("Refusing: statements that touch non-workout_ objects:\n" + bad.join("\n---\n"));
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
for (const s of statements) {
  console.log("→", s.split("\n")[0].slice(0, 100));
  await sql.query(s);
}
console.log(`applied ${statements.length} statement(s)`);
