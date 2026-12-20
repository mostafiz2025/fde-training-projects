# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- **Integration branch**: main
- **Changes reach main**: by pull request
- Trunk-based flow: short-lived `feature/<slug>` branches (for example `feature/crm-leads-pipeline`) merge into `main` through a pull request. Solo learner, single monorepo with `backend/` and `frontend/`.
- Commits are small and typed with the prefixes `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- No `Co-Authored-By` line appears in any commit message.
- No secrets in git; only `.env.example` is committed.

## Walking Skeleton

- Build a thin end-to-end slice first: `docker compose up` starts api + db + web, login works, and one lead can be created and listed through the UI, before the remaining features go in.
- The skeleton is verified with `make test` plus `docker compose up` health checks.

## Testing Posture

- **Methodology**: test-after
- **Ordering**: Implement each backend or frontend layer first, then write and run that layer's tests before moving on to the next layer.
- **Methodology evidence**: the person chose test-after, layer by layer, in the interview (Q3); it matches the `org.md` default.
- `make install` and `make test` pass on a fresh clone, and `make test` prints coverage output.
- Tests are named after business-rule cases (for example "rejects a duplicate phone after normalization", "requires a reason when moving to Lost").
- 80% line-coverage floor, enforced in `make test`; Jest for NestJS unit and e2e tests, Jest or Vitest plus Testing Library for Next.js.
- At least one test per business rule in brief section 10, plus happy path and two error/edge cases per module.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- Local Docker Compose is the only environment. There is no CI workflow and no cloud deployment or deploy step; the `org.md` default "deploy on merge to staging" does not apply.
- `docker compose up` starts api + db + web, each with a health check.
- Configuration comes from environment variables; only `.env.example` is committed.
- Prisma migrations run through a documented command or on api startup; seed data loads through a documented command.
- An OpenAPI file documents the REST API (brief section 9); the README documents setup, start and stop.

## Code Style

- TypeScript strict mode in both packages.
- ESLint and Prettier report nothing; stylelint reports nothing for CSS; all run through one `make lint` target.
- Idiomatic naming: camelCase for variables and functions, PascalCase for classes and components, kebab-case file names, NestJS module layout such as `leads/leads.controller.ts`.
- Money is handled as Prisma `Decimal`, never floating point.
- Phone numbers are normalized in one shared function.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
