import Link from "next/link";
import { ArrowLeft, ArrowRight, History } from "lucide-react";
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
      <Link className="back-link" href={`/?${query}#directory`}>
        <ArrowLeft size={16} />
        Back to selection
      </Link>
      <div className="page-heading">
        <h1>{e.name}</h1>
        <p>
          <span className="employee-id">{e.id}</span> · {e.department} ·{" "}
          {e.country}
        </p>
      </div>
      <div className="profile">
        <section className="balance">
          <h2>Current annual base</h2>
          <strong>{money(e.salary, e.currency)}</strong>
          <span>Gross base salary · Version {e.version}</span>
        </section>
        <SalaryForm employee={e} />
      </div>
      <section className="register-section salary-history">
        <div className="section-heading">
          <h2>Salary history</h2>
          <span>Most recent first · UTC</span>
        </div>
        {history.length === 0 ? (
          <p className="empty-report">
            <History size={18} />
            No changes since the initial roster.
          </p>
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
                {money(h.previous_salary, e.currency)}{" "}
                <ArrowRight aria-label="changed to" size={16} />{" "}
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
