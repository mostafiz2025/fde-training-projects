# Architecture Decisions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `components.md` and answers Q1 to Q3. [Q1]

## ADR-001: Six building blocks with history as its own component

- **Context** — Status moves and edits must be kept for every lead and must never be lost or changed.
- **Decision** — LeadHistoryComponent owns LeadHistory and LeadChange. LeadsComponent writes them in its own transaction.
- **Consequences** — Rules for leads and the audit trail stay apart; a failed history insert rolls back the change. The two components share one database, so they are not independently deployable.
- **Alternatives Rejected** — Leads owning history rows (mixes rules and audit data); three coarse blocks Api, Web, Database (hides ownership).

## ADR-002: Synchronous calls inside one database transaction

- **Context** — A change and its history row must exist together or not at all (FR8, FR17).
- **Decision** — LeadsComponent calls LeadHistoryComponent synchronously and both inserts run in one `prisma.$transaction`.
- **Consequences** — Strong consistency and simple code; no event queue to run.
- **Alternatives Rejected** — Events after commit (a crash could lose the history row).

## ADR-003: Global authentication guard

- **Context** — Every route except login needs a valid token and some routes need a role.
- **Decision** — A global guard checks the token; a roles guard checks owner-only routes.
- **Consequences** — A new route is protected by default.
- **Alternatives Rejected** — Per-route guards (one forgotten route would be public).
