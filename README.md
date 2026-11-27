# Northstar People & Payroll

A lightweight employee directory and salary-insights tool for HR teams. The
React interface talks to a Rails JSON API backed by PostgreSQL. Salary metrics
are reported in the employee's stored currency; amounts are never compared or
combined across currencies.

## Run locally with Docker Compose

Prerequisites: Docker Engine and the Docker Compose plugin.

```sh
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). The API is available at
[http://localhost:3000](http://localhost:3000). On first start, Compose prepares
the database and loads 10,000 sample employees. The seed can be rerun safely;
it upserts stable employee numbers in batches.

To refresh the sample data later, run
`docker compose exec api bundle exec rails db:seed`.

The credentials and secret in `docker-compose.yml` are for a local demo only.
Replace them, configure TLS and a managed PostgreSQL service, and build the
frontend with the deployed API URL before exposing this application publicly.

## Run services separately

Use Ruby 4.x and PostgreSQL 16 for the API, and Node.js 20+ for the frontend.
Create a PostgreSQL database, then run the Rails commands from the repository
root:

```sh
bundle install
export DATABASE_URL=postgres://localhost/salary_management_development
bin/rails db:prepare
bin/rails db:seed
bin/rails server -p 3000
```

In another terminal:

```sh
cd frontend
npm ci
npm run dev
```

Vite proxies `/api` requests to `http://localhost:3000`. To use another API
origin, set `VITE_API_BASE_URL` when starting/building the frontend and set
`FRONTEND_ORIGIN` for Rails CORS.

## Tests

```sh
export TEST_DATABASE_URL=postgresql:///salary_management_test?user=$USER
RAILS_ENV=test bin/rails db:create db:schema:load
RAILS_ENV=test bin/rails test
```

```sh
cd frontend
npm ci
npm test
npm run build
```

The Rails tests cover employee validation, filtered/paginated listing, CRUD,
validation failures, and country/job-title salary aggregates. The frontend
tests cover query construction, visible server validation errors, and create,
edit, and delete workflows.

## Capabilities

- Add, edit, search, filter, paginate, and delete employee records.
- Capture employee number, name, job title, department, country, annual salary,
  currency, hire date, and work email.
- Review country headcount, minimum/maximum/average salary by currency, and
  average salary by job title.
- Enforce required fields, non-negative salaries, ISO-style three-letter
  currency codes, and unique employee numbers.
- Seed 10,000 deterministic employees with multi-row PostgreSQL upserts in
  batches of 1,000. Source names are in `db/first_names.txt` and
  `db/last_names.txt`.

See [docs/architecture.md](docs/architecture.md) for design and performance
trade-offs. The short demo flow is described in
[docs/demo-script.md](docs/demo-script.md).
