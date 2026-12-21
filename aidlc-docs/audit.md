# Audit Log: Acme Blooms Leads and Pipeline CRM

Every entry is a real step from the git history or a real command run. Times are 2026-12-20.

| Step | What happened | Evidence |
| --- | --- | --- |
| 1 | Read the HR review checklist and the project brief; agreed rules: small typed commits, no co-author line, no course material in the repo | conversation |
| 2 | Installed GNU Make, AI-DLC 2.12.0 and BMAD 7.2.1; `aidlc doctor` reported 0 problems | tool output |
| 3 | AI-DLC workspace added, `.gitignore` set | commit `chore: add AI-DLC workspace and project gitignore` |
| 4 | AI-DLC classic plan created (17 stages); practices discovery drafted, 6 questions written, then paused for time | `aidlc/spaces/default/intents/...` |
| 5 | BRD by Mary, PRD and personas by John, SRS, architecture and ERD by Winston, epics and stories by Sofia | commits `docs: add business requirements document` to `docs: add user stories with Given/When/Then criteria` |
| 6 | Backend: Prisma schema, migration, seed; login and roles; leads, pipeline rules, history, dashboard | commits `feat: add Prisma schema...`, `feat: add login...`, `feat: add leads...` |
| 7 | Backend tests named after business rules: 108 tests, about 99% coverage | commit `test: add backend unit tests named after the business rules` |
| 8 | Frontend: setup, API client, screens, 18 tests; lint clean; `next build` OK | frontend commits |
| 9 | Docker Compose first run failed: stray Prisma banner text in `migration.sql`; removed it | commit `fix: remove stray Prisma banner text from the initial migration` |
| 10 | Docker Compose second run: db, api and web healthy; login, create lead, duplicate phone 409, invalid step 400, dashboard totals checked | command output |
| 11 | Fresh clone: `make install && make test && make lint` passed | command output |
| 12 | OpenAPI file, README, SUBMISSION.md, QA checkpoints, execution plan, build-and-test summary, Excel copies of the business documents | later `docs:` commits |
| 13 | AI-DLC stages 1 to 4 run with approval at each gate: practices discovery, requirements analysis, user stories, refined mockups | `aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/` |
| 14 | Lead editing and edit history added (backend, screens, docs) | commits `feat: add lead editing...` |
| 15 | Screens redone from `acme-blooms-crm-design.md` (Tailwind, Lucide, sidebar, Pipeline and Users pages) and Recent Activity endpoint added; backend 135 tests, frontend 23 tests | commits `feat: apply the Acme Blooms design...`, `feat: add the recent activity feed...` |
| 16 | Fresh clone check after these changes: `make install`, `make test` (135 + 23 tests pass) and `make lint` all passed | command output |
| 17 | AI-DLC Inception phase finished: domain design, units generation, contract design and delivery planning ran with approval at each gate; Construction started and was stopped at the first Unit (functional design for u1-foundation) because time ran out | `aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/` |

| 18 | AI-DLC Construction ran for all five units (foundation, leads, dashboard, web, platform): functional design, NFR requirements, NFR design, infrastructure design and code generation, each with a separate reviewer and an approved unit checkpoint (`make test`). The passes checked the earlier code against new designs and found real gaps, fixed in commits: `/health` now queries the database, login email trimmed and no fallback signing secret, a rejected token returns to login, rejected requests are logged, Vitest alias path | `aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/` |
| 19 | Build and Test: fresh clone `make install`, `make test` (143 backend and 25 frontend tests pass), `make lint` and `make build` exit 0; live Compose checks at 506 leads (p95 at most 146 ms), cold start 24 s, seed run twice; 58 targets, 58 Met (the last two, small-screen layout and first content, were checked in Chrome after approval) | `construction/build-and-test/` |
| 20 | Addendum on 2026-12-21, after the steps above: validation errors now answer 422 and an invalid status move 409; the lead list is paged with server-side status and source filters; HTTP-level API tests and Playwright browser tests were added; npm overrides removed the high vulnerabilities; the numbers in step 19 (143 backend and 25 frontend tests) were the count at that time, now 211 backend, 26 frontend and 11 browser tests | git history, `SUBMISSION.md` |

## Decisions

- NestJS 11 and Prisma 6 were pinned because NestJS 12 is ESM-only and broke Jest.
- Status change and history row are saved in one `prisma.$transaction`.
- Waiting is computed when a lead is read, not stored.
- Money is `Decimal(12,2)`, returned as a string.
