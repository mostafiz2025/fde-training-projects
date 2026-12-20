# Unit Test Instructions: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- The Testing Contract (test-after, standard strategy, 80% line-coverage floor) and the plan in `code-generation-plan.md`. [scope]

## Command

Run from the repository root:

`cd backend && npx jest --coverage src/leads src/lead-history src/common/phone.spec.ts`

The whole backend suite, which also enforces the 80% floor for the project, runs with `make test`.

## What it covers

| Layer | Spec file | Cases named after rules |
|---|---|---|
| Business logic | `src/leads/lead-rules.spec.ts` | allowed and refused moves; closed leads; the 7-day Waiting boundary |
| Business logic | `src/common/phone.spec.ts` | every phone format becomes +8801XXXXXXXXX; invalid numbers refused |
| Business logic | `src/leads/leads.service.spec.ts` | create, duplicate phone 409, Lost needs a reason, closed lead frozen, salesperson cannot open another's lead, owner reassigns |
| Repository | `src/lead-history/lead-history.service.spec.ts` | history rows and change rows, oldest first |
| API | `src/leads/dto/update-lead.dto.spec.ts` | status not accepted by an edit, unknown source refused |

## Pass criteria

All tests pass, the backend coverage threshold is met, and the floor is not lowered.
