# ACME salary register: engineering plan, from empty repo to first release

**Audience:** the engineer implementing the assessment and the reviewer evaluating it.  
**Scope authority:** [one-page product requirements](../REQUIREMENTS.md). **Delivery checklist:** [implementation slices](superpowers/plans/2026-12-09-salary-register.md). This document describes the target design. A milestone is complete only when its exit check passes.

## 1. Product contract

The primary workflow is **find → inspect → change → verify**. An HR manager finds a specific employee, sees the current annual base salary in its original currency, records a change with a reason, and verifies the resulting report. The useful management question is “What are our headcount, spend and typical base salary in this cohort?” A median answers “typical” without letting a few large salaries dominate.

| Person's action | Observable result |
| --- | --- |
| Search a shared surname | Names can repeat; stable employee IDs distinguish records. |
| Filter to Engineering in India | Directory, count and INR report use the same selected population. |
| Change one salary by INR 1,000 | Headcount stays fixed; INR spend rises by exactly 1,000; other currencies do not move. The median may stay unchanged. |
| Save an edit opened before a colleague's change | The earlier draft cannot replace the newer value; the manager sees a conflict and can reload and reconsider. |
| Refresh the detail page | The new current salary and its dated history are still there. |

**Release boundary:** annual gross base only, changes effective immediately, one synthetic roster. No FX assumptions, real personnel data, employee imports, payroll execution or approval workflows. The public assessment is a shared synthetic sandbox: identify it on every edit screen. If real HR data is introduced, access control becomes a release blocker (see §7).

## 2. System architecture

```text
Browser (React UI; URL owns directory filters and page)
    │ HTTPS
    ▼
Next.js on Vercel, near database
    ├─ Directory / report page ─── read filters ────┐
    ├─ Employee detail page ────── read history ────┤
    └─ Salary form → server action → validate ──────┤
                                                    ▼
                                    Register module (typed operations)
                                          │ parameterized SQL
                                          ▼
                                  Neon / PostgreSQL
                                  employees ──< salary_changes
                                          ▲
                         explicit schema + seed CLI (release step)
```

**Use one deployable application.** Server-render the initial directory and detail pages; use client components only where pending state, form feedback or focus management requires them. Call the register module directly from server code. A separate HTTP service, job queue, warehouse or generated API client adds coordination without solving a current user problem. If a second consumer appears, put an authenticated API in front of the same operations.

**Use one source of truth.** PostgreSQL owns constraints, transactions and report arithmetic. Do not duplicate salary state in a browser store, cache mutable report totals across requests, or precompute a dashboard that can lag behind a successful edit. Use pooled connections in serverless functions, a small per-instance connection limit and a direct connection for schema administration. Keep secrets and the database client out of the client bundle.

## 3. Data model and consistency

| Relation | Fields and invariants |
| --- | --- |
| `employees` | Stable `id` primary key (e.g. `EMP-00001`), display name, country, department, ISO currency, `annual_base_minor BIGINT > 0`, `version INTEGER >= 1`. Initial salary comes from the seed; identity and currency are read-only in v1. |
| `salary_changes` | Primary key, employee FK with deletion restricted, resulting version, previous and new minor units, reason, database-generated `TIMESTAMPTZ`. Unique `(employee_id, resulting_version)`. Disallow identical amounts and blank or overlong reasons. No product operation updates or deletes history. |

**Money:** accept decimal text in major units, validate at the server boundary, and convert by splitting digits rather than multiplying a floating-point number. Limit each salary to a documented range that is safe across the UI, application and database. Compute totals in SQL exact numeric types; do not silently cast a PostgreSQL aggregate to a JavaScript number that could lose precision. Format money only at presentation. Seed currencies with two minor digits; supporting JPY or KWD later requires a currency precision policy, not a formatter tweak.

**Write protocol:** `changeSalary(employeeId, expectedVersion, amountText, reason)`:

1. Validate ID, version, monetary precision and a trimmed reason; reject a missing or oversized field before acquiring a connection.
2. Begin a transaction on one checked-out connection. Read the employee `FOR UPDATE`; return “not found” if absent. Compare the locked row's version to `expectedVersion`; reject stale and no-change submissions.
3. Update salary and increment the version. Insert the audit row using the locked old amount and returned new version. Commit before returning success. On either write failure, roll back; always release the connection.
4. Refresh the detail and directory/report reads. Disable repeat submission while pending. The version check is the server-side protection even if the client retries after a lost response. On ambiguous network failure, offer a refresh to inspect the committed history before retrying.

**Read protocol:** use a shared filter definition and bound SQL parameters. Use stable `ORDER BY id` and 25 rows per page; changing filters resets to page one. Treat name search as literal text, not a user-supplied SQL wildcard pattern. Directory name/ID search is a population filter too: label reports **“Current selection”** so their changing scope is clear. For each currency compute count, sum and median over the filtered set **before** pagination. For even counts average the middle two salaries using exact arithmetic; round a half minor unit only at display. An empty selection returns no report rows, not a fabricated zero median. For totals displayed alongside directory rows, obtain both from one statement or a short read-only repeatable-read transaction.

**Indexing:** PK lookup covers ID detail; `(employee_id, resulting_version)` also serves ordered history. At 10k rows, measure before adding indexes for low-cardinality department/country filters or substring search. Keep a representative `EXPLAIN (ANALYZE, BUFFERS)` for unfiltered, filtered and last-page reads. If volume grows, consider trigram search and cursor pagination based on measured plans.

## 4. Target code structure

```text
src/
  app/
    layout.tsx                     shared shell and synthetic-data notice
    page.tsx                       directory, URL filters, report, pagination
    employees/[id]/page.tsx        identity, current salary, change history
    employees/[id]/actions.ts      translate form input and domain outcomes
    employees/[id]/salary-form.tsx accessible form, pending/conflict feedback
    error.tsx, not-found.tsx       safe failure and missing-record states
  lib/
    db.ts                         server-only pool and transaction lifecycle
    money.ts, money.test.ts        decimal parsing, bounds and display policy
    register.ts                   list, report, detail, change operations
    register.test.ts              database-backed contract and rollback tests
db/schema.sql                     first schema; version later changes explicitly
scripts/seed.mjs                  reproducible roster; explicit CLI only
tests/e2e/                        manager journey and filter/paging regression
docs/                             requirements links, decisions, demo evidence
README.md                         reviewer entry point and reproduction commands
```

Keep SQL next to the operation that owns it. Share the filter builder and money rules; avoid a generic CRUD repository or global state layer. Use typed domain outcomes for expected errors (invalid input, missing record, stale version); unexpected database errors reach a safe error boundary. Show persistent form labels, errors adjacent to the affected field, keyboard-reachable navigation and the explicit ISO currency beside editable values.

## 5. Implementation roadmap and exit gates

Implement vertical slices in dependency order. Each slice should leave a useful, verifiable commit. Do not rewrite history after the fact to simulate incremental development.

| Stage | Build in this order | Exit evidence |
| --- | --- | --- |
| 0. Frame | Commit requirements first. Record currency/report scope, synthetic-data policy, workspace and architecture. | Requirements commit precedes product code; review can trace exclusions to the HR job. |
| 1. Establish a roster | Lock dependencies; configure strict TypeScript. Write failing money cases; implement parser. Apply schema to a disposable database. Seed 10,000 deterministic identities across multiple markets and departments in one transaction. Use conflict handling that preserves existing rows. | Fresh seed yields exactly 10,000 unique IDs; rerun preserves count, salaries and history. Local setup instructions work without access to the hosted database. |
| 2. Record a decision | Write persistence tests first; implement locked version check, update and audit insert. Cover the failure path, not just success. | Two writers with the same version produce one change; a forced audit failure leaves the old salary and version intact. |
| 3. Answer pay questions | Build a fixture small enough to check by hand. Implement literal search, filters, pagination and grouped aggregates. | Mixed currencies stay separate; odd/even medians, empty selection, stable IDs and full-cohort totals are verified. |
| 4. Deliver the HR screens | Wire directory and profile to real reads, then add the mutation. Build loading, empty, invalid, missing and conflict states. Test through accessible names. | A browser test finds an employee, edits, reloads, verifies history and checks the relevant currency total. Filtering from a later page returns valid results. |
| 5. Rehearse release | Run clean install, unit/integration tests, type check, production build and E2E against an isolated database. Inspect query plans and check phone-width layout and keyboard-only editing. | Commit test/build results, meaningful performance observations and known limits. No production credentials in the repository, CI output or recording. |
| 6. Publish and demonstrate | Apply additive schema to the dedicated database, seed, deploy to the personal Vercel workspace, then exercise the **public production alias** in a fresh browser. Record the workflow and add links to the README. | Reviewers can open repository, app and video without account-specific links. Confirm deployment persists an edit after refresh; provide the repository link for the submission email. |

## 6. Verification strategy

- **Unit / on every change:** exact parsing (`"10.01" → 1001`), smallest unit, upper bound, zero/negative, exponent and excess precision. Table-driven examples use no network, wall clock or random data.
- **Database contracts / every push:** run real PostgreSQL semantics against isolated fixtures. Embedded PostgreSQL is suitable for fast schema, query and transaction checks; use two independent connections to a disposable PostgreSQL instance for true concurrent writers. A serial test with two stale versions is useful but is not a lock-contention test.
- **Browser / before release:** use Playwright against a production build and isolated seed. Assert what the manager sees, including ISO currency, edit confirmation, ordered history, stale form recovery and filtered counts. Do not make CI depend on the public demo or on another run's data.
- **Independent arithmetic oracle:** with same-currency salaries 100 and 201 minor units expect count 2, sum 301, exact median 150.5 minor units. Add one employee in another currency and prove the first result is unchanged. Exercise a cohort bigger than a page.
- **Operational checks:** measure database time separately from end-to-end response time; distinguish cold start from warm requests and note dataset size and region. Target a responsive interactive page rather than promising unmeasured latency. For failure diagnosis, log operation, duration and error class, never employee names, proposed salaries, free-text reasons or connection strings.

## 7. Release, recovery and subsequent milestones

**Environment separation.** Local development uses a developer database, CI a disposable one, production the dedicated Neon database. Preview builds must not write to production: attach a separate database/branch before enabling writable previews or disable them. Keep `.env*`, provider state and build artifacts out of Git. Run the seed explicitly, never from a page request or on every application boot.

**Release protocol.** Review the diff and dependencies; pass the gates above; apply compatible schema changes before new code; deploy; verify public access, one read, one edit and its report. If the application regresses, revert to the previous known-good deployment while retaining salary history. Do not roll back a data issue by reseeding. Before a destructive migration, verify backup/restore and rehearse reconciliation; schema v1 needs no destructive step. Record build/deployment identifier alongside the video.

**Reviewer video (roughly 90 seconds).** Start with the 10,000-person directory. Choose a department and country and note spend. Open one employee, record a small known delta with a reason, reload the history, return to the same cohort and show the exact spend change. End with the requirements and test commands. Record only the synthetic app, never an environment or provider dashboard.

**After the assessment, in dependency order:**

1. **Before any real HR pilot:** organizational SSO, HR-only authorization at every read/write, actor identity in audit events, restricted database roles, retention policy, rate limits, monitoring and tested restore. Exit: prove unauthorized users cannot read or change pay and each authorized change is attributable.
2. **For migration off workbooks:** validate sample country files with HR, define an import contract, dry-run and reconcile row counts and per-currency sums, then add idempotent imports and rejected-row reports. Exit: HR signs off on a reconciliation before cutover.
3. **Only when requested by compensation owners:** effective-dated decisions, approval roles and point-in-time reporting; then an explicitly dated FX policy if leadership needs a consolidated total. Each changes the meaning of a report, so agree on examples before changing the schema.

**AI working protocol.** Use AI to propose test cases, draft small slices and critique decisions. Keep the human-checkable evidence: the framing prompt, selected design and discarded alternatives, red/green commands, relevant failures and corrections, and hosted smoke results. Label proposals as proposals. Running a generator, obtaining a successful deploy or receiving a confident review is not evidence that salary arithmetic or concurrency is correct.
