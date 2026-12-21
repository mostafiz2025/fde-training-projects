# Unit Test Instructions: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- The Testing Contract (test-after, standard strategy, 80% line-coverage floor) and the plan in `code-generation-plan.md`. [scope]

## Command

Run from the repository root:

`cd frontend && npx vitest run --coverage`

The whole project, which also runs the backend suite and enforces the floors, runs with `make test`; `make lint` runs the linters.

## What it covers

| Layer | Spec file | Cases named after rules |
|---|---|---|
| Repository / data access | `lib/api.test.ts` | session saved, loaded and cleared; API message and status shown (`duplicate_phone_refused`); server unreachable; `expired_token_returns_to_login`; `wrong_login_does_not_redirect`; helper paths |
| Business logic | `lib/leads.test.ts` | next allowed statuses (`new_to_proposal_ok`), money and date display, edit comparison |
| Frontend behavior | none | the page components have no automated test; `tsc --noEmit` and `make lint` check them (known limit) |

## Pass criteria

All tests pass and coverage on `lib/` meets the floors (80% statements, functions and lines, 70% branches) unchanged. A failure with the message `Cannot read properties of undefined (reading 'config')` appeared a few times when the files were being rewritten; run the command again, and report it if it persists.
