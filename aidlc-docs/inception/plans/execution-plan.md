# Execution Plan

Status: Approved

## Detailed Analysis Summary

### Change Impact Assessment
- **User-facing changes**: Yes, a new web application for three roles
- **Structural changes**: Yes, a new system: web application, REST API and database
- **Data model changes**: Yes, a new schema
- **API changes**: Yes, the 13 endpoints in `srs.md`
- **NFR impact**: Yes, security, Bangla text, time zone and testing rules from the assignment

### Risk Assessment
- **Risk Level**: Medium
- **Rollback Complexity**: Easy, nothing is in production
- **Testing Complexity**: Moderate

| Risk | How it is handled |
|---|---|
| Bangla letters print with broken joined characters | The letter is rendered by a real browser engine with an embedded Bangla font, and tested early |
| Two requests or approvals at the same moment break a balance or overlap | The database enforces both rules, inside transactions |
| The date differs between UTC and Dhaka around midnight | One function decides "today" in Dhaka time, with a test for that hour |

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"]) --> WD
    subgraph INCEPTION["INCEPTION PHASE"]
        WD["Workspace Detection - COMPLETED"] --> RA["Requirements Analysis - COMPLETED"]
        RA --> US["User Stories - COMPLETED"]
        US --> WP["Workflow Planning - COMPLETED"]
        WP --> AD["Application Design - COMPLETED"]
        AD --> UG["Units Generation - SKIP"]
    end
    subgraph CONSTRUCTION["CONSTRUCTION PHASE"]
        UG --> CG["Code Generation - EXECUTE"]
        CG --> BT["Build and Test - EXECUTE"]
    end
    BT --> Done(["Complete"])

    style WD fill:#4CAF50,stroke:#1B5E20,color:#fff
    style RA fill:#4CAF50,stroke:#1B5E20,color:#fff
    style US fill:#4CAF50,stroke:#1B5E20,color:#fff
    style WP fill:#4CAF50,stroke:#1B5E20,color:#fff
    style AD fill:#4CAF50,stroke:#1B5E20,color:#fff
    style UG fill:#BDBDBD,stroke:#424242,color:#000
    style CG fill:#4CAF50,stroke:#1B5E20,color:#fff
    style BT fill:#4CAF50,stroke:#1B5E20,color:#fff
```

Text version: Workspace Detection, Requirements Analysis and User Stories are complete. Workflow Planning and Application Design are complete. Units Generation is skipped. Code Generation and Build and Test follow.

## Phases to Execute

### INCEPTION PHASE
- [x] Workspace Detection
- [x] Reverse Engineering - SKIPPED, new project
- [x] Requirements Analysis
- [x] User Stories
- [x] Workflow Planning - this document
- [x] Application Design - EXECUTE
  - **Rationale**: New components, API and database; the assignment requires an architecture diagram and an ERD
- [ ] Units Generation - SKIP
  - **Rationale**: One small system built by one person; the epics already give the order of work

### CONSTRUCTION PHASE
- [ ] Functional Design - SKIP
  - **Rationale**: `srs.md` already defines the business rules, status changes, validation and data
- [ ] NFR Requirements - SKIP
  - **Rationale**: `requirements.md` already lists them and the stack is chosen
- [ ] NFR Design - SKIP
  - **Rationale**: Covered in the application design
- [ ] Infrastructure Design - SKIP
  - **Rationale**: Only Docker Compose on one machine, covered in the application design
- [ ] Code Generation - EXECUTE
  - **Rationale**: Always runs; starts with a code plan for approval
- [ ] Build and Test - EXECUTE
  - **Rationale**: Always runs

### OPERATIONS PHASE
- [ ] Operations - PLACEHOLDER

## Order of Construction

| Step | Work | Epic |
|---|---|---|
| 1 | Project setup, linters, database schema, Prisma and hand-written SQL migrations, idempotent seed, Docker Compose, `Makefile`, `.env.example`, `.dockerignore`, test database | All |
| 2 | Business rules as plain functions, with unit tests | E-02, E-03, E-04 |
| 3 | Sign-in, session, Origin check, authorization order, logging, error filter | E-01 |
| 4 | Balances and leave requests API | E-02, E-03 |
| 5 | Approval API with conditional status updates and transactions | E-04 |
| 6 | Approval letter with Chromium and local fonts | E-05 |
| 7 | Lists, search and OpenAPI file | E-06 |
| 8 | Web pages | All |
| 9 | Browser tests, README, SUBMISSION.md | All |

Tests are written with each step, and each step is committed separately.

## Success Criteria
- **Primary Goal**: The four incidents can no longer happen
- **Key Deliverables**:

| Deliverable | Note |
|---|---|
| API, web application, database migrations and seed data | NestJS, Next.js, Prisma, PostgreSQL |
| `docker-compose.yml`, `docker-compose.test.yml`, a Dockerfile per application | One command start and test |
| `.dockerignore` beside each Dockerfile | Covers `.git` and `.env` |
| `.env.example` | Every setting, no secret values |
| `Makefile` | `install` and `test` targets |
| Unit, API, web and browser tests | Named after the QA checkpoints |
| Coverage report for each part | `api/coverage/`, `web/coverage/` |
| `docs/api/openapi.yaml` | Matches every endpoint |
| Lock files | Committed |
| `README.md`, `SUBMISSION.md` | As the assignment lists |

- **Quality Gates**: All QA checkpoints pass, linters report nothing, complexity and duplication are within the limits, the package scan shows no high or critical hole, `docker compose up` starts the system, no secret is committed
