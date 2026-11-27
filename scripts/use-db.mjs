#!/usr/bin/env node
/**
 * Flip prisma/schema.prisma between the SQLite (local dev) and PostgreSQL
 * (production) providers. Client regeneration is chained in package.json.
 *
 *   npm run db:local     # sqlite + regenerate  (default, use before commits)
 *   npm run db:cloud     # postgresql + regenerate (before pushing to Supabase/Neon/…)
 */
import { readFileSync, writeFileSync } from "fs";

const target = process.argv[2];
if (target !== "sqlite" && target !== "postgresql") {
  console.error("Usage: node scripts/use-db.mjs <sqlite|postgresql>");
  process.exit(1);
}

const schemaPath = "prisma/schema.prisma";
const source = readFileSync(schemaPath, "utf8");

// Already on the requested provider? Nothing to do — treat as success so the
// build proceeds (the deploy-time flip is idempotent).
const current = source.match(/datasource db \{\s*provider\s*=\s*"([^"]*)"/)?.[1];
if (current === target) {
  console.log(`✓ schema provider is already ${target} — no rewrite needed`);
  process.exit(0);
}

// Anchor on the datasource block so the generator's `provider = "prisma-client-js"`
// line is never touched. Works for both SQLite and PostgreSQL layouts.
const updated = source.replace(
  /(datasource db \{\s*provider\s*=\s*)"[^"]*"/,
  `$1"${target}"`,
);

if (updated === source) {
  console.error(`Could not rewrite the provider line in ${schemaPath}.`);
  process.exit(1);
}

writeFileSync(schemaPath, updated);
console.log(`✓ schema provider → ${target}`);
