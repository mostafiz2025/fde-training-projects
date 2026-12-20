# AI-DLC State: Acme Blooms Leads and Pipeline CRM

BMAD agent: Winston (System Architect) for design documents; Sofia (Product Owner) for stories.

Last updated: 2026-12-20

## Project

- Scope: classic, greenfield.
- Stack: NestJS, Next.js, PostgreSQL with Prisma, Docker Compose.
- Input: `acme-blooms-crm-project-brief.md`.
- AI-DLC version 2.12.0. Its own machine record lives in `aidlc/spaces/default/intents/261220-acme-blooms-crm/` (state, audit shard, practices-discovery drafts).

## Stage progress

| Stage | Status | Evidence |
| --- | --- | --- |
| Workspace scaffold, detection, state init | Done | `aidlc/` record |
| Practices discovery | Started, paused (questions not answered) | `aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/practices-discovery/` |
| Requirements (BRD, PRD, personas, SRS) | Done, written as BMAD agents | `inception/requirements/` |
| User stories (epics, stories, QA checkpoints) | Done | `inception/requirements/` |
| Domain design, architecture, ERD | Done | `inception/application-design/` |
| Delivery planning | Done | `construction/execution-plan.md` |
| Code generation | Done | `backend/`, `frontend/` |
| Build and test | Done | `construction/build-and-test-summary.md` |
| CI pipeline, deployment, operation stages | Skipped for this project | Docker Compose is the run target |

## Honest note

The 3-hour limit meant the AI-DLC approval gates after practices discovery were not run one by one. The documents and code above were produced in the same order AI-DLC plans (requirements, stories, design, plan, code, test) and are recorded in `audit.md`.
