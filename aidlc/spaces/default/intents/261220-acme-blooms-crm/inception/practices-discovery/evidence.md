# Evidence

## Sources inspected (lead draft turn)

- `acme-blooms-crm-project-brief.md`: stack (NestJS, Next.js, PostgreSQL/Prisma, Docker Compose), business rules (section 10), out-of-scope list (section 11), deliverables (section 12).
- `aidlc/spaces/default/memory/org.md`: five matching sections used as suggested defaults (greenfield).
- `aidlc/spaces/default/memory/phases/inception.md`: phase guardrails.
- git state: branch `feature/crm-leads-pipeline`, main branch `main`, HEAD `0b26366`; no application code, CI config, or deployment config exists yet.
- Person's stated course constraints (from the coordinator brief): typed small commits, no Co-Authored-By, `make install`/`make test` pass on fresh clone with coverage, linters clean (ESLint/Prettier/stylelint), `docker compose up` with health checks, no secrets in git, OpenAPI file, migrations, seed data, tests named after business-rule cases.

## Inferred

- Solo learner, single monorepo (`backend/`, `frontend/`); no team conventions can be observed in a greenfield repo.

## Interview decisions

- None yet (draft turn).

## Unresolved uncertainty

- Methodology and ordering (test-after vs tdd/bdd), skeleton yes/no, PR vs direct push, coverage floor, CI presence, migration/seed execution, Docker health-check specifics, OpenAPI authoring method.
