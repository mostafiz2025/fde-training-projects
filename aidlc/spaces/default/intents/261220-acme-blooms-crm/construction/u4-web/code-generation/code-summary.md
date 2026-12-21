# Code Summary: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `code-generation-plan.md` (approved) and `unit-test-instructions.md`. [scope]

## What was done

Two existing files were changed: `frontend/lib/api.ts` gained `endExpiredSession`, so a 401 for a request that carried a token removes the saved session and opens the login screen (rule BR4.2), and `frontend/lib/api.test.ts` gained the tests `expired_token_returns_to_login` and `wrong_login_does_not_redirect`. This gap was found while the design was written: the design option the person approved said an expired token returns to login, and the code did not do it. It was committed as 8cd6261, `feat: send the person to login when the saved token is rejected`. The reviewer also noted that the `@` alias in `frontend/vitest.config.mts` gave a bad path on Windows (no test uses it); it now uses `fileURLToPath`, which may or may not relate to the unexplained test failure. No file was created or deleted. The rest of the Unit was written earlier, before this AI-DLC pass, from the project brief and the BMAD documents; this pass checked it against the approved design. `source-manifest.json` lists the Unit's files so that the reviewer can inspect them.

Known limits recorded in the design: the page components have no automated test; the small-screen layout and the 2 second load target were not checked in a browser; lead details and users have no Retry button; the pipeline has no whole-board empty state and a failed move replaces the board with the error; the token is kept in local storage; the design items not built are the donut chart, the floral photo, a component library, an Assigned To column with an assignee filter, pipeline column totals and assignee on cards, and an Assigned field on the details screen outside the edit form.

## Files of the Unit (checked)

| Area | Files |
|---|---|
| Structure | `frontend/app`, `frontend/components`, `frontend/lib`, `frontend/package.json`, `frontend/vitest.config.mts` |
| Data access | `frontend/lib/api.ts`, `frontend/lib/types.ts` |
| Logic | `frontend/lib/leads.ts` |
| Screens | `frontend/components/Shell.tsx`, `StatusBadge.tsx`, and the pages login, dashboard, leads, leads/new, leads/[id], pipeline, users |
| Build | `frontend/Dockerfile`, the `web` service of `docker-compose.yml` |
| Tests | `frontend/lib/api.test.ts`, `frontend/lib/leads.test.ts` |

## Test result

The unit-scoped command ran: 2 test files, 25 tests passed, coverage on `lib/` 97.8% statements, 98.7% branches, 96% functions and 98.7% lines, above the floors. `tsc --noEmit` and `make lint` report nothing. Earlier, the frontend test run failed a few times with `Cannot read properties of undefined (reading 'config')` and then passed on a repeat with no change; the cause is not known.

## How to run

`make install`, then `make test`, then `docker compose up`.

## Assumptions & Open Questions

- Open questions: None.
