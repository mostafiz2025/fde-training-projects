# Code Generation Plan: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- Unit u2-leads (`unit-of-work.md`), its functional design (BR2.1 to BR2.12), NFR requirements and design (NFR-U2.1 to NFR-U2.5, NFR2.2, NFR2.4, NFR2.5, NFR3.2, NFR4.7, NFR5.2, NFR6.2, NFR10.1), infrastructure design, and the Testing Contract (test-after, layer by layer, 80% line coverage). [scope]

## Important note

The code of this Unit already exists in the repository: it was written earlier from the project brief and the BMAD documents, before this AI-DLC pass. This plan therefore does not write new files. Each step names the existing file, checks it against the approved design, fixes any gap it finds, and ticks the box. Application code stays at the workspace root, never in the record folder. The design was already corrected to match the built code in three places (filters in the browser, history oldest first, the field name isWaiting).

## Steps

- [x] 1. Project structure and production configuration skeleton: `backend/src/leads/leads.module.ts`, `backend/src/lead-history/lead-history.module.ts`, registered in `backend/src/app.module.ts` (NFR6.2).
- [x] 2. Test runner and its unit-scoped command: Jest in `backend/package.json`; command `cd backend && npx jest --coverage src/leads src/lead-history src/common/phone.spec.ts`, with the 80% line-coverage floor left unchanged (NFR6.2).
- [x] 3. Data model: the `Lead`, `LeadHistory` and `LeadChange` models in `backend/prisma/schema.prisma` with migrations `20261220000000_init` and `20261220010000_lead_edits` (entities Lead, LeadHistory, LeadChange; unique phone index and three other indexes; money Decimal(12,2); BR2.3, NFR-U2.2, NFR2.5, NFR10.1).
- [x] 4. Data model tests: the schema is exercised through the leads and history service specs (the unique phone index through the 409 mapping case).
- [x] 5. Repository / data access: `backend/src/lead-history/lead-history.service.ts` and `lead-changes.ts` (one history row per status move, one change row per edited field, read oldest first; BR2.5, BR2.10).
- [x] 6. Repository tests: `backend/src/lead-history/lead-history.service.spec.ts` (history order and change rows).
- [x] 7. Business logic: `backend/src/leads/lead-rules.ts` (allowed moves, closed check, Waiting after 7 days), `backend/src/common/phone.ts` (one phone normalizer) and `backend/src/leads/leads.service.ts` (create, list and search, edit, status move in one transaction, the single lookup that answers 404; BR2.1 to BR2.12, NFR2.2, NFR-U2.4).
- [x] 8. Business logic tests: `backend/src/leads/lead-rules.spec.ts`, `backend/src/common/phone.spec.ts`, `backend/src/leads/leads.service.spec.ts` (cases named after the rules: duplicate phone refused, Lost needs a reason, closed lead frozen, 7-day Waiting boundary, salesperson cannot open another's lead).
- [x] 9. API / endpoint: `backend/src/leads/leads.controller.ts`, `dto/create-lead.dto.ts`, `dto/update-lead.dto.ts`, `dto/update-status.dto.ts` (routes for create, list with search, read, edit, status, history and edits; unknown fields refused; NFR3.2, NFR2.4).
- [x] 10. API tests: `backend/src/leads/dto/update-lead.dto.spec.ts` (status not editable, source must be known) and `backend/src/controllers.spec.ts` (the controller hands the user to the service).
- [x] 11. Frontend behavior: not part of this Unit (built by u4-web).
- [x] 12. Environment and build configuration: no change; the lead modules run in the existing api image (`backend/Dockerfile`, `docker-compose.yml`), which applies migrations before it listens.
- [x] 13. Documentation and traceability: `code-summary.md` and `traceability.json` of this record folder; the lead endpoints already exist in `docs/openapi.yaml`.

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
