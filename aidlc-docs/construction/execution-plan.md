# Execution Plan: Acme Blooms Leads & Pipeline CRM

BMAD agent: Winston (System Architect)

Order of work, with the unit of delivery and the commit type for each step.

| Step | Unit | Output | Commit type |
| --- | --- | --- | --- |
| 1 | Planning | BRD, PRD, personas, SRS, epics, stories, QA checkpoints | `docs:` |
| 2 | Design | Architecture with decisions, ERD | `docs:` |
| 3 | Backend foundation | NestJS project, Prisma schema, migration, seed | `chore:`, `feat:` |
| 4 | Auth and roles (E1) | Login, JWT guard, role guard, response shape | `feat:` |
| 5 | Leads and pipeline (E2, E3) | Create, normalised unique phone, status rules, history in one transaction | `feat:` |
| 6 | Search, Waiting, dashboard (E4) | Search, 7-day flag, per-status counts and totals | `feat:` |
| 6b | Lead editing (added after requirements questions) | Edit endpoint, edit history table, statusChangedAt, edit form | `feat:` |
| 7 | Backend tests | Tests named after business rules, 80% coverage floor | `test:` |
| 8 | Frontend | Login, dashboard, list and search, new lead, lead detail and history | `feat:` |
| 9 | Platform (E5) | Dockerfiles, Compose with health checks, Makefile, `.env.example` | `chore:` |
| 10 | Hand-in | OpenAPI, README, SUBMISSION, audit and state files | `docs:` |

Risks handled: NestJS 12 is ESM-only (use 11); Prisma output must never be redirected into SQL files; port 3000 may be busy (`WEB_PORT`).
