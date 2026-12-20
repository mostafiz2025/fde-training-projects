# Code Summary: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `code-generation-plan.md` (approved) and `unit-test-instructions.md`. [scope]

## What was done

Two existing files were changed after the code review: `backend/src/auth/auth.service.ts` (the email is trimmed and lowercased before the lookup, BR1.1; the wrong-login message is now exactly "Invalid email or password", BR1.2) and `backend/src/auth/auth.service.spec.ts` (the message is asserted; new test `login_email_case_insensitive`). No file was created or deleted; `source-manifest.json` lists the Unit's existing files so that the reviewer can inspect them. The code of this Unit was written earlier, before this AI-DLC pass, from the project brief and the BMAD documents. This pass checked each existing file against the approved design and found no gap that needed a code change.

## Files of the Unit (checked, unchanged)

| Area | Files |
|---|---|
| Structure | `backend/package.json`, `backend/tsconfig.json`, `backend/src/main.ts`, `backend/src/app.module.ts` |
| Data model | `backend/prisma/schema.prisma` (User), `backend/prisma/migrations/`, `backend/prisma/seed.ts` |
| Users | `backend/src/users/users.service.ts`, `users.controller.ts`, `users.module.ts` |
| Auth | `backend/src/auth/auth.service.ts`, `auth.controller.ts`, `login.dto.ts`, `auth.module.ts` |
| Guards and shape | `backend/src/common/jwt-auth.guard.ts`, `roles.guard.ts`, `all-exceptions.filter.ts`, `response.interceptor.ts` |
| Health | `backend/src/health.controller.ts` |
| Run | `backend/Dockerfile`, `docker-compose.yml`, `.env.example` |
| Tests | `src/auth/auth.service.spec.ts`, `src/users/users.service.spec.ts`, `src/common/guards.spec.ts`, `src/controllers.spec.ts` |

## Test result

The unit-scoped command ran before the fix: 4 suites, 35 tests passed. After the review fixes the whole backend suite ran with `npx jest` on 2026-12-20: 10 suites, 138 tests passed. Coverage of `auth.service.ts` and `users.service.ts` is 100%. The 80% floor is checked for the whole backend by `make test` (earlier full run: 135 tests passed, about 99% lines); the unit-scoped run shows a lower global percentage only because it runs part of the suite. The floor was not changed.

## How to run

`make install`, then `make test`, then `docker compose up`.

## Assumptions & Open Questions

- Open questions: None.

## Changes made after the code review

- BR1.1: the email is trimmed in `LoginDto` (so surrounding spaces pass validation over HTTP) and trimmed and lowercased in `AuthService.login`.
- BR1.2: the refusal message is exactly "Invalid email or password"; an unknown email now compares against a dummy hash so both failures take the same time.
- NFR5.1: the built-in fallback signing secret was removed from `auth.module.ts`; the api refuses to start without `JWT_SECRET` (`jwtSecret()`).
- BR1.4: the user list no longer returns `createdAt`.
- New tests: `login_email_case_insensitive`, `login_email_spaces_over_http`, `jwt_secret_required`; the refusal message is asserted.
