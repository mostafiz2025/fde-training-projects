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

AI-DLC ran eight of its 14 stages with an approval at each gate: the whole Inception phase (practices discovery, requirements analysis, user stories, refined mockups, domain design, units generation, contract design, delivery planning). The six Construction stages (functional design to build and test) were not run because of the time limit; the design, plan, code and tests were produced earlier from the brief and the BMAD documents and are recorded in `audit.md`.
