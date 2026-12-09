import pg from "pg";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, it } from "vitest";
import { changeSalary } from "../../src/lib/register";

it("two independent sessions cannot both save against version one", async () => {
  if (!process.env.DATABASE_URL)
    throw new Error("Set DATABASE_URL to a disposable PostgreSQL database.");
  const database = `salary_test_${randomUUID().replaceAll("-", "")}`;
  const url = new URL(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL);
  const provisioner = new pg.Client({connectionString:url.href});
  await provisioner.connect();
  await provisioner.query(`create database ${database}`);
  url.pathname = `/${database}`;
  const pool = new pg.Pool({
    connectionString: url.href,
    max: 3,
  });
  const [admin, first, second] = await Promise.all([
    pool.connect(),
    pool.connect(),
    pool.connect(),
  ]);
  try {
    await admin.query(await readFile("db/schema.sql", "utf8"));
    await admin.query(
      "insert into employees values ('EMP-00001','A Roy','India','Sales','INR',100,1)",
    );
    await admin.query("begin");
    await admin.query("select id from employees for update");
    const writers = Promise.all([
      changeSalary(first, "EMP-00001", 1, "2", "First draft"),
      changeSalary(second, "EMP-00001", 1, "3", "Second draft"),
    ]);
    await admin.query("commit");
    expect((await writers).sort()).toEqual(["conflict", "saved"]);
    const result =
      await admin.query(`select e.version, e.salary = s.new_salary as consistent
      from employees e join salary_changes s on e.id=s.employee_id`);
    expect(result.rows).toEqual([{ version: 2, consistent: true }]);
  } finally {
    await admin.query("rollback");
    for (const client of [admin, first, second]) client.release();
    await pool.end();
    await provisioner.query(`drop database ${database}`);
    await provisioner.end();
  }
}, 30000);
