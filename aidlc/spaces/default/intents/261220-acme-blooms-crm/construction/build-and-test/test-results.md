# Test Results

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- The code summaries, plans and unit test instructions of u1-foundation to u5-platform, and their NFR requirements and design. [scope]

## Build status

On a fresh `git clone` of the repository (commit before the final documentation commit, with the logging fix): `make install` exit 0, `make test` exit 0, `make lint` exit 0, `make build` exit 0.

## Test results

| Package | Command | Total | Passed | Failed | Coverage |
|---|---|---|---|---|---|
| backend | make test (Jest) | 140 (10 suites) | 140 | 0 | 99.7% statements, 97.2% branches, 98.5% functions, 100% lines |
| frontend | make test (Vitest) | 25 (2 files) | 25 | 0 | lib/ 97.8% statements, 98.7% branches, 96% functions, 98.7% lines |

The backend then gained 3 tests for the logging fix below (143 in total, 11 suites), run with `make test` in the working copy: all pass.

## Live checks (local Compose stack, 506 leads loaded then removed)

| Check | Result |
|---|---|
| p95 over 20 requests, 506 leads | login 128 ms, users 5 ms, leads list 29 ms, search 18 ms, details 8 ms, history 5 ms, stats 4 ms, activity 6 ms, create 14 ms, edit 13 ms, status move 13 ms |
| Cold start (down, then up --wait) | db, api and web healthy in 24 s |
| Seed run twice | The counts did not change between runs (3 users; the seed creates 5 leads, the checked database held one extra lead added during the checks) |
| Stored password hashes | all start with $2b$10$ |
| Expired token | answered 401 |
| docker compose config without values | stops with the Set POSTGRES_PASSWORD and Set JWT_SECRET messages |

## Defects found

1. NFR4.4 and NFR7.3 were Not Met: the exception filter logged nothing for a rejected request (a 401 left no line in the api log), although the u1 design and NFR documents said it did. The root cause is in the generated code of u1-foundation. It was fixed here in one small change (`all-exceptions.filter.ts` now logs the status code and message as a warning, never the body) with 3 new tests in `all-exceptions.filter.spec.ts`, and re-checked on the live stack. This was done in place and not through the loop-back route; the u1 to u3 review records say the filter logs nothing for HTTP errors and are left as they were.
2. The frontend test run failed a few times with `Cannot read properties of undefined (reading 'config')` and passed on repeat with no change. It did not occur in the fresh clone run. The cause is not known; a possible link to the `@` alias path on Windows was fixed in vitest.config.mts.

## Not run

The small-screen layout and the 2 second first-content target (NFR9.1, NFR-U4.1) were first Unverified and were later checked in Chrome with a one-off script (login, create, edit, move, Lost with reason, search, pipeline, owner and salesperson views, 390 px layout); the script is not kept in the repository. No test makes the dashboard query fail and none runs the seed twice (the seed was run twice by hand above).

## Assumptions & Open Questions

- Open questions: None.
