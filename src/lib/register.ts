import { parseSalary } from "./money";

export interface Database {
  query<T extends Record<string, unknown>>(
    sql: string,
    params?: unknown[],
  ): Promise<{ rows: T[] }>;
}
export type Employee = {
  id: string;
  name: string;
  country: string;
  department: string;
  currency: string;
  salary: number;
  version: number;
};
type Report = { currency: string; n: number; total: number; median: number };
export type Filters = {
  q?: string;
  country?: string;
  department?: string;
  page?: number;
};
export const pageSize = 25;

export async function directory(db: Database, filters: Filters) {
  const requested = Math.min(400, Math.max(1, Math.floor(filters.page || 1)));
  // Both payloads read the same filtered snapshot. The offset is clamped if a bookmarked page no longer exists.
  const sql = `with cohort as (
    select * from public.employees where
      ($1='' or strpos(lower(name),lower($1))>0 or strpos(lower(id),lower($1))>0)
      and ($2='' or country=$2) and ($3='' or department=$3)
    ), summaries as (
      select currency, count(*) as n, sum(salary) as total,
        percentile_cont(0.5) within group (order by salary) as median
      from cohort group by currency
    ), pages as (
      select greatest(1,least($4::int,ceil(count(*) / 25.0)::int)) as page from cohort
    ), entries as (
      select * from cohort order by id limit 25 offset (select (page-1)*25 from pages)
    )
    select (select page from pages) as page,
      coalesce((select json_agg(entries order by id) from entries),'[]') as employees,
      coalesce((select json_agg(summaries order by currency) from summaries),'[]') as reports`;
  const [row] = (
    await db.query<{ page: number; employees: Employee[]; reports: Report[] }>(
      sql,
      [
        (filters.q ?? "").trim(),
        filters.country ?? "",
        filters.department ?? "",
        requested,
      ],
    )
  ).rows;
  return {
    ...row,
    count: row.reports.reduce((sum, group) => sum + group.n, 0),
  };
}

export async function changeSalary(
  db: Database,
  id: string,
  version: number,
  amount: string,
  reason: string,
) {
  let salary: number;
  try {
    salary = parseSalary(amount);
  } catch {
    return "invalid" as const;
  }
  reason = reason.trim();
  if (
    !Number.isSafeInteger(version) ||
    version < 1 ||
    reason.length < 1 ||
    reason.length > 240
  )
    return "invalid";
  // One PostgreSQL statement is one transaction, including the dependent history insert.
  const { rows } = await db.query<{
    status: "missing" | "conflict" | "unchanged" | "saved";
  }>(
    `
    with prior as (
      select * from public.employees where id=$1 for update
    ), changed as (
      update public.employees e set salary=$3, version=p.version+1 from prior p
      where e.id=p.id and p.version=$2 and p.salary<>$3
      returning e.id,e.version,p.salary as previous_salary,e.salary
    ), recorded as (
      insert into public.salary_changes(employee_id,version,previous_salary,new_salary,reason)
      select id,version,previous_salary,salary,$4 from changed returning version
    )
    select case when exists(select 1 from recorded) then 'saved'
      when not exists(select 1 from prior) then 'missing'
      when (select version from prior)<>$2 then 'conflict' else 'unchanged' end as status`,
    [id, version, salary, reason],
  );
  return rows[0].status;
}

type Change = {
  version: number;
  previous_salary: number;
  new_salary: number;
  reason: string;
  changed_at: string;
};
export async function employeeDetail(db: Database, id: string) {
  const { rows } = await db.query<{ employee: Employee; history: Change[] }>(
    `
    select row_to_json(e) as employee, coalesce((select json_agg(s order by version desc)
      from public.salary_changes s where s.employee_id=e.id),'[]') as history
    from public.employees e where e.id=$1`,
    [id],
  );
  return rows[0];
}
