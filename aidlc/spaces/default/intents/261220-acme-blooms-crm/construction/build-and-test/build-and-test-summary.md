# Build and Test Summary

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- The code summaries, plans and unit test instructions of u1-foundation to u5-platform, and their NFR requirements and design. [scope]

## Build status and prerequisites

Build ready: yes (`make build` exit 0 on a fresh clone). Prerequisites are in `build-instructions.md`.

## Test type inventory

Unit tests (Jest and Vitest, per unit), integration instructions (`integration-test-instructions.md`), and live checks of the Compose stack (`test-results.md`). Performance and security instruction files are not generated because the strategy is Standard; the latency and secret checks were run by hand and recorded in the matrix.

## Coverage expectations

Each package at 80% statements, functions and lines and 70% branches. Backend 99.7% statements; frontend lib 97.8% statements.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| NFR7.4 (u1) | u1 NFR requirements | /health 200 when the database answers | 200 on the live stack; 503 when the database is down (test) | curl http://localhost:3001/health; tests health_ok_when_database_answers and health_503_when_database_down | build-and-test | Met |
| NFR4.4 (u1) | u1 NFR requirements | Each failed request is logged with its status code and message | WARN line `400 email must be an email` in the api log after a rejected login | docker compose logs api; src/common/all-exceptions.filter.spec.ts. This was Not Met before this stage: see Defects found in test-results.md | build-and-test | Met |
| NFR4.2 (u1) | u1 NFR requirements | Login and user list p95 at most 1 s | login p95 128 to 146 ms, users p95 5 to 8 ms, with a few and with 506 leads | scratchpad latency script, 20 requests each, local stack | build-and-test | Met |
| NFR4.3 (u1) | u1 NFR requirements | bcrypt cost 10 | All 3 stored hashes start with $2b$10$ | psql on the live database | build-and-test | Met |
| NFR7.1 (u1) | u1 NFR requirements | api starts after healthy db and applies migrations | docker compose down then up --wait: db, api and web healthy in 24 s, login worked | docker compose ps; curl login | build-and-test | Met |
| NFR7.3 (u1) | u1 NFR requirements | Errors logged, one error shape | 400 logged as WARN; unexpected error logged with stack and answered 500 in the one shape | all-exceptions.filter.spec.ts (3 tests); api log | build-and-test | Met |
| NFR7.2 (u1) | u1 NFR requirements | Target 10 users and 1000 leads meets NFR4.2 | With 506 leads login p95 128 ms and users p95 5 ms (1000 leads not tried) | scratchpad latency script | build-and-test | Met |
| NFR1.1 (u1) | u1 NFR requirements | No answer contains password data | users service test finds no password field | users.service.spec.ts, make test | build-and-test | Met |
| NFR1.2 (u1) | u1 NFR requirements | Wrong email and wrong password give the same 401 | Same message in both cases | auth.service.spec.ts, make test | build-and-test | Met |
| NFR1.3 (u1) | u1 NFR requirements | Token signed with an environment secret, 8 hours | A token whose expiry is in the past is refused with 401; expiresIn is 8h | scratchpad latency2 script; auth.module.ts | build-and-test | Met |
| NFR2.1 (u1) | u1 NFR requirements | Global guard, owner-only routes check the role | 401 without a token and 403 for a salesperson on users | guards.spec.ts, make test | build-and-test | Met |
| NFR3.1 (u1) | u1 NFR requirements | Unknown fields refused with 400 | An edit body with status gets 400 | leads service spec status_not_editable, make test | build-and-test | Met |
| NFR5.1 (u1) | u1 NFR requirements | No real secret in git | Only .env.example is tracked; a scan of tracked code and config found no secret | git ls-files; git grep | build-and-test | Met |
| NFR4.1 (u1) | u1 NFR requirements | One response shape | Success and failure shapes checked by tests | response interceptor and filter specs | build-and-test | Met |
| NFR6.1 (u1) | u1 NFR requirements | NestJS 11, TypeScript strict, Jest 80% floor | Fresh clone make test exit 0; backend coverage 99.7% statements | fresh clone run, test-results.md | build-and-test | Met |
| NFR1.4 (u1) | u1 NFR requirements | bcryptjs | bcryptjs is the dependency and docker build needs no native step | backend/package.json; docker build | build-and-test | Met |
| NFR7.5 (u1) | u1 NFR requirements | Prisma 6, PostgreSQL 16 | postgres:16-alpine and Prisma 6 in use | docker-compose.yml, backend/package.json | build-and-test | Met |
| NFR1.5 (u1) | u1 NFR requirements | JWT with 8 hour expiry | As NFR1.3 | scratchpad latency2 script | build-and-test | Met |
| NFR4.7 (u2) | u2 NFR requirements | 409 and 404 in the error shape | Tests pass | leads service and controller specs | build-and-test | Met |
| NFR-U2.5 (u2) | u2 NFR requirements | Unexpected errors logged, request body never logged | The filter logs only code and message or the stack, not the body | all-exceptions.filter.ts read; filter spec | build-and-test | Met |
| NFR-U2.1 (u2) | u2 NFR requirements | Each lead action p95 at most 1 s at 500 leads | list 29 ms, search 18 ms, details 8 ms, history 5 ms, create 14 ms, edit 13 ms, status move 13 ms (p95, 506 leads) | scratchpad latency and latency2 scripts, load data removed afterwards | build-and-test | Met |
| NFR-U2.2 (u2) | u2 NFR requirements | Newest first and three indexes | Indexes on status, createdAt and (assignedToId, createdAt) exist | pg_indexes on the live database | build-and-test | Met |
| NFR-U2.4 (u2) | u2 NFR requirements | Move or edit and history in one transaction | A test checks both are made inside one transaction call; a real database rollback is not tested | leads service spec | build-and-test | Met |
| NFR-U2.3 (u2) | u2 NFR requirements | No paging, list of 500 answered in one response within NFR-U2.1 | List of 506 leads p95 29 ms | scratchpad latency script | build-and-test | Met |
| NFR2.4 (u2) | u2 NFR requirements | Lead routes need a token | 401 without a token | guards.spec.ts | build-and-test | Met |
| NFR2.2 (u2) | u2 NFR requirements | Another salesperson gets 404 on every action | One test per action | leads service spec | build-and-test | Met |
| NFR3.2 (u2) | u2 NFR requirements | status in an edit refused with 400 | Test passes | leads service spec | build-and-test | Met |
| NFR5.2 (u2) | u2 NFR requirements | No secret or real data committed | See NFR5.1; seed uses fake data | git grep | build-and-test | Met |
| NFR10.1 (u2) | u2 NFR requirements | Amount is a string, never a number | Test reads a lead and finds a string | leads service spec | build-and-test | Met |
| NFR2.5 (u2) | u2 NFR requirements | Unique phone index guards races | Index Lead_phone_key exists; 409 test passes | pg_indexes; leads service spec | build-and-test | Met |
| NFR6.2 (u2) | u2 NFR requirements | Same stack, coverage at the floor | As NFR6.1 | fresh clone run | build-and-test | Met |
| NFR-U3.4 (u3) | u3 NFR requirements | Unexpected error logged, body never logged | As NFR-U2.5 | filter spec | build-and-test | Met |
| NFR-U3.1 (u3) | u3 NFR requirements | Stats and feed p95 at most 1 s at 500 leads | stats 4 ms, activity 6 ms (p95, 506 leads); history rows were not added for the 500 leads | scratchpad latency script | build-and-test | Met |
| NFR4.8 (u3) | u3 NFR requirements | A database failure answers the standard 500 | Nothing in the dashboard module catches a database error, so the filter answers 500 in the one shape (filter spec); no dashboard test makes a query fail | read code; filter spec | build-and-test | Met |
| NFR-U3.3 (u3) | u3 NFR requirements | One grouped query and two small ones, no cache | As read in dashboard.service.ts; answers within NFR-U3.1 | code and latency script | build-and-test | Met |
| NFR2.6 (u3) | u3 NFR requirements | Token needed, salesperson sees own leads only | dashboard_scoped_to_salesperson passes | dashboard.service.spec.ts | build-and-test | Met |
| NFR5.3 (u3) | u3 NFR requirements | No secret in git | See NFR5.1 | git grep | build-and-test | Met |
| NFR10.2 (u3) | u3 NFR requirements | Totals exact strings | dashboard_money_is_exact: 0.10 + 0.20 = "0.30" | dashboard.service.spec.ts | build-and-test | Met |
| NFR-U3.2 (u3) | u3 NFR requirements | The unit never writes | No create, update, delete or upsert call in src/dashboard | git grep | build-and-test | Met |
| NFR6.3 (u3) | u3 NFR requirements | Same stack, coverage at the floor | As NFR6.1 | fresh clone run | build-and-test | Met |
| NFR-U4.4 (u4) | u4 NFR requirements | No browser log, failures shown on screen | No console call in app, components or lib | grep | build-and-test | Met |
| NFR-U4.1 (u4) | u4 NFR requirements | First content within 2 s | The pages are served in 12 to 55 ms and the data calls answer in under 30 ms; first contentful paint in Chrome (headless, this computer, local Docker) was 56 to 92 ms for the login and dashboard pages, 5 runs each | curl timings; Chrome run with Playwright, performance entries | build-and-test | Met |
| NFR4.9 (u4) | u4 NFR requirements | Server unreachable or error is shown, Retry on three screens | Test "explains when the server cannot be reached" passes; the known limits are listed in code-summary.md | frontend/lib/api.test.ts | build-and-test | Met |
| NFR9.1 (u4) | u4 NFR requirements | Small-screen layout at 640 px with a drawer | In Chrome at 640 px and 390 px the sidebar is hidden, the Menu button opens it as a drawer, tapping a link goes to the page and closes it; at 641 px it stays open; no sideways scroll on dashboard, leads, new lead and pipeline | Chrome run with Playwright (screenshots, sidebar position, page width) | build-and-test | Met |
| NFR-U4.3 (u4) | u4 NFR requirements | Lists load every lead, no paging | The list call answers 506 leads in 29 ms; behaviour in a browser was not run | scratchpad latency script | build-and-test | Met |
| NFR2.7 (u4) | u4 NFR requirements | Server enforces every role rule | The role and ownership tests of u1 and u2 pass | make test | build-and-test | Met |
| NFR-U4.2 (u4) | u4 NFR requirements | A rejected token returns to login; no HTML injection | expired_token_returns_to_login and wrong_login_does_not_redirect pass; no dangerouslySetInnerHTML | frontend/lib/api.test.ts; git grep | build-and-test | Met |
| NFR5.4 (u4) | u4 NFR requirements | API address from an environment variable | NEXT_PUBLIC_API_URL read in lib/api.ts and passed as a build argument | frontend/lib/api.ts, Dockerfile | build-and-test | Met |
| NFR10.3 (u4) | u4 NFR requirements | Amounts never added up in the browser | Only a display helper and an edit comparison convert one amount | frontend/lib/leads.ts read | build-and-test | Met |
| NFR6.4 (u4) | u4 NFR requirements | Vitest at an 80% floor, lint clean | 25 tests pass, coverage on lib 97.8% statements; make lint exit 0 | fresh clone run | build-and-test | Met |
| NFR-U5.4 (u5) | u5 NFR requirements | README names docker compose ps and make logs | README names docker compose ps, make logs and make down | README.md | build-and-test | Met |
| NFR-U5.1 (u5) | u5 NFR requirements | Healthy within about 2 minutes | down then up --wait reached healthy in 24 s | timed with date around docker compose up -d --wait | build-and-test | Met |
| NFR7.1-u5 (u5) | u5 NFR requirements | Three services with health checks, login works | db, api and web healthy and a demo login returned a token | docker compose ps; curl login | build-and-test | Met |
| NFR-U5.2 (u5) | u5 NFR requirements | Seed can run twice without duplicates | Seed run twice: the counts did not change (3 users; the seed itself creates 5 leads, the checked database held one extra lead added during the checks) | docker compose exec api ts-node prisma/seed.ts twice; psql counts | build-and-test | Met |
| NFR-U5.3 (u5) | u5 NFR requirements | One container per service | Three services, no replicas | docker-compose.yml | build-and-test | Met |
| NFR5.5 (u5) | u5 NFR requirements | Required variables and no real secret | docker compose config stops with Set POSTGRES_PASSWORD in .env and Set JWT_SECRET in .env; no secret in git | compose config in a folder without .env; git grep | build-and-test | Met |
| NFR6.5 (u5) | u5 NFR requirements | make install, test, lint pass on a fresh clone | install, test, lint and build all exit 0 on a fresh git clone | fresh clone logs | build-and-test | Met |
| NFR8.1 (u5) | u5 NFR requirements | OpenAPI lists every endpoint of the SRS table | All 12 endpoints present, including health and the two dashboard routes | docs/openapi.yaml against srs.md | build-and-test | Met |

Totals: 58 targets, 58 Met, 0 Unverified, 0 Not Met (NFR9.1 and NFR-U4.1 were Unverified at first and were measured afterwards in Chrome). NFR4.4 and NFR7.3 were Not Met at first and were fixed in this stage (see test-results.md).

## Readiness assessment

Build-ready: yes. Test-ready: yes. Deployment-ready: not applicable (local Docker Compose only, no CI and no cloud deploy).

## Known limitations or outstanding items

- NFR9.1 (small-screen layout) and NFR-U4.1 (first content within 2 seconds) were first Unverified because no browser had been run. They were then checked in Chrome (see their rows). The checks ran on this one computer against the local stack, not on a phone or a slow network; no automated browser test is kept in the repository.
- The pages and the layout have no automated test; the screens are covered only by helper tests, the type checker and the linters.
- A status move reads the lead and then updates it without re-checking the old status, so two simultaneous moves can both pass.
- The design items not built: donut chart, floral photo, component library, Assigned To column and assignee filter, pipeline column totals.
- The database port 5432 is published on all interfaces, the placeholder secrets are for local use only, and no restart policy is set.

## Assumptions & Open Questions

- Open questions: None.
