# AI-DLC State: Acme Blooms Leads and Pipeline CRM

BMAD agent: Winston (System Architect) for design documents; Sofia (Product Owner) for stories.

Last updated: 2026-12-21

## Project

- Scope: classic, greenfield.
- Stack: NestJS, Next.js, PostgreSQL with Prisma, Docker Compose.
- Input: `acme-blooms-crm-project-brief.md`.
- AI-DLC version 2.12.0. Its own machine record lives in `aidlc/spaces/default/intents/261220-acme-blooms-crm/` (state, audit shard, practices-discovery drafts).

## Stage progress

| Stage | Status | Evidence |
| --- | --- | --- |
| Workspace scaffold, detection, state init | Done | `aidlc/` record |
| Practices discovery | Done (affirmed) | `aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/practices-discovery/` |
| Requirements (BRD, PRD, personas, SRS) | Done, written as BMAD agents | `inception/requirements/` |
| User stories (epics, stories, QA checkpoints) | Done | `inception/requirements/` |
| Domain design, architecture, ERD | Done | `inception/application-design/` |
| Delivery planning | Done | `construction/execution-plan.md` |
| Construction: functional design, NFR requirements, NFR design, infrastructure design, code generation for u1 to u5 | Done, each reviewed, unit checkpoints approved | `aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/` |
| Build and test | Done, waiting for approval | `aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/build-and-test/` |
| CI pipeline, deployment, operation stages | Skipped for this project | Docker Compose is the run target |

## Honest note

AI-DLC ran all 14 stages with an approval at each gate. The code, tests, OpenAPI file and Docker setup were built earlier from the brief and the BMAD documents, before the Construction stages ran; those stages (per unit: functional design, NFR requirements, NFR design, infrastructure design, code generation) checked the existing code against new designs and fixed the gaps they found, they did not generate it. Build and Test ran on a fresh clone and on the local Compose stack. The last two targets (small-screen layout, first content) were checked afterwards in Chrome. Details are in `SUBMISSION.md` and `audit.md`.
