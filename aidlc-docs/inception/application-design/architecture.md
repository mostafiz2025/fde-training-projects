# Architecture: Acme Blooms Leads & Pipeline CRM

BMAD agent: Winston (System Architect)
Status: Draft for approval

## 1. Overview
A three-part system started by one `docker compose up`: a Next.js web app, a NestJS REST API, and a PostgreSQL database. The web app only talks to the API; the API alone talks to the database through Prisma.

![Architecture picture](architecture.png)

The same diagram as text (Mermaid), so it can be edited:

```mermaid
flowchart LR
  U[Owner / Salesperson<br/>browser] -->|HTTPS REST + JWT| W[Next.js web<br/>port 3000]
  W -->|REST + JWT| A[NestJS API<br/>port 3001]
  subgraph API[NestJS modules]
    AU[AuthModule]
    US[UsersModule]
    LE[LeadsModule]
    LH[LeadHistoryModule]
    DA[DashboardModule]
    PR[PrismaModule]
  end
  A --- API
  LE --> LH
  LE --> PR
  DA --> PR
  US --> PR
  AU --> US
  PR -->|Prisma Client| D[(PostgreSQL<br/>port 5432)]
```

## 2. Components
| Component | Responsibility |
|---|---|
| Next.js web (`frontend/`) | Login, Dashboard, Leads list with search, Create lead, Lead details with status change and history. Stores the JWT and sends it on each call |
| NestJS API (`backend/`) | Authentication, role checks, validation, business rules, transactions, consistent responses |
| AuthModule | Login, bcrypt check, JWT signing, JWT guard |
| UsersModule | User lookup and the owner-only user list |
| LeadsModule | Create, list and search, details, status change; phone normalization; pipeline rules; visibility rules |
| LeadHistoryModule | Writes and reads history rows |
| DashboardModule | Per-status count and total, from grouped database queries |
| PrismaModule | One shared Prisma client |
| PostgreSQL | Stores users, leads, history; unique index on `phone` |

## 3. Cross-cutting design
- **Roles:** a `@Roles()` decorator and guard on routes; lead visibility is applied in the service by filtering on `assignedToId` for salespeople.
- **Transaction:** a status change updates the lead and inserts the history row in one `prisma.$transaction`.
- **Phone normalization:** one pure function in the API, used before every validation, search and storage.
- **Money:** `Decimal` in Prisma, string in JSON; totals are summed in the database.
- **Waiting:** computed at read time from `statusChangedAt`, never stored, so it cannot go stale.
- **Response shape and errors:** a global interceptor and a global exception filter.
- **Configuration:** environment variables only; `.env.example` is committed.

## 4. Deployment (local)
`docker-compose.yml` runs three services: `db` (postgres with a `pg_isready` health check), `api` (waits for `db` healthy, exposes `/health`), `web` (waits for `api`). Migrations and seed data are run by documented `make` targets (`make migrate`, `make seed`).

## 5. Decisions

### ADR-1: Compute "Waiting" at read time
- **Context:** leads untouched for 7 days must show as Waiting.
- **Decision:** derive `isWaiting` from `statusChangedAt` (last status move, or creation) when a lead is returned. `updatedAt` is not used, because editing details changes it and would reset the clock.
- **Consequences:** always correct, no background job needed, one extra timestamp column set only by status changes.
- **Alternatives rejected:** a scheduled job that sets a flag (needs a scheduler, can lag, risks stale data); a stored `waitingSince` column (must be kept in sync).

### ADR-2: Enforce duplicate phone twice
- **Context:** the brief requires the same phone never to be saved twice, also at database level.
- **Decision:** normalize in the API, check before insert, and keep a unique index on `Lead.phone`; map the database unique-violation error to 409.
- **Consequences:** two requests racing for the same number cannot both succeed.
- **Alternatives rejected:** application check only (race condition); database constraint only (poor error message, no format handling).

### ADR-3: Status change and history in one transaction
- **Context:** every status change must create a history record, never one without the other.
- **Decision:** wrap both writes in `prisma.$transaction`.
- **Alternatives rejected:** a database trigger (hides the rule from the code and tests); two separate writes (can leave a change without history).
