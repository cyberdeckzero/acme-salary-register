import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import { beforeAll, afterAll, beforeEach, expect, it } from "vitest";
import { changeSalary, directory } from "./register";

const db = new PGlite();
beforeAll(async () => {
  await db.exec(readFileSync("db/schema.sql", "utf8"));
});
afterAll(() => db.close());
beforeEach(async () => {
  await db.exec(`truncate salary_changes, employees;
    insert into employees(id,name,country,department,currency,salary) values
    ('EMP-00001','Alex Roy','India','Sales','INR',100),
    ('EMP-00002','Alex Roy','India','Sales','INR',201),
    ('EMP-00003','Arjun Khan','Canada','Finance','CAD',9900)`);
});
it("records one decision and rejects the stale draft", async () => {
  expect(await changeSalary(db, "EMP-00001", 1, "2.50", " Review ")).toBe(
    "saved",
  );
  expect(await changeSalary(db, "EMP-00001", 1, "4", "Retry")).toBe("conflict");
  expect(
    (
      await db.query(
        "select previous_salary,new_salary,version,reason from salary_changes",
      )
    ).rows,
  ).toEqual([
    { previous_salary: 100, new_salary: 250, version: 2, reason: "Review" },
  ]);
});
it("rolls back pay when the audit write fails", async () => {
  await db.exec(
    "insert into salary_changes(employee_id,version,previous_salary,new_salary,reason) values ('EMP-00001',2,50,100,'Fixture')",
  );
  await expect(
    changeSalary(db, "EMP-00001", 1, "3", "Review"),
  ).rejects.toThrow();
  expect(
    (
      await db.query(
        "select salary,version from employees where id='EMP-00001'",
      )
    ).rows,
  ).toEqual([{ salary: 100, version: 1 }]);
});
it("distinguishes missing employees, invalid reasons and unchanged pay", async () => {
  expect(await changeSalary(db, "EMP-00099", 1, "1", "Review")).toBe("missing");
  expect(await changeSalary(db, "EMP-00001", 1, "1", "Review")).toBe(
    "unchanged",
  );
  expect(await changeSalary(db, "EMP-00001", 1, "2", " ")).toBe("invalid");
});
it("keeps currencies separate and averages the middle two amounts", async () => {
  const result = await directory(db, {});
  expect(result.reports).toEqual([
    { currency: "CAD", n: 1, total: 9900, median: 9900 },
    { currency: "INR", n: 2, total: 301, median: 150.5 },
  ]);
});
it("filters duplicate names without confusing identities or treating % as a wildcard", async () => {
  expect(
    (
      await directory(db, { q: "alex", country: "India", department: "Sales" })
    ).employees.map((e) => e.id),
  ).toEqual(["EMP-00001", "EMP-00002"]);
  expect((await directory(db, { q: "%" })).reports).toEqual([]);
  expect((await directory(db, { q: "emp-00003" })).count).toBe(1);
});
it("reports the entire cohort on the second page", async () => {
  await db.exec(
    "insert into employees select 'X'||i,'Person','India','Sales','INR',100,1 from generate_series(1,30) i",
  );
  const result = await directory(db, { country: "India", page: 2 });
  expect(result.employees).toHaveLength(7);
  expect(result.reports[0].total).toBe(3301);
});
