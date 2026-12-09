import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("seeds 10,000 unique employees without overwriting a later decision", async () => {
  const db = new PGlite();
  try {
    await db.exec(readFileSync("db/schema.sql", "utf8"));
    const seed = readFileSync("db/seed.sql", "utf8");
    await db.exec(seed);
    await db.exec("update employees set salary = 101 where id = 'EMP-00001'");
    await db.exec(seed);
    expect(
      (await db.query("select count(distinct id)::int as n from employees"))
        .rows,
    ).toEqual([{ n: 10000 }]);
    expect(
      (await db.query("select salary from employees where id='EMP-00001'"))
        .rows,
    ).toEqual([{ salary: 101 }]);
  } finally {
    await db.close();
  }
}, 30000);
