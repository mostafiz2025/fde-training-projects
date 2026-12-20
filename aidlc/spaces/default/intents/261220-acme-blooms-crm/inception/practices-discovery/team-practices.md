# Team Practices (lead draft)

> Draft for the interview. Every line below is a PROPOSAL unless marked as stated by the person. Greenfield: suggested defaults come from `org.md`, not from established team facts.

## Way of Working

- **Integration branch**: main
- **Changes reach main**: by pull request
- Proposal (confirm): trunk-based flow. Short-lived `feature/<slug>` branches (the current branch is `feature/crm-leads-pipeline`) merge into `main`. Solo learner, single monorepo with `backend/` and `frontend/`.
- Proposal (confirm): by pull request is the suggested way for changes to reach `main` (matches the `org.md` default); a direct push is the alternative for a solo learner.
- Person-stated course constraint: small typed commits using the prefixes `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- Person-stated course constraint: no `Co-Authored-By` line in any commit message.
- Person-stated course constraint: no secrets in git; only `.env.example` is committed.

## Walking Skeleton

- Proposal (confirm): build a thin end-to-end slice first: `docker compose up` starts api + db + web, login works, and one lead can be created and listed through the UI, before the remaining features go in.
- Proposal (confirm): the verification command for the skeleton is `make test` plus a `docker compose up` health check.
- `org.md` default: skeleton applies only when the active scope declares `skeleton: on`; to be confirmed in the interview.

## Testing Posture

- **Methodology**: test-after
- **Ordering**: Implement each backend or frontend layer first, then write and run that layer's tests before moving on (proposal, taken from the `org.md` default; confirm or change).
- **Methodology evidence**: `org.md` default is test-after; the brief's business rules (phone normalization, pipeline transitions, Lost reason, closed leads immutable, 7-day Waiting, RBAC) are well-defined and could also suit tdd or bdd. Open for the interview.
- Person-stated course constraint: `make install` and `make test` must pass on a fresh clone, and `make test` must print coverage output.
- Person-stated course constraint: tests are named after business-rule cases (for example "rejects a duplicate phone after normalization", "requires a reason when moving to Lost").
- Proposal (confirm): 80% line-coverage floor (the `org.md` default for `mvp`/`feature` scopes); Jest for NestJS unit and e2e tests, Jest or Vitest plus Testing Library for Next.js.
- Proposal (confirm): at least one test per business rule in brief section 10, plus happy path and two error/edge cases per module (phase rule).

## Deployment

- Person-stated course constraint: `docker compose up` must start api + db + web, each with a health check.
- Person-stated course constraint: configuration comes from environment variables; only `.env.example` is committed.
- Proposal (confirm): local Docker Compose is the only environment; no cloud deployment or CI deploy step. The `org.md` default ("deploy on merge to staging") does not apply to a solo local project.
- Proposal (confirm): Prisma migrations run on api startup or through a documented `make` target; seed data loaded through a documented command.
- Proposal (confirm): provide an OpenAPI file for the REST API (brief section 9) and setup/start/stop documentation in the README.
- Proposal (confirm): a simple CI workflow (lint + test) is optional; ask whether the person wants one.

## Code Style

- Person-stated course constraint: ESLint and Prettier must report nothing; stylelint must report nothing for CSS.
- Proposal (confirm): TypeScript strict mode in both packages; a `make lint` target runs all linters.
- Proposal (confirm): idiomatic naming (camelCase for variables and functions, PascalCase for classes and components, kebab-case file names, NestJS module layout such as `leads/leads.controller.ts`).
- Proposal (confirm): money handled as Prisma `Decimal` (never floating point), phone normalized in one shared function.
