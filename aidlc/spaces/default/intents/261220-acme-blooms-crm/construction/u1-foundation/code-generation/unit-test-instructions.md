# Unit Test Instructions: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- The Testing Contract (test-after, standard strategy, 80% line-coverage floor) and the plan in `code-generation-plan.md`. [scope]

## Command

Run from the repository root:

`cd backend && npx jest --coverage src/auth src/users src/common`

The whole backend suite, which also enforces the 80% floor for the project, runs with `make test`.

## What it covers

| Layer | Spec file | Cases named after rules |
|---|---|---|
| Business logic | `src/auth/auth.service.spec.ts` | login with the right password; wrong password; unknown email |
| Repository | `src/users/users.service.spec.ts` | owner list without password data |
| API | `src/common/guards.spec.ts`, `src/controllers.spec.ts` | salesperson refused on the user list; protected routes need a token |

## Pass criteria

All tests pass, the backend coverage threshold is met, and the floor is not lowered.
