# Code Generation Plan: leave-management

Status: Approved

Basis: the approved `requirements.md`, `srs.md`, `stories.md`, `qa-checkpoints.md`, `application-design.md`, `data-model.md` and `execution-plan.md`. This plan is the single source of truth for code generation. No application code is written before it is approved.

## 1. Unit context

| Item | Detail |
|---|---|
| Unit | One unit, `leave-management` (Units Generation is skipped) |
| Stories | US-01 to US-15 |
| Entities | User, LeaveType, LeaveBalance, LeaveRequest, Decision |
| Interfaces | The 13 REST endpoints in `srs.md` section 7; the web application calls them through `/api` |
| Code location | `api/`, `web/`, `e2e/`, `docs/api/` and the repository root; never `aidlc-docs/` |

## 2. Dependencies

| Dependency | Needed for | State |
|---|---|---|
| Docker with Docker Compose | Running and testing | Installed on the development machine |
| Node.js | Writing and linting | Installed on the development machine; containers pin a long-term support version |
| Network access | Container images, packages, fonts | Needed during setup |
| NestJS, Prisma, Next.js, Jest, Playwright, Puppeteer, bcrypt | Implementation | Exact versions are fixed in lock files at step 1 and scanned |
| Noto Sans Bengali and Noto Sans fonts (open licence) | Letter | Added at step 10 |
| Learner's name, public GitHub repository and deadline | `SUBMISSION.md` and hand-in | Not yet given |

## 3. Steps

Each step ends with its tests passing, lint clean and one commit of the shown type. No commit names an AI tool as co-author. Committing and pushing need the learner's permission.

- [x] Step 0: commit the approved planning and design documents (`docs: add requirements and design`), so the history shows the plan before the code
- [x] Step 1: Repository and tooling
- [x] Step 2: Docker and test environment
- [x] Step 3: Database schema and migrations
- [x] Step 4: Seed data
- [x] Step 5: Business rules and clock
- [x] Step 6: Sign-in, security and errors
- [x] Step 7: Leave types and balances
- [x] Step 8: Leave requests
- [x] Step 9: Approval
- [ ] Step 10: Approval letter
- [ ] Step 11: OpenAPI and list completion
- [ ] Step 12: Web: shell, sign-in, balances
- [ ] Step 13: Web: apply and my requests
- [ ] Step 14: Web: decisions and records
- [ ] Step 15: Browser and experience tests
- [ ] Step 16: Documentation and hand-in files

| Step | Work | Depends on | Done when | Commit | Main paths |
|---|---|---|---|---|---|
| 1 Repository and tooling | `api/`, `web/`, `e2e/` projects, TypeScript strict mode, ESLint with complexity limit 15, duplication check, `.env.example`, `Makefile` | None | Lint runs with no warnings on the empty projects; lock files exist | `chore: set up projects and linters` | repository root and each part |
| 2 Docker and test environment | `api/Dockerfile` (with Chromium), `web/Dockerfile`, `e2e/Dockerfile`, a `.dockerignore` beside each, `docker-compose.yml`, `docker-compose.test.yml` with its own PostgreSQL, `make install`, `make test`, coverage output | 1 | `docker compose up` and `make test` run on a clean checkout with no `.env` for tests | `chore: add docker and test setup` | repository root and each part |
| 3 Database schema and migrations | `api/prisma/schema.prisma` with the five entities and indexes; Prisma migration; hand-written SQL migration for check constraints, `btree_gist` and the overlap exclusion constraint | 2 | Migrations apply to an empty database; each constraint refuses a bad row in a test | `feat: add database schema and constraints` | `api/prisma/`, `api/test/api/constraints.spec.ts` |
| 4 Seed data | `api/prisma/seed.ts`: HR officer, two line managers (one designated), employees with Bangla and English names, three leave types, current-year balances, sample requests; creates only what is missing; passwords from `SEED_PASSWORD` | 3 | Running the seed twice changes nothing and resets no balance | `feat: add idempotent seed data` | `api/prisma/seed.ts`, `api/test/api/seed.spec.ts` |
| 5 Business rules and clock | `api/src/domain/`: working days, request checks, balance rules, `canView`, `canDecide`, `canCancel`, `canDownloadLetter`, Dhaka clock | 1 | Unit tests pass without database or network, including the midnight Dhaka case | `feat: add leave business rules` | `api/src/domain/`, `api/test/unit/` |
| 6 Sign-in, security and errors | `api/src/auth/` (bcrypt, 8 hour cookie session, sign out, current user), Origin check, authorization order 403, 404, 403, 409, `api/src/common/` error filter with constraint mapping, safe logging, input validation answering 422 | 3, 4, 5 | No protected route answers without a session; logs hold no personal data | `feat: add sign-in and access checks` | `api/src/auth/`, `api/src/common/` |
| 7 Leave types and balances | `api/src/leave-types/`, `api/src/balances/`: scopes, yearly row creation, name search with NFC, paging and sorting | 6 | Balance tests pass; a preview or list saves nothing | `feat: add leave types and balances` | `api/src/leave-types/`, `api/src/balances/` |
| 8 Leave requests | `api/src/leave-requests/`: preview, send, read one, list with scopes and status filter, cancel with a conditional update | 7 | Overlap, balance and date tests pass, including two requests sent at the same moment | `feat: add leave request workflows` | `api/src/leave-requests/` |
| 9 Approval | `api/src/approval/`: approve and reject in one transaction, conditional status update, balance reduction, decision record | 8 | Two approvals, and approve against cancel, at the same moment leave correct data | `feat: add approval with balance update` | `api/src/approval/` |
| 10 Approval letter | `api/src/letters/`: HTML template, value checks, escaping, `{{` check, Chromium PDF; Noto Sans Bengali and Noto Sans in `api/assets/fonts/` with licence | 9 | The PDF embeds the font, holds the six values and no `{{`; a Bangla name is checked by eye once | `feat: add bangla approval letter` | `api/src/letters/`, `api/assets/fonts/` |
| 11 OpenAPI and list completion | `docs/api/openapi.yaml` generated from the code; a test that every route is in it; sorting, filtering and search finished | 10 | The file matches the 13 endpoints; every endpoint has a good and a bad test | `docs: add openapi description` | `docs/api/openapi.yaml` |
| 12 Web: shell, sign-in, balances | `web/`: `/api` proxy, sign in, sign out, My balances, labels, one style, component tests | 6, 7 | Works at 375 pixels and by keyboard | `feat: add web sign-in and balances` | `web/src/`, `web/test/` |
| 13 Web: apply and my requests | Apply form with live working days and balance left, field errors that keep typed input, My requests, cancel, letter download, empty states | 8, 10, 12 | The messages match section 8 of the SRS | `feat: add apply and my requests pages` | `web/src/`, `web/test/` |
| 14 Web: decisions and records | Requests to decide with comment box, Team records, All records (view only), name search | 9, 13 | Each role sees only its own pages; the server still enforces every rule | `feat: add decision and records pages` | `web/src/`, `web/test/` |
| 15 Browser and experience tests | `e2e/`: Playwright configuration that uses the running application, flows and UX checkpoints | 14 | All browser checkpoints pass | `test: add browser tests` | `e2e/tests/` |
| 16 Documentation and hand-in files | `README.md` (Setup, Usage, Test, Docker prerequisite, known limitation), `SUBMISSION.md` with parts `api` (nestjs), `web` (nextjs), `e2e` (playwright); summary in `aidlc-docs/construction/leave-management/code/` | 15 | README has at least 150 words; no template line is left | `docs: add readme and submission` | `README.md`, `SUBMISSION.md` |

After step 16 comes the AI-DLC **Build and Test** stage (step 17): a clean-clone run of every command, the package and secret scans, coverage, the manual checks and the build and test instructions.

## 4. Functional requirement map

| Requirement | What | Steps | QA checkpoints |
|---|---|---|---|
| FR-01 | Sign in | 4, 6, 12 | 1, 2, 52, 53, 54 |
| FR-02 | Working days | 5, 8 | 9 |
| FR-03 | Apply and preview | 8, 13 | 10, 57, 58 |
| FR-04 | Balance check when sending | 5, 8 | 11, 12, 13 |
| FR-05 | Balance check at approval | 3, 9 | 32, 34 |
| FR-06 | No overlap | 3, 5, 8 | 14, 15, 16 |
| FR-07 | No past start date | 5, 8 | 17, 18 |
| FR-08 | No year crossing | 3, 5, 8 | 20 |
| FR-09 | Balances | 3, 4, 7, 9, 12 | 6, 7, 8, 55, 56 |
| FR-10 | Approve and reject | 5, 9, 14 | 24 to 27, 29 to 31, 33, 35, 61, 62 |
| FR-11 | Cancel | 5, 8, 13 | 21, 22, 23, 63 |
| FR-12 | Letter | 10, 13 | 36 to 39, 64 |
| FR-13 | HR view | 7, 8, 14 | 40 |
| FR-14 | Paged lists | 7, 8, 11, 13 | 41, 42, 43, 59, 60 |
| FR-15 | Authorization | 5, 6, 7 | 3, 4, 5, 44 |
| FR-16 | End date order | 3, 5, 8 | 19 |
| FR-17 | Pending first | 8, 14 | 28 |
| FR-18 | Name search | 7, 8, 11, 14 | 45, 46 |

## 5. Non-functional requirement map

| Requirement | What | Steps | How it is verified |
|---|---|---|---|
| NFR-01 | REST API and OpenAPI | 6 to 11 | Route-to-OpenAPI test; QA-52 to QA-64 |
| NFR-02 | Next.js web | 12 to 14 | Web build and browser tests |
| NFR-03 | PostgreSQL, Prisma, migrations, seed | 3, 4 | Constraint and seed tests |
| NFR-04 | Docker | 2 | `docker compose up` from a clean checkout; `.dockerignore` check |
| NFR-05 | Dhaka time | 5 | QA-17, QA-18 with a fixed clock near midnight |
| NFR-06 | Bangla and English | 7, 10, 13 | QA-36, QA-45; a Bangla comment in QA-24 |
| NFR-07 | Validation and errors | 6 | Good and bad input test for every endpoint |
| NFR-08 | Secrets and password hashes | 1, 4, 6 | Secret scan of files and history; `.env` ignored |
| NFR-09 | Safe logs | 6 | Test that logs hold no password, token, name or email |
| NFR-10 | Safe packages | 1, 17 | `npm audit --audit-level=high` for each part |
| NFR-11 | Tests for every rule | 3 to 15 | Test names come from the checkpoints |
| NFR-12 | One command and coverage | 2 | `make test` writes `api/coverage/` and `web/coverage/` |
| NFR-13 | Lint, complexity, duplication | 1, every step | Lint with no warnings; complexity 15; duplication under 5% |

| Experience requirement | QA checkpoints |
|---|---|
| UX-01 | 47 |
| UX-02 | 48 |
| UX-03 | 49, 50 |
| UX-04 | 51 |

## 6. QA checkpoint test map

Every automated test carries the name shown, preceded by its checkpoint number.

| QA | Covers | Level | Test name | Test files | Steps |
|---|---|---|---|---|---|
| QA-01 | AC-01 | API, UI | signs in with the right password | api/test/api/auth.spec.ts<br>e2e/tests/sign-in.spec.ts | 6, 12, 15 |
| QA-02 | AC-02 | API, UI | rejects a wrong password | api/test/api/auth.spec.ts<br>e2e/tests/sign-in.spec.ts | 6, 12, 15 |
| QA-03 | AC-03 | API | rejects a call without sign-in | api/test/api/access.spec.ts | 5, 6 |
| QA-04 | AC-04 | API | forbids an employee from approving | api/test/api/access.spec.ts | 5, 6 |
| QA-05 | AC-05 | API | hides another team's request | api/test/api/access.spec.ts | 5, 6 |
| QA-06 | AC-F02-01 | API, UI | shows my own balances | api/test/api/balances.spec.ts<br>e2e/tests/balances.spec.ts | 7, 9, 12, 15 |
| QA-07 | AC-19 | Unit, API | reduces the balance when a request is approved | api/test/unit/balance-rules.spec.ts<br>api/test/api/balances.spec.ts | 7, 9, 12 |
| QA-08 | AC-20 | Unit, API | keeps the balance when a request is rejected or cancelled | api/test/unit/balance-rules.spec.ts<br>api/test/api/balances.spec.ts | 7, 9, 12 |
| QA-09 | AC-06 | Unit | counts Thursday to Monday as 3 working days | api/test/unit/working-days.spec.ts | 5, 8, 13 |
| QA-10 | AC-07 | API, UI | shows working days and balance left before sending | api/test/api/preview.spec.ts<br>e2e/tests/apply.spec.ts | 5, 8, 13, 15 |
| QA-11 | AC-08 | Unit, API, UI | rejects leave longer than the balance | api/test/unit/request-rules.spec.ts<br>api/test/api/create-request.spec.ts<br>e2e/tests/apply.spec.ts | 5, 8, 13, 15 |
| QA-12 | AC-09 | Unit, API | accepts leave equal to the balance | api/test/unit/request-rules.spec.ts<br>api/test/api/create-request.spec.ts | 5, 8, 13 |
| QA-13 | AC-10 | API | ignores pending requests when checking the balance | api/test/api/create-request.spec.ts | 5, 8, 13 |
| QA-14 | AC-12 | Unit, API | rejects a request starting on the last day of an approved one | api/test/unit/request-rules.spec.ts<br>api/test/api/create-request.spec.ts | 5, 8, 13 |
| QA-15 | AC-13 | Unit, API | rejects a request overlapping a pending one | api/test/unit/request-rules.spec.ts<br>api/test/api/create-request.spec.ts | 5, 8, 13 |
| QA-16 | AC-14 | Unit, API | allows the dates of a rejected or cancelled request | api/test/unit/request-rules.spec.ts<br>api/test/api/create-request.spec.ts | 5, 8, 13 |
| QA-17 | AC-15 | Unit, API | rejects a start date before today in Dhaka | api/test/unit/request-rules.spec.ts<br>api/test/api/create-request.spec.ts | 5, 8, 13 |
| QA-18 | AC-16 | Unit, API | accepts a request starting today | api/test/unit/request-rules.spec.ts<br>api/test/api/create-request.spec.ts | 5, 8, 13 |
| QA-19 | AC-17 | Unit, API, UI | rejects an end date before the start date | api/test/unit/request-rules.spec.ts<br>api/test/api/create-request.spec.ts<br>e2e/tests/apply.spec.ts | 5, 8, 13, 15 |
| QA-20 | AC-18 | Unit, API | rejects a request that crosses the year end | api/test/unit/request-rules.spec.ts<br>api/test/api/create-request.spec.ts | 5, 8, 13 |
| QA-21 | AC-29 | API, UI | lets an employee cancel a pending request | api/test/api/cancel.spec.ts<br>e2e/tests/my-requests.spec.ts | 5, 8, 13, 15 |
| QA-22 | AC-30 | Unit, API | refuses to cancel a decided request | api/test/unit/permissions.spec.ts<br>api/test/api/cancel.spec.ts | 5, 8, 13 |
| QA-23 | AC-31 | API | forbids managers and the HR officer from cancelling | api/test/api/cancel.spec.ts | 5, 8, 13 |
| QA-24 | AC-21 | API, UI | approves a team request with a comment | api/test/api/approval.spec.ts<br>e2e/tests/decide.spec.ts | 5, 9, 14, 15 |
| QA-25 | AC-22 | API, UI | requires a comment to approve or reject | api/test/api/approval.spec.ts<br>e2e/tests/decide.spec.ts | 5, 9, 14, 15 |
| QA-26 | AC-23 | Unit, API | forbids deciding your own request | api/test/unit/permissions.spec.ts<br>api/test/api/approval.spec.ts | 5, 9, 14 |
| QA-27 | AC-27 | Unit, API | refuses to decide a request that is no longer pending | api/test/unit/permissions.spec.ts<br>api/test/api/approval.spec.ts | 5, 9, 14 |
| QA-28 | AC-28 | UI | shows pending requests first with a comment box | e2e/tests/decide.spec.ts | 5, 9, 14, 15 |
| QA-29 | AC-24 | API | lets the HR officer decide a line manager's request | api/test/api/approval.spec.ts | 5, 9, 14 |
| QA-30 | AC-25 | Unit, API | forbids the HR officer from deciding an employee's request | api/test/unit/permissions.spec.ts<br>api/test/api/approval.spec.ts | 5, 9, 14 |
| QA-31 | AC-26 | API | lets the designated manager decide the HR officer's request | api/test/api/approval.spec.ts | 5, 9, 14 |
| QA-32 | AC-11 | Unit, API | refuses an approval that would take the balance below zero | api/test/unit/balance-rules.spec.ts<br>api/test/api/approval.spec.ts | 5, 9 |
| QA-33 | AC-39 | Unit, API | approves a pending request after its start date has passed | api/test/unit/balance-rules.spec.ts<br>api/test/api/approval.spec.ts | 5, 9 |
| QA-34 | AC-40 | Unit, API | refuses a late approval without enough balance | api/test/unit/balance-rules.spec.ts<br>api/test/api/approval.spec.ts | 5, 9 |
| QA-35 | AC-41 | Unit, API | rejects a pending request after its start date has passed | api/test/unit/balance-rules.spec.ts<br>api/test/api/approval.spec.ts | 5, 9 |
| QA-36 | AC-32 | API, UI | prints a Bangla name correctly in the letter | api/test/api/letter.spec.ts<br>e2e/tests/letter.spec.ts | 10, 13, 15 |
| QA-37 | AC-33 | Unit, API | never leaves a placeholder in the letter | api/test/unit/letter-template.spec.ts<br>api/test/api/letter.spec.ts | 10, 13 |
| QA-38 | AC-34 | API | refuses a letter for a request that is not approved | api/test/api/letter.spec.ts | 10, 13 |
| QA-39 | AC-42 | Unit, API | shows the six approved items in the letter | api/test/unit/letter-template.spec.ts<br>api/test/api/letter.spec.ts | 10, 13 |
| QA-40 | AC-35 | API, UI | shows the HR officer every record without editing | api/test/api/records.spec.ts<br>e2e/tests/records.spec.ts | 7, 8, 14, 15 |
| QA-41 | AC-F04-01 | API, UI | lists my own requests with their status | api/test/api/lists.spec.ts<br>e2e/tests/my-requests.spec.ts | 8, 11, 13, 15 |
| QA-42 | AC-F04-02 | API, UI | filters and sorts my requests | api/test/api/lists.spec.ts<br>e2e/tests/my-requests.spec.ts | 8, 11, 13, 15 |
| QA-43 | AC-36 | API | pages requests with a status filter | api/test/api/lists.spec.ts | 8, 11, 13 |
| QA-44 | AC-F07-01 | API, UI | shows a manager only their team's records | api/test/api/records.spec.ts<br>e2e/tests/records.spec.ts | 7, 11, 14, 15 |
| QA-45 | AC-37 | API, UI | finds an employee by a Bangla name | api/test/api/records.spec.ts<br>e2e/tests/records.spec.ts | 7, 11, 14, 15 |
| QA-46 | AC-38 | API | does not find people outside the manager's team | api/test/api/records.spec.ts | 7, 11, 14 |
| QA-47 | UX-01 | UI | shows errors beside the field and keeps what was typed | e2e/tests/ux.spec.ts | 13, 14, 15 |
| QA-48 | UX-02 | UI | tells the user what to do when a list is empty | e2e/tests/ux.spec.ts | 13, 14, 15 |
| QA-49 | UX-03 | UI | works on a phone-sized screen | e2e/tests/ux.spec.ts | 13, 14, 15 |
| QA-50 | UX-03 | UI | works with the keyboard alone | e2e/tests/ux.spec.ts | 13, 14, 15 |
| QA-51 | UX-04 | Manual | uses real labels and one style | manual check, recorded in the build and test results | 13, 14, 15 |
| QA-52 | POST /auth/login | API | POST /auth/login good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-53 | POST /auth/logout | API | POST /auth/logout good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-54 | GET /auth/me | API | GET /auth/me good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-55 | GET /leave-types | API | GET /leave-types good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-56 | GET /balances | API | GET /balances good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-57 | POST /leave-requests/preview | API | POST /leave-requests/preview good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-58 | POST /leave-requests | API | POST /leave-requests good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-59 | GET /leave-requests | API | GET /leave-requests good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-60 | GET /leave-requests/{id} | API | GET /leave-requests/{id} good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-61 | POST /leave-requests/{id}/approve | API | POST /leave-requests/{id}/approve good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-62 | POST /leave-requests/{id}/reject | API | POST /leave-requests/{id}/reject good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-63 | POST /leave-requests/{id}/cancel | API | POST /leave-requests/{id}/cancel good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |
| QA-64 | GET /leave-requests/{id}/letter | API | GET /leave-requests/{id}/letter good and bad input | api/test/api/endpoints.spec.ts | 6 to 11 |

PRD criteria `AC-F02-01`, `AC-F04-01`, `AC-F04-02` and `AC-F07-01` are QA-06, QA-41, QA-42 and QA-44. Web component tests in `web/test/` give the web part its coverage report.

## 7. Quality gates

| Gate | When | Passes when |
|---|---|---|
| Step gate | End of each step | Its tests pass, lint has no warnings, nothing secret is staged |
| Rule gate | After step 5 | Unit tests cover every business rule BR-01 to BR-12 |
| API gate | After step 11 | Every endpoint has a good and a bad test; OpenAPI matches; concurrency tests pass |
| Interface gate | After step 15 | Browser and UX checkpoints pass |
| Final gate | Build and Test | A fresh clone passes `make install` and `make test`; `docker compose up` works; no high or critical package hole; no secret in history; complexity 15 or less; duplication under 5% |

## 8. Known limitations

Signing out deletes the cookie but does not revoke a token that was already copied; it expires within 8 hours. `make test` needs Docker.
