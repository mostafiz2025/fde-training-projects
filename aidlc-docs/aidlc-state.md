# AI-DLC State Tracking

## Project Information
- **Project**: Leave Management for Acme Textiles (project-1)
- **Project Type**: Greenfield
- **Start Date**: 2026-12-11T09:10:43Z
- **Current Stage**: CONSTRUCTION - Build and Test done; push waiting for permission
- **AI-DLC Rules Version**: 1.0.1

## Workspace State
- **Existing Code**: No
- **Reverse Engineering Needed**: No
- **Workspace Root**: Repository root

## Technology Stack (chosen by the learner)
- Back end: NestJS with Prisma ORM, in `api/`
- Web: Next.js, in `web/`
- Database: PostgreSQL
- Run: Docker Compose

## Code Location Rules
- **Application Code**: Workspace root (NEVER in aidlc-docs/)
- **Documentation**: aidlc-docs/ only
- **Structure patterns**: See code-generation.md Critical Rules

## Stage Progress
### INCEPTION PHASE
- [x] Workspace Detection
- [x] Requirements Analysis
  - [x] requirements.md (approved 2026-12-11T10:29:42Z)
  - [x] BRD (approved 2026-12-11T10:44:28Z)
  - [x] PRD (approved 2026-12-11T10:50:24Z)
  - [x] SRS (approved 2026-12-11T11:07:56Z)
- [x] User Stories
  - [x] Personas (approved 2026-12-11T11:20:11Z)
  - [x] Epics (approved 2026-12-11T11:20:11Z)
  - [x] Story plan (approved 2026-12-11T11:10:54Z)
  - [x] User stories (approved 2026-12-11T11:20:11Z)
  - [x] QA checkpoints (approved 2026-12-11T11:23:12Z)
- [x] Workflow Planning (approved 2026-12-12T06:22:01Z)
- [x] Application Design - EXECUTE (approved 2026-12-12T06:22:01Z)
- [x] Units Generation - SKIP (approved)

### CONSTRUCTION PHASE
- [x] Functional Design - SKIP (approved)
- [x] NFR Requirements - SKIP (approved)
- [x] NFR Design - SKIP (approved)
- [x] Infrastructure Design - SKIP (approved)
- [x] Code Generation - EXECUTE
  - [x] Part 1: code plan (approved)
  - [x] Part 2: generation
- [x] Build and Test - EXECUTE

## Extension Configuration
| Extension | Enabled | Decided At |
|---|---|---|
| Security Baseline | No | Requirements Analysis |
| Resiliency Baseline | No | Requirements Analysis |
| Property-Based Testing | No | Requirements Analysis |

## Requirement Corrections
| Correction | Source | Status |
|---|---|---|
| Only an employee can cancel their own pending request; line managers and the HR officer cannot (requirements.md section 3 and FR-11) | Project 1 brief item 05, clarification C1, learner's instruction | Approved with requirements.md |

## Scope Changes
| Change | Requirements | Source | Status |
|---|---|---|---|
| Change 1: side menu, profile, notifications and changing the password | FR-19 to FR-21 | Learner's request (audit.md, Change 1) | Approved and built |
| Change 2: work details, phone number, photo and leave summary on the profile | FR-22 and FR-23 | Learner's request (audit.md, Change 2) | Approved and built |
