# Code Summary: leave-management

## What was built

| Folder | Contents |
|---|---|
| `api/src/domain/` | Working days, date checks, balance rules, permissions and the Dhaka clock, as plain functions |
| `api/src/auth/`, `common/` | Sign-in and session, Origin check, input reading, error answers, safe request log |
| `api/src/leave-types/`, `balances/`, `leave-requests/`, `approval/`, `letters/` | The 13 endpoints of the SRS |
| `api/prisma/` | Schema, two migrations (the second holds the hand-written constraints) and the seed |
| `web/src/` | Sign-in, My balances, Apply, My requests, Requests to decide, Team records, All records |
| `e2e/` | Playwright browser and experience tests |
| `docs/api/openapi.yaml` | Generated from the code with `npm run openapi` in `api/` |

## Differences from the plan

| Plan | Built | Reason |
|---|---|---|
| Puppeteer drives Chromium | The API calls Chromium's own print-to-PDF | The Puppeteer releases that run here carried high-severity package advisories; the design (headless Chromium) is unchanged |
| Step 4 before step 5 | Step 5 committed before step 4 | The seed uses the working-day rule |
| Steps committed as each was finished | Steps 2 to 9 and 12 to 14 were written together, then committed step by step | Time; for steps 2 to 9 each commit was checked out and built and tested on its own |

## Choices made while coding

- A preview may show a negative balance; the form then says the balance is not enough. Sending is refused with 422.
- `GET /balances` returns one row for each person with the three leave types, and has no `to-decide` scope (422).
- Request and response fields use the names of the SRS validation table, such as `start_date`; `leave_type` in a request is the id from `GET /leave-types`.
- Lists accept `page` and `page_size` (20 by default, 100 at most).
- `npm` overrides raise two libraries inside Prisma (`effect`, `deepmerge-ts`) to patched versions.
