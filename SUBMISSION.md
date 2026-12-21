# Submission

## About you and the project

| | |
|---|---|
| Name | BS2193 Md.Mostafizur Rahman |
| Repo | https://github.com/mostafiz2025/fde-training-projects/tree/feature/crm-leads-pipeline (public, code branch) |
| Project | project-1 |
| Track | code |
| Stack | NestJS API in backend/, Next.js web in frontend/, Playwright browser tests in e2e/ |

## For the learner list

```yaml
  - name: BS2193 Md.Mostafizur Rahman
    repo: mostafiz2025/fde-training-projects
    ref: feature/crm-leads-pipeline
    project: project-1
    track: code
    parts:
      - { path: backend, stack: nestjs }
      - { path: frontend, stack: nextjs }
      - { path: e2e, stack: playwright }
```

# Project notes

## What was built

All eight requirements of the brief work end to end, plus lead editing (decided during requirements analysis: owner or the lead's salesperson edits open leads, every edit is kept): record a lead, block duplicate phones (any typed format), move leads New, Proposal sent, Won or Lost (Lost needs a reason, closed leads cannot move), search by name or phone, salesperson/owner access, the 7-day Waiting flag, per-step counts and totals, and a status history with who and when.

- API: NestJS, JWT login, global auth and role guards, one response shape, Prisma with PostgreSQL. Status change and its history row are saved in one transaction. Money is `Decimal(12,2)`, phone is unique in both the app and the database.
- Web: Next.js screens for login, dashboard, lead list with search, new lead, and lead detail with history.
- Run: `docker compose up --build` starts database, API and web, each with a health check. Migrations and demo data are applied by the API container.

## How to run and check

See `README.md`. In short: `cp .env.example .env`, `docker compose up --build`; or `make install && make test && make lint`.

## How it was checked

- On a fresh git clone: `make install`, `make test`, `make lint` and `make build` all exit 0.
- Backend: 14 suites, 211 tests (unit tests plus HTTP-level API tests in `backend/test/api/` that call every endpoint with a good and a bad request), 100% statement coverage (floor 80%). Tests are named after the business rules (phone formats, closed lead is immutable, lost needs a reason, 7-day boundary, salesperson cannot open another's lead, rejected requests are logged).
- Frontend: 26 tests on the helpers in `lib/` (98.2% statements); ESLint, Stylelint and Prettier report nothing; `next build` succeeds.
- Browser: 11 Playwright tests in `e2e/` run in a real Chrome against the Docker stack (login and roles, create lead, duplicate phone, bad phone, New to Proposal sent to Lost with a reason, closed lead has no actions, edit amount, pipeline columns, search by phone, 390 px phone layout).
- `npm audit` shows no high or critical vulnerability in backend, frontend or e2e (npm `overrides` lift `effect`, `deepmerge-ts` and `postcss` above the vulnerable versions; Prisma 6 and Next 15 are kept). Moderate findings in dev tools remain.
- `docs/openapi.yaml` lints with 0 errors in Redocly (recommended rules). Two advisory warnings remain: no licence is named, and `/health` has no 4xx response because it takes no input.
- On the local Docker Compose stack with 506 leads loaded (then removed): every api action answered with a 95th percentile of at most 146 ms (limit 1 s); cold start to healthy took 24 s; the seed ran twice with no duplicates; stored passwords are bcrypt cost 10; an expired token is refused; the stack refuses to start without POSTGRES_PASSWORD or JWT_SECRET.
- Build and Test target matrix: 58 targets, 58 Met (the small-screen layout and first-content targets were checked afterwards in Chrome), in `aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/build-and-test/`.

## Documents

- `aidlc-docs/inception/requirements/`: BRD, PRD, personas, SRS, epics, user stories.
- `aidlc-docs/inception/application-design/`: architecture with decisions, ERD.
- `docs/openapi.yaml`: API description.

## Honest notes and known gaps

- The planning documents were written in the role of each BMAD agent (Mary, John, Winston, Sofia) directly, not through BMAD's step-by-step facilitation.
- AI-DLC ran all 14 stages with the person's approval at the gates. The whole Inception phase (8 stages) and Build and Test ran as designed. In Construction, the five units (foundation, leads, dashboard, web, platform) each went through functional design (the four units that have one), NFR requirements, NFR design, infrastructure design and code generation, each with a review by a separate reviewer agent and a unit checkpoint that ran `make test`. Be aware that the code, tests, OpenAPI file and Docker setup were built earlier, from the brief and the BMAD documents, before those Construction stages ran. So the Construction passes checked the existing code against fresh designs; they did not generate it. The checks found real gaps, which were fixed: `/health` did not query the database; the login email was not trimmed and a fallback signing secret existed; a rejected token did not return to login; rejected requests were not logged; the Vitest alias path was wrong on Windows.
- Reviews were advisory; a few were NOT-READY first (u2 design and NFR documents did not match the code) and the documents were corrected to match the code.
- The web screens follow the supplied UI and UX design paper (Tailwind CSS, Lucide icons, green sidebar, KPI cards, Pipeline and Users pages, Recent Activity). Not built: the donut chart, the floral photo (a blush banner is used instead), shadcn/ui as a library (own CSS classes instead), and the "Assigned To" column and assignee filter, because the lead list returns only the assignee id. The pipeline columns show a count but no total, the details page has no Assigned field outside the edit form, and the lead detail and new lead pages only received the new colours, not a new layout. The screens were checked afterwards by clicking through them in Chrome (login, create, edit, move, Lost with reason, search, pipeline, owner and salesperson views, 390 px phone layout with the drawer, first content in under 100 ms on this computer); that check was a one-off script and is not kept in the repository.
- Changes made after the first build, to follow the course rules: bad input is now answered with 422 (it was 400) and an invalid status move with 409; the lead list is paged (`page`, `pageSize` up to 100, default 20) with `status` and `source` filters on the server, so the earlier "no paging" decision in the requirements no longer holds; the two input papers (brief and design) are no longer tracked in git.
- The web page components have no component-level tests; the browser tests in `e2e/` cover the screens instead. The browser tests add a few leads to the database on every run.
- Two simultaneous status moves of one lead can both pass (the update does not re-check the old status). A note cannot be cleared by an edit. The dashboard repeats the salesperson scope rule inline instead of using one helper.
- The database port 5432 is published on all interfaces, the placeholder secrets and demo password are for local use only, and no restart policy is set.
- The frontend test run failed a few times with a vitest `config` error and then passed with no change; the cause is not known (it did not occur on the fresh clone).
- There is no refresh token or logout on the server side; the JWT lives in the browser's local storage and expires after the configured time.
- Amounts are returned as decimal strings and may drop a trailing zero (for example `1200.5`).
