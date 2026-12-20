# Evidence

## Sources inspected

- `acme-blooms-crm-project-brief.md`: stack (NestJS, Next.js, PostgreSQL/Prisma, Docker Compose), business rules (section 10), out-of-scope list (section 11), deliverables (section 12).
- `aidlc/spaces/default/memory/org.md`: used as suggested defaults (greenfield).
- `aidlc/spaces/default/memory/phases/inception.md`: phase guardrails.
- git state: branch `feature/crm-leads-pipeline`, main branch `main`; no application code, CI config, or deployment config exists yet.
- Person's stated course constraints: typed small commits, no Co-Authored-By, `make install`/`make test` pass on fresh clone with coverage, linters clean (ESLint/Prettier/stylelint), `docker compose up` with health checks, no secrets in git, OpenAPI file, migrations, seed data, tests named after business-rule cases.
- `practices-discovery-questions.md`: the completed interview.

## Inferred

- Solo learner, single monorepo (`backend/`, `frontend/`); no team conventions can be observed in a greenfield repo.

## Interview decisions

- Q1: changes reach main by pull request (A).
- Q2: build a thin end-to-end slice first, proven by `make test` plus `docker compose up` health checks (A).
- Q3: test-after, layer by layer (A).
- Q4: 80% line coverage (A).
- Q5: local Docker Compose only, no CI workflow (A).
- Q6: TypeScript strict, ESLint + Prettier (+ stylelint) through one `make lint`, money as Prisma Decimal, one shared phone-normalization function (A).

## Unresolved uncertainty

- None.
