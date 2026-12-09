# Salary register implementation plan

> For agentic workers: use `executing-plans` for inline implementation or `subagent-driven-development` for staged implementation and review.

**Goal:** Let a reviewer follow a salary decision from employee search to audit history to updated reporting.

**Architecture:** One Next.js application serves the React UI and server-side data operations. PostgreSQL holds employee records and an append-only salary-change table. Use the same database schema for development, integration tests and hosting; unit tests need no network.

**Tech stack:** TypeScript, Next.js, PostgreSQL, Vitest, Playwright.

**Spec:** [Release requirements](../../../REQUIREMENTS.md)

## Global constraints

Seed 10,000 fictional employees. Use positive integer minor units and two-decimal currencies. Never sum unrelated currencies. Demonstrate the complete workflow against the hosted app and preserve incremental commits.

## Review focus

- Duplicate names must resolve to distinct IDs.
- Two HR tabs editing one employee must never silently overwrite each other.
- A failed history write must roll back the salary update.
- An even-sized cohort can have a median between two minor units; round only for display.
- Changing filters on the last directory page must return to page one.

## Delivery slices

- [ ] **Roster and money rules.** In `src/lib/money.test.ts`, pin `"10.01"` to `1001` and reject negative, zero, excess precision and unsafe values. Run the failing tests, implement `parseSalary` in `src/lib/money.ts`, then rerun. In `db/schema.sql` and `scripts/seed.ts`, assign stable IDs, markets and departments; test that running the seed twice leaves 10,000 distinct IDs and preserves edits. Commit the green slice.
- [ ] **Salary decisions.** In `src/lib/register.test.ts`, exercise two edits using the same expected version and a transaction that cannot append history. Implement `changeSalary` in `src/lib/register.ts` with a version-checked update and audit insert inside one transaction. Assert one winner, one history row, and unchanged pay on rollback. Commit after the tests pass.
- [ ] **Search and reports.** Add fixtures with duplicate names, two currencies, an empty filter result and odd/even cohorts. Test `listEmployees` and `reportPay` against those fixtures before adding the queries in `src/lib/register.ts`. Verify pagination changes neither totals nor median. Commit the queries with their tests.
- [ ] **HR workflow.** Write Playwright checks for ID search, filter reset, validation, a salary change surviving reload and an updated currency report. Implement the directory in `src/app/page.tsx` and detail view under `src/app/employees/[id]/`. Run the browser suite and production build; commit.
- [ ] **Delivery.** Provision a dedicated database, apply the schema, seed and deploy. Exercise the hosted workflow and capture a video with fictional data. Add the repository, deployment, video and reproduction instructions to `README.md`; record which AI suggestions were adopted and how they were checked. Run all tests and inspect the final Git history before sharing.
