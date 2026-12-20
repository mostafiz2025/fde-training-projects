# Components: Acme Blooms CRM

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` (FR1 to FR17) and `stories.md` (US1.1 to US7.6). [scope]
- [Q1] six building blocks; [Q2] entity ownership; [Q3] interactions (all answered A).

```yaml
components:
  - name: AuthComponent
    summary: Login, token and role checks for every request
    behaviour: >
      Verifies email and password (hashed passwords), issues a token valid for 8 hours,
      and a global guard rejects calls without a valid token. A roles guard allows
      owner-only routes. Errors use one response shape.
    responsibilities:
      - login and token issue
      - authentication and role guards
    depends_on:
      - component: UsersComponent
        interaction: finds the user by email to check the password
        style: sync
    dependents:
      - component: WebApp
        interaction: calls login and sends the token with every request
    external_dependencies: []
    entities: []
  - name: UsersComponent
    summary: Owns the user records and the owner-only user list
    behaviour: >
      Lists users without password fields for the owner. A salesperson is refused (403).
      Users exist only through seed data.
    responsibilities:
      - user records
      - owner-only user list
    depends_on: []
    dependents:
      - component: AuthComponent
        interaction: looks up users for login
      - component: LeadsComponent
        interaction: checks the assignee of a lead
      - component: WebApp
        interaction: shows the user list and the assignee choice
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: stores users
    entities:
      - name: User
        identifier: id
        attributes: [id, name, email, passwordHash, role, createdAt]
  - name: LeadsComponent
    summary: Lead capture, editing, search, pipeline rules and the Waiting mark
    behaviour: >
      Normalizes every phone to +8801XXXXXXXXX in one shared function and refuses
      duplicates (409). Allows New to Proposal Sent, and Proposal Sent to Won or Lost; Lost needs a reason;
      Won and Lost are closed (409). A salesperson reaches only their own leads (404 otherwise);
      the owner reaches all. Edits change only details, never status; only the owner can reassign.
      Waiting is calculated from statusChangedAt after 7 days for open leads.
    responsibilities:
      - create, read, search and edit leads
      - phone normalization and uniqueness
      - pipeline transition rules and the Lost reason
      - Waiting calculation
    depends_on:
      - component: LeadHistoryComponent
        interaction: writes a history row or edit rows in the same transaction as the change, and reads them back after its own access check
        style: sync
      - component: UsersComponent
        interaction: checks that a new assignee exists and is a salesperson
        style: sync
    dependents:
      - component: WebApp
        interaction: lead screens call it
      - component: DashboardComponent
        interaction: reads leads for counts
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: stores leads, with a unique phone index
    entities:
      - name: Lead
        identifier: id
        attributes: [id, customerName, phone, source, note, expectedAmount, status, lostReason, assignedToId, statusChangedAt, createdAt, updatedAt]
        references:
          - entity: User
            owned_by: UsersComponent
            relationship: each Lead is assigned to one User
  - name: LeadHistoryComponent
    summary: Keeps the status history and the edit history of leads
    behaviour: >
      Provides the insert of one status row or of one row per changed field, run by
      LeadsComponent inside its transaction, so a change never exists without its row.
      Returns history oldest first. It does no access check of its own: the lead screens reach history only through LeadsComponent, which has already applied the own-leads rule, so there is no call from LeadHistoryComponent back to LeadsComponent.
    responsibilities:
      - status history rows
      - edit history rows
    depends_on: []
    dependents:
      - component: LeadsComponent
        interaction: records every status change and edit
      - component: DashboardComponent
        interaction: reads recent rows for the activity feed
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: stores history rows
    entities:
      - name: LeadHistory
        identifier: id
        attributes: [id, leadId, oldStatus, newStatus, changedById, changedAt]
        references:
          - entity: Lead
            owned_by: LeadsComponent
            relationship: each LeadHistory row belongs to one Lead
          - entity: User
            owned_by: UsersComponent
            relationship: each LeadHistory row names the User who made the change
      - name: LeadChange
        identifier: id
        attributes: [id, leadId, field, oldValue, newValue, changedById, changedAt]
        references:
          - entity: Lead
            owned_by: LeadsComponent
            relationship: each LeadChange row belongs to one Lead
          - entity: User
            owned_by: UsersComponent
            relationship: each LeadChange row names the User who made the change
  - name: DashboardComponent
    summary: Counts, exact totals and the recent activity feed
    behaviour: >
      Returns count and exact Decimal total per status, and the latest 10 status moves
      and edits; a salesperson sees only their own leads. It owns no entity and only reads.
    responsibilities:
      - stats per status
      - recent activity feed
    depends_on:
      - component: LeadsComponent
        interaction: reads lead counts and amounts
        style: sync
      - component: LeadHistoryComponent
        interaction: reads recent history and edit rows
        style: sync
    dependents:
      - component: WebApp
        interaction: dashboard screen calls it
    external_dependencies:
      - name: PostgreSQL
        kind: database
        purpose: grouped reads
    entities: []
  - name: WebApp
    summary: The Next.js screens
    behaviour: >
      Login, sidebar shell, Dashboard, Leads, Pipeline, Lead details with edit and status actions, New lead and Users.
      Shows loading, empty, error and session-expired states. Talks only to the API.
    responsibilities:
      - screens and navigation
      - session storage and API client
    depends_on:
      - component: AuthComponent
        interaction: login
        style: sync
      - component: LeadsComponent
        interaction: lead screens
        style: sync
      - component: UsersComponent
        interaction: user list
        style: sync
      - component: DashboardComponent
        interaction: dashboard
        style: sync
    dependents: []
    external_dependencies: []
    entities: []
```

## Component Diagram

```mermaid
graph TD
  WebApp -->|login| AuthComponent
  WebApp -->|lead screens| LeadsComponent
  WebApp -->|user list| UsersComponent
  WebApp -->|dashboard| DashboardComponent
  AuthComponent -->|find user| UsersComponent
  LeadsComponent -->|check assignee| UsersComponent
  LeadsComponent -->|history in one transaction| LeadHistoryComponent
  DashboardComponent -->|counts| LeadsComponent
  DashboardComponent -->|activity| LeadHistoryComponent
```

Text fallback: WebApp calls Auth, Leads, Users and Dashboard; Auth calls Users; Leads calls LeadHistory and Users; Dashboard calls Leads and LeadHistory.

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| AuthComponent | Login, token, guards | UsersComponent | WebApp | none |
| UsersComponent | User records and list | none | AuthComponent, LeadsComponent, WebApp | User |
| LeadsComponent | Lead rules and screens' data | LeadHistoryComponent, UsersComponent | WebApp, DashboardComponent | Lead |
| LeadHistoryComponent | Status and edit history | none | LeadsComponent, DashboardComponent | LeadHistory, LeadChange |

System-wide rules (one response shape, error shape, setup, tests, OpenAPI) belong to no single component; they are traced as N/A in `traceability.json`.
| DashboardComponent | Stats and activity | LeadsComponent, LeadHistoryComponent | WebApp | none |
| WebApp | Screens | Auth, Leads, Users, Dashboard | none | none |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| User | UsersComponent | id | id, name, email, passwordHash, role, createdAt | none |
| Lead | LeadsComponent | id | id, customerName, phone, source, note, expectedAmount, status, lostReason, assignedToId, statusChangedAt, createdAt, updatedAt | User |
| LeadHistory | LeadHistoryComponent | id | id, leadId, oldStatus, newStatus, changedById, changedAt | Lead |
| LeadChange | LeadHistoryComponent | id | id, leadId, field, oldValue, newValue, changedById, changedAt | Lead |

## External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| UsersComponent | PostgreSQL | database | users |
| LeadsComponent | PostgreSQL | database | leads, unique phone |
| LeadHistoryComponent | PostgreSQL | database | history rows |
| DashboardComponent | PostgreSQL | database | grouped reads |

## Rationale

| Component | Why it is separate |
|---|---|
| AuthComponent | Own concern (security) and change rate |
| UsersComponent | Own data and an owner-only lifecycle |
| LeadsComponent | Holds all lead business rules |
| LeadHistoryComponent | Own data that is only appended, never edited |
| DashboardComponent | Read-only; changes with reporting needs |
| WebApp | Runs in the browser, separate from the API |

Alternatives Rejected: three blocks (Api, Web, Database) were too coarse to show ownership; one block owning all entities mixes rules with history (see ADR-001).

## Assumptions & Open Questions

- Open questions: None.
- The phone normalizer is a function inside LeadsComponent, not a component. [assumption]
