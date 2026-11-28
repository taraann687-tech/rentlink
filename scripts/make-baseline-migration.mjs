#!/usr/bin/env node
/**
 * Generate the PostgreSQL baseline migration from prisma/schema.prisma.
 *
 * Why this exists: the schema runs on SQLite locally and PostgreSQL in
 * production, so Prisma's migration history targets Postgres. The baseline is
 * made idempotent (IF NOT EXISTS / duplicate_object guards) so `migrate deploy`
 * can be applied to a database that was created with `db push` without errors.
 *
 * Usage: node scripts/make-baseline-migration.mjs
 */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";

const schema = readFileSync("prisma/schema.prisma", "utf8");
const postgresSchema = schema.replace(
  /(datasource db \{\s*provider\s*=\s*)"[^"]*"/,
  '$1"postgresql"',
);

const tmp = "prisma/.schema.postgres.tmp.prisma";
writeFileSync(tmp, postgresSchema);

let sql;
try {
  sql = execSync(`npx prisma migrate diff --from-empty --to-schema-datamodel ${tmp} --script`, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
} finally {
  // keep the temp file out of git; remove after reading
}

// Make every statement safe to run against an already-populated database.
const idempotent = sql
  .replace(/CREATE TABLE "/g, 'CREATE TABLE IF NOT EXISTS "')
  .replace(/CREATE UNIQUE INDEX "/g, 'CREATE UNIQUE INDEX IF NOT EXISTS "')
  .replace(/CREATE INDEX "/g, 'CREATE INDEX IF NOT EXISTS "')
  .replace(
    /^ALTER TABLE ("[^"]+") ADD CONSTRAINT ("[^"]+") ([\s\S]*?);$/gm,
    (_match, table, constraint, rest) =>
      `DO $$ BEGIN\n  ALTER TABLE ${table} ADD CONSTRAINT ${constraint} ${rest};\nEXCEPTION WHEN duplicate_object THEN NULL; END $$;`,
  );

mkdirSync("prisma/migrations/0001_baseline", { recursive: true });
writeFileSync("prisma/migrations/0001_baseline/migration.sql", idempotent);
writeFileSync("prisma/migrations/migration_lock.toml", 'provider = "postgresql"\n');
try {
  unlinkSync(tmp);
} catch {
  /* already gone */
}
console.log("Baseline migration written to prisma/migrations/0001_baseline/migration.sql");
