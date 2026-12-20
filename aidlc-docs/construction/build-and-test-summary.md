# Build and Test Summary: Acme Blooms Leads & Pipeline CRM

BMAD agent: Winston (System Architect)

Run on a fresh clone of the repository on 2026-12-20.

| Check | Command | Result |
| --- | --- | --- |
| Install | `make install` | Passed |
| Backend tests | `make test` (Jest, coverage) | 10 suites, 132 tests passed, about 99% statements and 100% lines (floor 80%) |
| Frontend tests | `make test` (Vitest, coverage) | 2 files, 23 tests passed, 100% coverage of tested modules |
| Lint | `make lint` | ESLint, Stylelint and Prettier report nothing |
| Backend build | `tsc -p tsconfig.build.json` | Passed |
| Frontend build | `next build` | Passed, 8 routes |
| Stack start | `docker compose up --build` | db, api, web healthy |
| Smoke | login, create lead, duplicate phone, invalid move, dashboard | 201, 409, 400, totals correct |

Not covered: browser end-to-end tests.
