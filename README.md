# ACME salary register

[Open the live app](https://acme-salary-register.vercel.app) · [Download the recorded walkthrough](https://raw.githubusercontent.com/cyberdeckzero/acme-salary-register/main/docs/demo.webm) · [One-page requirements](REQUIREMENTS.md) · [Architecture and roadmap](docs/engineering-plan.md)

A shared, editable **synthetic HR sandbox** for 10,000 employees across five countries. Filter the register by country and department, open an employee, change annual base pay with a reason, and return to the selection to see the revised spend. Each currency has its own headcount, spend and median. The application does not convert currencies or run payroll.

## Try the decision shown in the video

1. Select **India → Engineering** and apply the filters. Note the annual INR spend.
2. Open **EMP-00001**, change annual base by INR 1,000 and give a fictional reason.
3. Reload the profile. The prior amount, new amount, reason and UTC time are in salary history.
4. Choose **Back to selection**. Headcount is unchanged and INR spend reflects the difference. The demo is shared; other reviewers can also edit.

## Run locally

Use Node.js 24+ and an empty PostgreSQL database. For example, start a local instance with Docker:

```sh
docker run --name acme-register-db -e POSTGRES_PASSWORD=local-only -e POSTGRES_DB=acme -p 127.0.0.1:5432:5432 -d postgres:17
```

Create `.env.local` (ignored by Git) with `DATABASE_URL=postgres://postgres:local-only@localhost:5432/acme`. For a managed database, use its TLS-enabled connection string.

```sh
npm ci
npm run seed
npm run dev
```

Open `http://localhost:3000`. Seeding is explicit and transactional: rerunning it inserts missing seed identities without replacing existing salaries or clearing history.

## Verification

| Command | Evidence |
| --- | --- |
| `npm test` | Offline unit and PostgreSQL-compatible PGlite tests: amount parsing, seed count and repeatability, report scope and median, stale decisions, rollback. |
| `node --env-file=.env.local node_modules/vitest/vitest.mjs run tests/integration` | Real PostgreSQL writers race against one version. Requires permission to create a disposable database; uses `DATABASE_URL_UNPOOLED` if configured. Creates and drops only a generated test database. |
| `npm run build` | Strict TypeScript and optimized Next.js build. |
| `npx playwright install chromium` then `npm run test:e2e` | Starts the built app and exercises filter reset, recorded salary changes and report reconciliation. Seed a **test** database first; the test intentionally saves a salary decision. |

The [CI workflow](.github/workflows/check.yml) runs these checks using a disposable PostgreSQL service rather than the public demo. For an intentional hosted smoke test, set `APP_URL` to the deployment instead.

## Architecture and evidence

- `src/app/`: server-rendered directory and employee detail, with a React form and server action for changes. Filter URLs preserve the selected cohort.
- `src/lib/register.ts`: parameterized SQL reads and writes. A single PostgreSQL statement locks the prior row, checks the version, updates pay and appends history atomically.
- `db/`: schema constraints and deterministic roster. Base pay is integer minor units. For the fixed roster and enforced salary ceiling, totals and half-unit medians are exactly representable; formatting applies rounding only for display.
- [Engineering plan](docs/engineering-plan.md): system diagram, code structure, delivery gates, recovery procedures and post-assessment roadmap. [Delivery notes](docs/delivery-notes.md): actual engineering decisions, measurements and AI review evidence.

The assessment intentionally has no employee onboarding, FX rates or enterprise authentication. Do not enter real salary data. Real HR use requires SSO, role-enforced access, attributable audit events and tested recovery before ingestion.
