import pg from "pg";
import { readFile } from "node:fs/promises";

if (!process.env.DATABASE_URL)
  throw new Error(
    "Set DATABASE_URL to your dedicated salary register database.",
  );
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  await client.query("BEGIN");
  for (const file of ["schema.sql", "seed.sql"]) {
    await client.query(
      await readFile(new URL(`../db/${file}`, import.meta.url), "utf8"),
    );
  }
  await client.query("COMMIT");
  console.log(
    "Roster ready:",
    (await client.query("select count(*) from public.employees")).rows[0].count,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
