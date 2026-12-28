// Keeps the production database schema in step with prisma/schema.prisma.
//
// Runs before `next build`. It only acts on Vercel production builds
// (VERCEL_ENV=production): preview builds share the same database, so a
// branch must never change the production schema. Locally it does nothing.
//
// It runs `prisma db push` WITHOUT --accept-data-loss: if a schema change
// could drop or lose data, Prisma refuses, the build fails and the current
// production deployment stays live. Such changes must be applied by hand.
import { spawnSync } from "node:child_process";

if (process.env.VERCEL_ENV !== "production") {
  console.log(`[db-sync] VERCEL_ENV=${process.env.VERCEL_ENV ?? "(unset)"}: skipping schema sync.`);
  process.exit(0);
}

// Schema changes need a direct connection, not the pooler.
const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("[db-sync] No DATABASE_URL_UNPOOLED or DATABASE_URL set.");
  process.exit(1);
}

console.log("[db-sync] Syncing production database schema...");
const result = spawnSync("npx", ["prisma", "db", "push"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, DATABASE_URL: url },
});

if (result.status !== 0) {
  console.error(
    "[db-sync] Schema sync failed. If Prisma reported possible data loss, " +
      "review and apply the change by hand, then redeploy."
  );
  process.exit(result.status ?? 1);
}

// One-time removal of the test data; does nothing once it has run.
const cleanup = spawnSync("node", ["scripts/limpeza-dados-teste.mjs"], {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: url },
});
if (cleanup.status !== 0) process.exit(cleanup.status ?? 1);
