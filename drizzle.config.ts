import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });

/*
 * ⚠️ SHARED DATABASE — never run `drizzle-kit push` here.
 * tablesFilter only scopes tables; push still tries to DROP other apps' enums
 * and sequences (it tried to drop kalyca_role on 2026-12-06 and Postgres refused).
 *
 * Schema changes:  bun run db:generate  → review drizzle/*.sql → bun run db:apply drizzle/<file>.sql
 */
export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL! },
  tablesFilter: ["workout_*"],
});
