# Unit Test Instructions: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- The Testing Contract (test-after, standard strategy, 80% line-coverage floor) and the plan in `code-generation-plan.md`. [scope]

## Command

Run from the repository root:

`cd backend && npx jest --coverage src/dashboard src/controllers.spec.ts`

The whole backend suite, which also enforces the 80% floor for the project, runs with `make test`. A scoped run reports the global threshold as not met because it runs only part of the suite; that is expected.

## What it covers

| Layer | Spec file | Cases named after rules |
|---|---|---|
| Business logic | `src/dashboard/dashboard.service.spec.ts` | counts and totals for four statuses; exact 0.30; salesperson scope; feed merged newest first; feed scope |
| API | `src/controllers.spec.ts` | the dashboard controller passes the user to the service |

## Pass criteria

All tests pass in the scoped run, and `make test` meets the backend coverage threshold with the floor unchanged.
