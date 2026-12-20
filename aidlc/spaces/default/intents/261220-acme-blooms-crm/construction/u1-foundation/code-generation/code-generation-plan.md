# Code Generation Plan: u1-foundation

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- Unit u1-foundation (`unit-of-work.md`), its functional design (BR1.1 to BR1.6), NFR requirements and design (NFR1.1 to NFR7.5), infrastructure design, and the Testing Contract (test-after, layer by layer, 80% line coverage). [scope]

## Important note

The code of this Unit already exists in the repository: it was written earlier from the project brief and the BMAD documents, before this AI-DLC pass. This plan therefore does not write new files. Each step names the existing file, checks it against the approved design, fixes any gap it finds, and ticks the box. Application code stays at the workspace root, never in the record folder.

## Steps

- [x] 1. Project structure and production configuration skeleton: `backend/package.json`, `backend/tsconfig.json`, `backend/src/main.ts`, `backend/src/app.module.ts` (NFR6.1, NFR7.5).
- [x] 2. Test runner and its unit-scoped command: Jest in `backend/package.json`; command `cd backend && npx jest --coverage src/auth src/users src/common`, with the 80% line-coverage floor left unchanged (NFR6.1).
- [x] 3. Data model: the `User` model in `backend/prisma/schema.prisma` with its migration under `backend/prisma/migrations/` (entity User: id, name, email unique, passwordHash, role OWNER or SALESPERSON, createdAt; BR1.1, BR1.4) and the seed users in `backend/prisma/seed.ts` (NFR5.1).
- [x] 4. Data model tests: the seed and the schema are exercised through the users and auth service specs.
- [x] 5. Repository / data access: user lookup by email and the user list in `backend/src/users/users.service.ts` (BR1.1, BR1.4).
- [x] 6. Repository tests: `backend/src/users/users.service.spec.ts` (BR1.4: the list carries no password data; AC1.2.1).
- [x] 7. Business logic: login, bcrypt compare, the same 401 for a wrong email and a wrong password, the 8-hour token in `backend/src/auth/auth.service.ts` (BR1.1, BR1.2, BR1.3; AC1.1.1, AC1.1.2).
- [x] 8. Business logic tests: `backend/src/auth/auth.service.spec.ts` (`login_valid`, `login_wrong_password`).
- [x] 9. API / endpoint: `backend/src/auth/auth.controller.ts`, `login.dto.ts`, `backend/src/users/users.controller.ts`, the global `jwt-auth.guard.ts` and `roles.guard.ts`, the validation pipe that refuses unknown fields, `all-exceptions.filter.ts` and `response.interceptor.ts` for the one answer shape, and `backend/src/health.controller.ts` (BR1.3 to BR1.6, NFR4.1, NFR7.4; AC1.2.2, AC7.5.1).
- [x] 10. API tests: `backend/src/common/guards.spec.ts` (`users_salesperson_forbidden`), `backend/src/controllers.spec.ts`, `backend/src/users/users.service.spec.ts`.
- [x] 11. Frontend behavior: not part of this Unit (built by u4-web).
- [x] 12. Environment and build configuration: `backend/Dockerfile` (waits for the database, migrates, optionally seeds), the api service in `docker-compose.yml`, `.env.example` with fake values (NFR5.1, NFR7.1).
- [x] 13. Documentation and traceability: `code-summary.md` and `traceability.json` of this record folder; the OpenAPI entries for login, users and health already exist in `docs/openapi.yaml`.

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
