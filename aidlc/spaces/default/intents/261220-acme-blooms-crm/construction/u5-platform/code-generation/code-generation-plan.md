# Code Generation Plan: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- Unit u5-platform (`unit-of-work.md`), its NFR requirements and design (NFR-U5.1 to NFR-U5.4, NFR5.5, NFR6.5, NFR7.1, NFR8.1), infrastructure design, and the Testing Contract (test-after, layer by layer, 80% line coverage). [scope]

## Important note

The Compose file, Dockerfiles, Makefile, seed, `.env.example` and OpenAPI file of this Unit already exist in the repository: they were written earlier, before this AI-DLC pass. This plan checks each against the approved design and fixes the gaps the design reviews found. The work that is new is documentation: the README gains the stop and log commands, the local-use warning, the build-time API address and the DATABASE_URL precondition; `SUBMISSION.md` and the notes under `aidlc-docs` are rewritten to say what AI-DLC really ran. Application code stays at the workspace root, never in the record folder.

## Steps

- [x] 1. Project structure and production configuration skeleton: `docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`, both `.dockerignore` files, `Makefile` (NFR7.1, NFR6.5).
- [x] 2. Test runner and its unit-scoped command: this Unit has no runner of its own; it is checked with `docker compose config`, `make lint` and `make test` (NFR6.5).
- [x] 3. Data model: not applicable; the migrations belong to u1 and u2 and this Unit only applies them at start (NFR7.1).
- [x] 4. Data model tests: not applicable.
- [x] 5. Repository / data access: `backend/prisma/seed.ts`, which upserts users by email and leads by phone (NFR-U5.2).
- [x] 6. Repository tests: no automated test runs the seed twice (known limit); the upserts are checked by reading.
- [x] 7. Business logic: not applicable; the configuration is `.env.example` and the variables of `docker-compose.yml` (NFR5.5).
- [x] 8. Business logic tests: `docker compose config` must refuse to start without POSTGRES_PASSWORD or JWT_SECRET.
- [x] 9. API / endpoint description: `docs/openapi.yaml` lists every endpoint of the SRS table, including `/health`, `/dashboard/stats` and `/dashboard/activity` (NFR8.1).
- [x] 10. API tests: the paths of the OpenAPI file are compared with the SRS endpoint table by script in this pass; no automated check is added (known limit).
- [x] 11. Frontend behavior: not part of this Unit (built by u4-web).
- [x] 12. Environment and build configuration: no change to the Compose file; `.env.example` is checked for fake values only (NFR5.5).
- [x] 13. Documentation and traceability: README (stop, logs, local-use warning, NEXT_PUBLIC_API_URL build-time note, DATABASE_URL for make migrate and make seed, health check commands), `SUBMISSION.md` and `aidlc-docs` notes updated to the true AI-DLC state; `code-summary.md`, `source-manifest.json` and `traceability.json` of this record folder (NFR8.1, NFR-U5.4).

## Assumptions

None: no element is added beyond the approved design.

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
