# Requirements: Acme Blooms Leads & Pipeline CRM

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM (NestJS, Next.js, PostgreSQL with Prisma, Docker), planning documents first. [desc]
- Workflow-selected scope: classic, greenfield. [scope]
- `acme-blooms-crm-project-brief.md`: eight business capabilities, business rules, out-of-scope list. [desc]
- `aidlc-docs/inception/requirements/srs.md`: the numbered requirements below keep its FR and NFR ids so every later document traces to the same ids.
- team-practices (`aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/practices-discovery/team-practices.md`): test-after with an 80% line-coverage floor, local Docker Compose only, one `make lint`, money as a decimal.
- Answers in `requirements-analysis-questions.md`: [Q1] lead editing is in scope (own leads for a salesperson, all leads and reassignment for the owner); [Q2] one list, no paging; [Q3] users come from seed data, a login lasts 8 hours; [Q4] Waiting counts from the last status move or creation.

## Intent analysis

Acme Blooms is a flower shop. Customers ask about wedding and event flowers by phone, Facebook or the website. The shop wants every enquiry (a lead) saved once, owned by one salesperson, moved through a short pipeline, and summarised for the owner in numbers. The goal is trust in the records: no duplicate customers, no lost history, no one seeing leads that are not theirs, and no money errors.

## Functional requirements

| ID | Requirement | Pass or fail check |
|---|---|---|
| FR1 | The system shall log a user in with email and password and return a token (valid 8 hours) and the role [Q3]. | Right password gives a token; wrong password gives 401 |
| FR2 | The system shall create a lead with name, phone, source (Phone, Facebook, Website), note, expected amount and one assigned salesperson, status New. A salesperson's lead is theirs; the owner chooses a salesperson. | Created lead has status New and the right owner |
| FR3 | The system shall normalize a phone to `+8801XXXXXXXXX` before checking or storing it. `01711-000000`, `01711000000` and `+8801711000000` are the same number. An invalid phone is refused. | The three forms store one value; `abc123` gives 400 |
| FR4 | The system shall refuse a second lead with a stored phone, in the application and with a unique database index. | Second create gives 409 |
| FR5 | The system shall allow only New to Proposal Sent, Proposal Sent to Won, and Proposal Sent to Lost. | Any other move gives 400 |
| FR6 | The system shall require a reason to mark a lead Lost. | Lost without reason gives 400 |
| FR7 | The system shall treat Won and Lost leads as closed: no status change and no edit. | Change or edit gives 409 |
| FR8 | The system shall write one history row (lead, old status, new status, user, time) for each status change, in the same transaction as the change. | One row per accepted change; none after a refused or failed change |
| FR9 | The system shall return a lead's status history, oldest first. | Rows in time order |
| FR10 | The system shall find leads by part of the name or the phone, newest first, as one list without paging [Q2]. | Search "rin" finds Rina; order newest first |
| FR11 | The system shall show a salesperson only their own leads and the owner all leads. | Another salesperson's lead gives 404 |
| FR12 | The system shall show the creation date of every lead and mark an open lead Waiting when its last status change, or its creation if it never moved, is 7 or more days ago. Editing details does not reset this [Q4]. | Exactly 7 days is Waiting; 6 days is not; closed is never |
| FR13 | The system shall return, for each of the four statuses, the number of leads and the exact total expected amount, from the database, limited to the user's visible leads. | Totals equal the stored amounts; 0.10 + 0.20 = 0.30 |
| FR14 | The system shall list users for the owner only. | Salesperson gets 403 |
| FR15 | The system shall return one lead the caller is allowed to see. | Allowed gives the lead; otherwise 404 |
| FR16 | The system shall let a salesperson edit name, phone, source, note and expected amount of their own open leads, and the owner edit the same fields of any open lead and also the assigned salesperson [Q1]. Status is not accepted by this edit. A changed phone is normalized and duplicate-checked again. A salesperson sending an assignee is refused. | Edit works; status in the body gives 400; duplicate gives 409; salesperson assignee gives 403 |
| FR17 | The system shall write one edit row (lead, field, old value, new value, user, time) for every field an edit really changes, in the same transaction as the edit, and return them oldest first to the owner or the lead's salesperson [Q1]. | Two changed fields give two rows; unchanged values give none |

### Sub-requirements

- FR3.1 Phone formats: dashed, plain and international forms are equal.
- FR3.2 A phone that is not a Bangladeshi mobile number is refused with 400.
- FR16.1 Only the owner may send an assigned salesperson, and it must be a salesperson.
- FR16.2 Values that do not change write no update and no edit row.

## Non-functional requirements

| ID | Requirement |
|---|---|
| NFR1 | Passwords are stored as bcrypt hashes and never returned. |
| NFR2 | Every access rule is enforced by the backend, not only by the screen. |
| NFR3 | Request bodies are validated; unknown fields (such as `status` in an edit) are refused. |
| NFR4 | Every response has one shape: `success` with `data`, or `success: false` with `error.statusCode` and `error.message`. |
| NFR5 | Secrets come from environment variables; only `.env.example` with fake values is committed. |
| NFR6 | `make install && make test` pass on a fresh clone and print coverage (floor 80% lines); linters report nothing. |
| NFR7 | `docker compose up` starts database, API and web with health checks; the API waits for a healthy database, applies migrations and loads demo data when enabled. |
| NFR8 | An OpenAPI file describes every endpoint. |
| NFR9 | The web screens are usable from phone width. |
| NFR10 | Money is a fixed-point decimal in the database and a string in JSON, never a floating-point number. |

## Corner sweep

- Empty list: the leads and edit lists show an empty message, not an error.
- Two spellings of one thing: phone forms and the same amount typed `50000` or `50000.00` are one value (FR3, FR16).
- Concurrent edits to the same phone: the database unique index decides; the loser gets 409 (FR4, FR16).
- Interrupted multi-step write: status change plus history, and edit plus edit rows, are all-or-nothing (FR8, FR17).
- Closed lead, another salesperson's lead, expired login: refused as 409, 404 and 401.
- Waiting boundary: exactly 7 days is Waiting (FR12).

## Constraints

- Stack fixed by the brief: NestJS, Next.js, TypeScript, PostgreSQL, Prisma, Docker and Docker Compose.
- Commits are small and typed; no co-author line; no secrets in git (team practices).
- Local Docker Compose is the only environment; there is no CI workflow and no cloud deployment.

## Assumptions

- [assumption] Currency is Bangladeshi taka and amounts have at most 10 digits and 2 decimals.
- [assumption] Only mobile numbers in the `01XXXXXXXXX` / `+8801XXXXXXXXX` form are valid phones.
- [assumption] Demo users and a shared demo password come from seed data; there is no sign-up or password reset screen [Q3].

## Out of scope

Reminders, teams, quotations, email integration, file uploads, paging of long lists [Q2], user management screens [Q3], deleting a lead, reopening a closed lead.

## Assumptions & Open Questions

- Open questions: None.
- Assumption confirmation: the three assumptions above are conventions taken from the brief and the demo data; the person can correct them at this approval.
