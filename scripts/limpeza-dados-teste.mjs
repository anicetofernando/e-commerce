// One-time removal of the test data (28/12/2026): orders, quote requests,
// conversations and contact messages made up to CUTOFF, plus the demo customer
// and the reviews written in that name. Parts, brands, administrators and
// other customer accounts stay.
//
// All or nothing, in one transaction. The rows are first copied to the BACKUP
// schema, whose existence also marks the job as done. Prints only counts.
import pg from "pg";

const BACKUP = "copia_dados_teste_20261228";
const CUTOFF = process.env.LIMPEZA_ATE ?? "2026-12-28T15:40:30"; // UTC, like the stored dates
const DEMO = "cliente@demo.com";

const demoUser = `(SELECT id FROM public."User" WHERE email = '${DEMO}' AND role = 'CUSTOMER')`;
const before = `"createdAt" < '${CUTOFF}'`;
const orders = `(SELECT id FROM public."Order" WHERE ${before})`;
const quotes = `(SELECT id FROM public."QuoteRequest" WHERE ${before})`;

// Children first, so the counts are what each line really removes.
const steps = [
  ["OrderItem", `"orderId" IN ${orders}`],
  ["Order", before],
  ["QuoteMessage", `"quoteRequestId" IN ${quotes}`],
  ["QuoteOffer", `"quoteRequestId" IN ${quotes}`],
  ["QuoteRequest", before],
  ["CustomerMessage", `${before} OR "userId" IN ${demoUser}`],
  ["ContactMessage", before],
  ["Review", `"userId" IN ${demoUser}`],
  ["WishlistItem", `"userId" IN ${demoUser}`],
  ["Address", `"userId" IN ${demoUser}`],
  ["User", `id IN ${demoUser}`],
];

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  const done = await client.query("SELECT 1 FROM information_schema.schemata WHERE schema_name = $1", [BACKUP]);
  if (done.rowCount) {
    console.log("[limpeza] Already done: nothing to remove.");
  } else {
    await client.query(`CREATE SCHEMA ${BACKUP}`);
    for (const [table, where] of steps) {
      await client.query(`CREATE TABLE ${BACKUP}."${table}" AS SELECT * FROM public."${table}" WHERE ${where}`);
    }
    for (const [table, where] of steps) {
      const removed = await client.query(`DELETE FROM public."${table}" WHERE ${where}`);
      const kept = await client.query(`SELECT count(*)::int AS n FROM ${BACKUP}."${table}"`);
      if (removed.rowCount !== kept.rows[0].n) throw new Error(`${table}: copy and removal do not match`);
      console.log(`[limpeza] ${table}: ${removed.rowCount}`);
    }
    // The stars shown on the parts that lost reviews.
    await client.query(`
      UPDATE public."Product" p SET
        "reviewCount" = (SELECT count(*) FROM public."Review" r WHERE r."productId" = p.id AND r."isApproved"),
        "averageRating" = COALESCE((SELECT round(avg(r.rating), 1) FROM public."Review" r WHERE r."productId" = p.id AND r."isApproved"), 0)
      WHERE p.id IN (SELECT "productId" FROM ${BACKUP}."Review")`);
  }
  await client.query("COMMIT");
} catch (err) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("[limpeza] Failed, nothing was removed:", err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
