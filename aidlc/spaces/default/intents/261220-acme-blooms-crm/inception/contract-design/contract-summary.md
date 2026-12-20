# Contract Summary

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md`, `unit-of-work-dependency.md`, `components.md`, `requirements.md` (NFR4, NFR8). [scope]
- [Q1] two boundaries; [Q2] api units own both; [Q3] one response shape and the error codes.

## Contracts

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| C1 | u1-foundation, u2-leads, u3-dashboard | u4-web | Synchronous REST over HTTP, JSON, bearer token | The api units own the content; u5-platform ships the file `docs/openapi.yaml` |
| C2 | u1-foundation (User), u2-leads (Lead, LeadHistory, LeadChange); u3-dashboard only reads | The database | Shared schema (Prisma migrations) | u1-foundation owns User; u2-leads owns the other three entities |
| C3 | u1-foundation, u2-leads, u3-dashboard (api image) and u4-web (web image) | u5-platform (Docker Compose) | Health check `GET /health` (api) and `GET /login` (web), environment variables, seed users | u5-platform |

Calls inside the api (u2-leads to the user list of u1, u3-dashboard to the lead and history rows) run in one process and one database, so they carry no separate contract.

## C1 REST API (summary; the full file is `docs/openapi.yaml`)

```yaml
openapi: 3.0.3
info: { title: Acme Blooms CRM API, version: 1.0.0 }
paths:
  /auth/login: { post: { summary: Log in, responses: { '201': token valid 8 hours and user, '400': invalid input, '401': wrong email or password } } }
  /users: { get: { summary: Owner-only user list, responses: { '200': users without passwords, '403': not an owner } } }
  /leads:
    get: { summary: List own leads (owner all), newest first, optional search by name or phone }
    post: { summary: Create a lead, responses: { '201': lead, '400': invalid input, '409': duplicate phone } }
  /leads/{id}:
    get: { summary: One lead, responses: { '404': not found or not yours } }
    patch: { summary: Edit details only, never status, responses: { '400': status or invalid field, '403': salesperson reassigning, '409': closed lead or duplicate phone } }
  /leads/{id}/status: { patch: { summary: Move to the next status; Lost needs lostReason, responses: { '400': not allowed or reason missing, '409': closed lead } } }
  /leads/{id}/history: { get: { summary: Status history, oldest first } }
  /leads/{id}/edits: { get: { summary: Edit history, oldest first } }
  /dashboard/stats: { get: { summary: Count and exact total per status } }
  /dashboard/activity: { get: { summary: The 10 latest status moves and edits } }
```

Response shape for every endpoint: success `{ "success": true, "data": ... }`; failure `{ "success": false, "error": { "statusCode": 409, "message": "..." } }`. Meaning of codes: 400 invalid input; 401 no or expired token; 403 wrong role; 404 not found or not yours; 409 conflict (duplicate phone, closed lead). Money is a decimal string. Timeouts: the web waits for the server's answer and shows an error with Retry for reads; writes are not retried automatically.

## C2 Shared database schema

```yaml
shared-schema:
  owner: u1-foundation for User; u2-leads for Lead, LeadHistory and LeadChange
  entities:
    User: [id, name, email, passwordHash, role, createdAt]
    Lead: [id, customerName, phone (unique), source, note, expectedAmount (Decimal 12,2), status, lostReason, assignedToId, statusChangedAt, createdAt, updatedAt]
    LeadHistory: [id, leadId, oldStatus, newStatus, changedById, changedAt]
    LeadChange: [id, leadId, field, oldValue, newValue, changedById, changedAt]
  rules:
    - phone is unique in the database as well as in the code
    - a status change and its LeadHistory row are saved in one transaction
    - an edit and its LeadChange rows are saved in one transaction
```

## C3 Platform contract

```yaml
platform:
  health: ["GET /health on the api returns 200 when the database answers", "GET /login on the web returns 200"]
  environment: [DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN (8h), API_PORT, WEB_PORT, NEXT_PUBLIC_API_URL, SEED_ON_START, SEED_PASSWORD]
  seed: ["one owner and two salespeople with the seed password from the environment", "sample leads; running the seed twice creates them once"]
  secrets: only `.env.example` with fake values is committed
```

Also for C1: every protected endpoint can answer 401, and every endpoint that takes a lead id can answer 404; `error.message` is a string or a list of strings (validation errors). The web waits for the server's answer with no fixed time limit beyond the browser's own, and shows an error with Retry for reads.

## Contract ownership rules

- The api units own the content of `docs/openapi.yaml` and the Prisma schema; u5-platform ships the file; u4-web only consumes them.
- There is one version in this release. A new optional response field is an additive change and safe, because the web ignores unknown fields. A breaking change (renamed or removed field, new required input) changes the OpenAPI file and the web together.
- A migration is written for every schema change.

## Open questions

| Contract | Question | Blocks |
|---|---|---|
| none | none | none |

## Assumptions & Open Questions

- Open questions: None.
- The summary above lists the endpoints and codes; `docs/openapi.yaml` stays the complete specification. [assumption]
