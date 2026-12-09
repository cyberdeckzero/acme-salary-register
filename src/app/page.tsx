import Link from "next/link";
import { db } from "../lib/db";
import { directory, pageSize } from "../lib/register";
import { money } from "../lib/money";

export const dynamic = "force-dynamic";
type Params = Record<string, string | string[] | undefined>;
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const raw = await searchParams;
  const value = (key: string) => (typeof raw[key] === "string" ? raw[key] : "");
  const filters = {
    q: value("q"),
    country: value("country"),
    department: value("department"),
  };
  const { reports, employees, count, page } = await directory(db, {
    ...filters,
    page: Number(value("page")),
  });
  const pages = Math.max(1, Math.ceil(count / pageSize));
  const query = new URLSearchParams(filters);
  const pageUrl = (p: number) => `/?${query}&page=${p}`;
  return (
    <>
      <p className="eyebrow">Workforce intelligence</p>
      <h1>Salary register</h1>
      <p className="intro">
        Explore annual base pay and maintain employee salary records.
      </p>
      <form key={query.toString()} className="filters" action="/">
        <label>
          Employee search
          <input
            name="q"
            defaultValue={filters.q}
            placeholder="Name or employee ID"
            maxLength={120}
          />
        </label>
        <label>
          Country
          <select name="country" defaultValue={filters.country}>
            <option value="">All countries</option>
            {[
              "Canada",
              "Germany",
              "India",
              "United Kingdom",
              "United States",
            ].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Department
          <select name="department" defaultValue={filters.department}>
            <option value="">All departments</option>
            {[
              "Engineering",
              "Finance",
              "Marketing",
              "Operations",
              "People",
              "Sales",
            ].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <button>Apply filters</button>
        <a href="/">Reset</a>
      </form>
      <section aria-label="Pay report">
        <div className="section-title">
          <h2>Pay overview</h2>
          <span>Current selection · local currencies</span>
        </div>
        <div className="cards">
          {reports.map((r) => (
            <article key={r.currency}>
              <div className="split">
                <strong>{r.currency}</strong>
                <small>{r.n.toLocaleString("en")} employees</small>
              </div>
              <small>Annual base spend</small>
              <b data-testid={`total-${r.currency}`}>
                {money(r.total, r.currency)}
              </b>
              <div className="median">
                Median · {money(r.median, r.currency)}
              </div>
            </article>
          ))}
        </div>
        {!count && <p>No pay figures for this selection.</p>}
      </section>
      <section>
        <div className="section-title">
          <h2>Employee directory</h2>
          <span>{count.toLocaleString("en")} matching employees</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Country</th>
                <th>Department</th>
                <th>Annual base</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((e) => (
                <tr key={e.id}>
                  <td>
                    <Link href={`/employees/${e.id}?${query}&page=${page}`}>
                      {e.name}
                      <small>{e.id}</small>
                    </Link>
                  </td>
                  <td>{e.country}</td>
                  <td>{e.department}</td>
                  <td>{money(e.salary, e.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!count && (
          <p>
            No employees match these filters.{" "}
            <Link href="/">Clear filters</Link>
          </p>
        )}
        <nav>
          <span>
            Page {page} of {pages}
          </span>
          {page > 1 && <Link href={pageUrl(page - 1)}>Previous</Link>}
          {page < pages && <Link href={pageUrl(page + 1)}>Next</Link>}
        </nav>
      </section>
    </>
  );
}
