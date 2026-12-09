import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "../../../lib/db";
import { employeeDetail } from "../../../lib/register";
import { money } from "../../../lib/money";
import { SalaryForm } from "./salary-form";

export const dynamic = "force-dynamic";
export default async function Detail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const result = await employeeDetail(db, id);
  if (!result) notFound();
  const { employee: e, history } = result;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (
      ["q", "country", "department", "page"].includes(key) &&
      typeof value === "string"
    )
      query.set(key, value);
  }
  return (
    <>
      <Link href={`/?${query}`}>Back to selection</Link>
      <p className="eyebrow">Employee · {e.id}</p>
      <h1>{e.name}</h1>
      <p className="intro">
        {e.department} · {e.country}
      </p>
      <div className="profile">
        <section className="balance">
          <small>Current annual base</small>
          <h2>{money(e.salary, e.currency)}</h2>
          <span>Gross base salary · Version {e.version}</span>
        </section>
        <SalaryForm employee={e} />
      </div>
      <section>
        <h2>Salary history</h2>
        {history.length === 0 ? (
          <p>No changes since the initial roster.</p>
        ) : (
          history.map((h) => (
            <article className="history" key={h.version}>
              <small>
                Version {h.version} ·{" "}
                {new Date(h.changed_at)
                  .toISOString()
                  .replace("T", " ")
                  .slice(0, 19)}{" "}
                UTC
              </small>
              <strong>
                {money(h.previous_salary, e.currency)} →{" "}
                {money(h.new_salary, e.currency)}
              </strong>
              <p>{h.reason}</p>
            </article>
          ))
        )}
      </section>
    </>
  );
}
