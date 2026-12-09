import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { RegisterFilters } from "../components/register-filters";
import { Button } from "../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { db } from "../lib/db";
import { directory, pageSize } from "../lib/register";
import { money } from "../lib/money";

export const dynamic = "force-dynamic";
type Params = Record<string, string | string[] | undefined>;
const currencyNames = new Intl.DisplayNames("en", { type: "currency" });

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
  const pageUrl = (p: number) => `/?${query}&page=${p}#directory`;
  return (
    <>
      <div className="page-heading">
        <h1>Salary register</h1>
        <p>Review annual base pay and manage employee salary records.</p>
      </div>
      <RegisterFilters key={query.toString()} {...filters} />
      <section id="overview" className="register-section">
        <div className="section-heading">
          <h2>Pay overview</h2>
          <span>Current selection · local currencies</span>
        </div>
        {reports.length ? (
          <div className="ledger-panel">
            <Table
              aria-label="Pay overview by currency"
              className="report-table"
            >
              <TableHeader>
                <TableRow>
                  <TableHead>Currency</TableHead>
                  <TableHead>Headcount</TableHead>
                  <TableHead>Annual base spend</TableHead>
                  <TableHead>Median salary</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reports.map((r) => (
                  <TableRow key={r.currency}>
                    <TableCell>
                      <span className="currency-code">{r.currency}</span>
                      <span className="currency-name">
                        {currencyNames.of(r.currency)}
                      </span>
                    </TableCell>
                    <TableCell>{r.n.toLocaleString("en")}</TableCell>
                    <TableCell
                      className="spend"
                      data-testid={`total-${r.currency}`}
                    >
                      {money(r.total, r.currency)}
                    </TableCell>
                    <TableCell>{money(r.median, r.currency)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <p className="empty-report">No pay figures for this selection.</p>
        )}
      </section>
      <section id="directory" className="register-section">
        <div className="section-heading">
          <h2>Employee directory</h2>
          <span>{count.toLocaleString("en")} matching employees</span>
        </div>
        {count ? (
          <div className="ledger-panel">
            <Table aria-label="Employee directory" className="directory-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Annual base</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <Link
                        className="person-link"
                        href={`/employees/${e.id}?${query}&page=${page}`}
                      >
                        <span className="initials" aria-hidden="true">
                          {e.name
                            .split(" ")
                            .map((s) => s[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                        <span>
                          {e.name}
                          <small>{e.id}</small>
                        </span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    </TableCell>
                    <TableCell>{e.country}</TableCell>
                    <TableCell>{e.department}</TableCell>
                    <TableCell>{money(e.salary, e.currency)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <nav className="pagination" aria-label="Directory pages">
              <span>
                Page {page} of {pages}
              </span>
              {page > 1 && (
                <Button asChild variant="outline" size="sm">
                  <Link href={pageUrl(page - 1)}>
                    <ChevronLeft />
                    Previous
                  </Link>
                </Button>
              )}
              {page < pages && (
                <Button asChild variant="outline" size="sm">
                  <Link href={pageUrl(page + 1)}>
                    Next
                    <ChevronRight />
                  </Link>
                </Button>
              )}
            </nav>
          </div>
        ) : (
          <div className="empty-state">
            <SearchX aria-hidden="true" />
            <h3>No employees match these filters</h3>
            <a className="quiet-link" href="/">
              Clear filters
            </a>
          </div>
        )}
      </section>
    </>
  );
}
