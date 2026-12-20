# Submission: Acme Blooms Leads and Pipeline CRM

## What was built

All eight requirements of the brief work end to end, plus lead editing (decided during requirements analysis: owner or the lead's salesperson edits open leads, every edit is kept): record a lead, block duplicate phones (any typed format), move leads New, Proposal sent, Won or Lost (Lost needs a reason, closed leads cannot move), search by name or phone, salesperson/owner access, the 7-day Waiting flag, per-step counts and totals, and a status history with who and when.

- API: NestJS, JWT login, global auth and role guards, one response shape, Prisma with PostgreSQL. Status change and its history row are saved in one transaction. Money is `Decimal(12,2)`, phone is unique in both the app and the database.
- Web: Next.js screens for login, dashboard, lead list with search, new lead, and lead detail with history.
- Run: `docker compose up --build` starts database, API and web, each with a health check. Migrations and demo data are applied by the API container.

## How to run and check

See `README.md`. In short: `cp .env.example .env`, `docker compose up --build`; or `make install && make test && make lint`.

## How it was checked

- `make install && make test && make lint` pass on a fresh clone.
- Backend: 10 suites, 132 tests, about 99% line coverage (threshold 80%). Tests are named after the business rules (phone formats, closed lead is immutable, lost needs a reason, 7-day boundary, salesperson cannot open another's lead).
- Frontend: 23 tests, 100% coverage of the tested modules; ESLint, Stylelint and Prettier report nothing; `next build` succeeds.
- Docker Compose was started from a clean database; migration applied, login worked, a lead was created, a duplicate phone returned 409, an invalid step jump returned 400, and the dashboard returned per-status totals.

## Documents

- `aidlc-docs/inception/requirements/`: BRD, PRD, personas, SRS, epics, user stories.
- `aidlc-docs/inception/application-design/`: architecture with decisions, ERD.
- `docs/openapi.yaml`: API description.

## Honest notes and known gaps

- The planning documents were written in the role of each BMAD agent (Mary, John, Winston, Sofia) directly, not through BMAD's step-by-step facilitation.
- AI-DLC was installed and its workflow started, but because of the time limit it was paused at the first stage (practices discovery). Its record is in `aidlc/spaces/default/intents/`. The later AI-DLC stages were not run, so there is no full AI-DLC stage trail.
- The web screens are tested through helper-function unit tests and a build; there are no browser (end-to-end) tests.
- There is no refresh token or logout on the server side; the JWT lives in the browser's local storage and expires after the configured time.
- Amounts are returned as decimal strings and may drop a trailing zero (for example `1200.5`).
