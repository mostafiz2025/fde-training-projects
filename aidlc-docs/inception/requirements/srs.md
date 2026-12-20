# Software Requirements Specification (SRS): Acme Blooms Leads & Pipeline CRM

BMAD agent: Winston (System Architect)
Inputs: `brd.md`, `prd.md`, `acme-blooms-crm-project-brief.md`
Status: Draft for approval

## 1. Functional requirements
| ID | Requirement | Traces to |
|---|---|---|
| FR1 | `POST /auth/login` returns a JWT for valid email and password; invalid credentials are refused with 401 | F5, BR5 |
| FR2 | `POST /leads` creates a lead with customerName, phone, source, note, expectedAmount, assignedToId. Status starts as `NEW`. A salesperson's lead is always assigned to themselves; the owner may assign any salesperson | F1, BR1 |
| FR3 | The phone is normalized before validation and storage to `+8801XXXXXXXXX`. `01711-000000`, `01711000000`, `+8801711000000` become the same value. An invalid phone is refused with 400 | F2, BR2 |
| FR4 | A second lead with an already stored normalized phone is refused with 409. The database also holds a unique index on `phone` | F2, BR2 |
| FR5 | `PATCH /leads/:id/status` accepts `{ status, lostReason? }`. Allowed: `NEW`→`PROPOSAL_SENT`, `PROPOSAL_SENT`→`WON`, `PROPOSAL_SENT`→`LOST`. Anything else is refused with 400 | F3, BR3 |
| FR6 | Moving to `LOST` requires a non-empty `lostReason`; otherwise 400 | F3, BR3 |
| FR7 | A lead in `WON` or `LOST` is closed: any status change or edit (FR16) is refused with 409 | F3, BR3 |
| FR8 | Every accepted status change writes one `LeadHistory` row (lead, old status, new status, user, time) in the same database transaction as the status update | F8, BR8 |
| FR9 | `GET /leads/:id/history` returns the lead's history, oldest first | F8, BR8 |
| FR10 | `GET /leads?search=` finds leads by customer name (case-insensitive contains) or phone (digits-normalized contains); results are sorted by `createdAt` descending | F4, BR4 |
| FR11 | A salesperson only sees and acts on leads assigned to them; another salesperson's lead returns 404. The owner sees all leads | F5, BR5 |
| FR12 | Every lead response includes `createdAt`, `updatedAt`, `statusChangedAt` and a boolean `isWaiting`, true when the lead is not closed and `statusChangedAt` is 7 or more days before now | F6, BR6 |
| FR13 | `GET /dashboard/stats` returns, for each of the four statuses, `count` and `totalExpectedAmount` calculated from the database; a salesperson's numbers cover only their own leads | F7, BR7 |
| FR14 | `GET /users` lists users; owner only (403 for a salesperson) | F5, BR5 |
| FR15 | `GET /leads/:id` returns one lead the caller is allowed to see | F1, BR5 |
| FR16 | `PATCH /leads/:id` edits `customerName`, `phone`, `source`, `note`, `expectedAmount`; the owner may also send `assignedToId` (a salesperson). A salesperson sending `assignedToId` gets 403. `status` is not accepted (400). The phone is normalized and checked for duplicates again (400 invalid, 409 duplicate). A closed lead returns 409. Values that do not change write nothing | F9, BR10 |
| FR17 | Every successful edit writes one `LeadChange` row per changed field (lead, field, old value, new value, user, time) in the same database transaction as the update. `GET /leads/:id/edits` returns them oldest first to the owner or the lead's salesperson | F9, BR10 |

## 2. Business rules
1. A phone number is unique after normalization (FR3, FR4).
2. Every lead has exactly one assigned salesperson (FR2).
3. Lost needs a reason; Won and Lost are closed and are never reopened or modified (FR6, FR7).
4. A lead untouched for 7 days is Waiting (FR12). "Untouched" is measured from `statusChangedAt` (the last status change, or creation if the lead never moved). Editing details does not reset it.
5. Every status change creates exactly one history row (FR8).
6. Dashboard numbers come from actual database records (FR13).
8. Only open leads are edited; a salesperson edits own leads, the owner edits all and may reassign; status is never edited through the edit; every edit leaves one row per changed field (FR16, FR17).
7. Money is a decimal (`Decimal(12,2)` in the database, a string in JSON), never a floating-point number.

## 3. Non-functional requirements
| ID | Requirement |
|---|---|
| NFR1 | Passwords are hashed with bcrypt; no plain password is stored or returned |
| NFR2 | All access rules are enforced by the backend, never only by the web screen |
| NFR3 | Request bodies are validated (class-validator); unknown fields are rejected |
| NFR4 | One consistent response shape: `{ "success": true, "data": ... }` or `{ "success": false, "error": { "statusCode", "message" } }`, produced by a global interceptor and exception filter |
| NFR5 | Secrets come from environment variables; `.env.example` holds fake values; no real `.env` in git |
| NFR6 | `make install && make test` pass on a fresh clone and print a coverage report; linters report nothing |
| NFR7 | `docker compose up` starts database, API and web; the API waits for a healthy database; the API container applies migrations on start and loads demo data when `SEED_ON_START=true` (`make migrate` and `make seed` exist for local runs) |
| NFR8 | An OpenAPI file (`docs/openapi.yaml`) describes every endpoint |
| NFR9 | The web interface is responsive (usable from phone width) |

## 4. API summary
| Method | Path | Who | Purpose |
|---|---|---|---|
| POST | `/auth/login` | public | Login, returns JWT |
| GET | `/users` | owner | List users |
| POST | `/leads` | owner, salesperson | Create lead |
| GET | `/leads` | owner, salesperson | List and search leads |
| GET | `/leads/:id` | owner, salesperson (own) | Lead details |
| PATCH | `/leads/:id` | owner, salesperson (own) | Edit details (not status) |
| GET | `/leads/:id/edits` | owner, salesperson (own) | Edit history |
| PATCH | `/leads/:id/status` | owner, salesperson (own) | Change status |
| GET | `/leads/:id/history` | owner, salesperson (own) | Status history |
| GET | `/dashboard/stats` | owner, salesperson | Counts and totals per status |
| GET | `/dashboard/activity` | owner, salesperson | The 10 latest status moves and field edits, newest first (a salesperson sees own leads only) |
| GET | `/health` | public | Liveness for Docker health check |

## 5. Error rules
| Situation | Status |
|---|---|
| Invalid input, bad phone, missing Lost reason, disallowed status move | 400 |
| Missing or invalid token | 401 |
| Role not allowed (e.g. salesperson on `/users`, or sending `assignedToId` in an edit) | 403 |
| Lead not found, or not visible to this salesperson | 404 |
| Duplicate phone (create or edit), or change or edit on a closed lead | 409 |

## 6. Out of scope
Reminders, teams, quotations, email integration, file uploads.
