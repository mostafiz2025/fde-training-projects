# Code Generation Plan: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- Unit u3-dashboard (`unit-of-work.md`), its functional design (BR3.1 to BR3.4), NFR requirements and design (NFR-U3.1 to NFR-U3.4, NFR2.6, NFR4.8, NFR5.3, NFR6.3, NFR10.2), infrastructure design, and the Testing Contract (test-after, layer by layer, 80% line coverage). [scope]

## Important note

The code of this Unit already exists in the repository: it was written earlier from the project brief and the BMAD documents, before this AI-DLC pass. This plan therefore does not write new files. Each step names the existing file, checks it against the approved design, fixes any gap it finds, and ticks the box. Application code stays at the workspace root, never in the record folder.

## Steps

- [x] 1. Project structure and production configuration skeleton: `backend/src/dashboard/dashboard.module.ts`, registered in `backend/src/app.module.ts` (NFR6.3).
- [x] 2. Test runner and its unit-scoped command: Jest in `backend/package.json`; command `cd backend && npx jest --coverage src/dashboard src/controllers.spec.ts`, with the 80% line-coverage floor left unchanged (NFR6.3).
- [x] 3. Data model: this Unit adds no model and no migration; it reads `Lead`, `LeadHistory` and `LeadChange` of `backend/prisma/schema.prisma` (entities StatusSummary and ActivityEntry are answers, not stored).
- [x] 4. Data model tests: not applicable; the read queries are exercised through the dashboard service spec.
- [x] 5. Repository / data access: the grouped stats query and the two ordered activity queries inside `backend/src/dashboard/dashboard.service.ts` (BR3.1, BR3.3, BR3.4; NFR-U3.2).
- [x] 6. Repository tests: `backend/src/dashboard/dashboard.service.spec.ts` (the queries receive the scope and the limit).
- [x] 7. Business logic: `backend/src/dashboard/dashboard.service.ts` (four statuses with 0 and 0.00, exact decimal totals as strings, salesperson scope, merge and sort of the feed; BR3.1 to BR3.4, NFR10.2).
- [x] 8. Business logic tests: `backend/src/dashboard/dashboard.service.spec.ts` (`dashboard_counts_and_totals`, `dashboard_money_is_exact`, `dashboard_scoped_to_salesperson`, `activity_merges_moves_and_edits_newest_first`, `activity_scoped_to_salesperson`).
- [x] 9. API / endpoint: `backend/src/dashboard/dashboard.controller.ts` (routes stats and activity; the user is passed to the service; NFR2.6).
- [x] 10. API tests: `backend/src/controllers.spec.ts` (the controller hands the user to the service).
- [x] 11. Frontend behavior: not part of this Unit (built by u4-web).
- [x] 12. Environment and build configuration: no change; the dashboard module runs in the existing api image (`backend/Dockerfile`, `docker-compose.yml`).
- [x] 13. Documentation and traceability: `code-summary.md` and `traceability.json` of this record folder; the dashboard endpoints already exist in `docs/openapi.yaml`.

## Assumptions

None: no data-model element is added beyond the approved design.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each backend or frontend layer first, then write and run that layer's tests before moving on to the next layer.",
  "scope": "classic",
  "test_strategy": "standard",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Ordering**: Implement each backend or frontend layer first, then write and run that layer's tests before moving on to the next layer.\n- **Methodology evidence**: the person chose test-after, layer by layer, in the interview (Q3); it matches the `org.md` default.\n- `make install` and `make test` pass on a fresh clone, and `make test` prints coverage output.\n- Tests are named after business-rule cases (for example \"rejects a duplicate phone after normalization\", \"requires a reason when moving to Lost\").\n- 80% line-coverage floor, enforced in `make test`; Jest for NestJS unit and e2e tests, Jest or Vitest plus Testing Library for Next.js.\n- At least one test per business rule in brief section 10, plus happy path and two error/edge cases per module."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:252367b12cd356e7c70b08bf8499a76dc24e41d88f5766c2068dbd56ac2569f0",
  "contract_sha256": "sha256:faac43d8247d577c9f62fb0fba4d1e0280c674235364d081a4e2b4b6a658f115"
}
```
