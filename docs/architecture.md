# Architecture and engineering notes

## Shape

```text
HR browser
    │ React 18 + TypeScript + MUI (Vite / static Nginx)
    │ JSON, paginated lists
    ▼
Rails 7.2 API ───── PostgreSQL 16
    │ CRUD, filters, grouped aggregates
    └── indexed employee table; batched, repeatable 10k seed
```

The app is intentionally a small Rails API and a separately built SPA. The
browser owns interaction state; Rails owns validation, pagination, and salary
aggregation. PostgreSQL computes insight aggregates rather than transferring
the full employee table to the UI.

## Data decisions

- Employee number is a unique, stable identifier used for repeatable seeding.
- Salary is a decimal annual amount accompanied by a three-letter currency
  code. The system never converts or compares different currencies.
- Country and job title are searchable/filterable strings instead of fixed
  enums, so HR can use values beyond the sample data.
- The list defaults to 25 rows and caps page size at 100. Country/title filters
  and search are applied in SQL before pagination.
- Compound country/job-title indexes support the insight query and directory
  filters. A unique index protects employee numbers at the database layer.

## Seed performance and repeatability

The seed reads the two checked-in name files once and generates employee
records deterministically. `upsert_all` sends each 1,000-row batch directly to
PostgreSQL inside one transaction, avoiding 10,000 model instantiations and
individual insert requests. Re-running it updates the same employee numbers
instead of duplicating the sample workforce.

The data is synthetic and uses `example.org` email addresses. Replace the
sample seed inputs and local-only Compose credentials before any public
deployment. For materially larger datasets, measure query plans and consider
database-backed trigram search and asynchronous seed/import jobs.

## Security and deployment boundaries

Rails strong parameters and model validation constrain writes. CORS is limited
to the configured frontend origin. Docker Compose is a local/demo deployment path, not a production hosting
service. This starter has no user authentication or authorization, so it must
not be exposed to the internet or used with real employee data. Before any
real deployment, add organization SSO and role-based authorization, then use
managed secrets, TLS, backups, restricted network access, and managed
PostgreSQL.

## Validation strategy

Rails integration tests exercise the JSON contract and database-backed CRUD
and aggregates. Model tests cover salary and currency validation. Vitest tests
cover the typed frontend API boundary and server error propagation. Both
projects have independent build/test commands so each layer can be iterated
without running a full browser suite.
