# Application Design: Acme Textiles Leave Management

Status: Approved

Basis: `requirements.md`, `srs.md`, `stories.md` and `qa-checkpoints.md`, all approved. The database is described in `data-model.md`.

## 1. Architecture

```mermaid
flowchart TB
    User(["Browser<br/>employee, line manager, HR officer"])

    subgraph Compose["Docker Compose"]
        subgraph Web["web: Next.js"]
            Pages["Pages and forms<br/>show data, keep typed input"]
            Proxy["/api proxy<br/>same origin"]
        end

        subgraph Api["api: NestJS REST API"]
            Security["Authentication and authorization<br/>session cookie, Origin check, role, record, action"]
            Controllers["Controllers<br/>input validation, NFC names"]
            subgraph Leave["Leave management services"]
                Types["Leave types"]
                Requests["Leave requests<br/>preview, send, list, read, cancel"]
                Balances["Leave balances<br/>read, create yearly row"]
                Approval["Approval<br/>approve, reject"]
                Letters["Letters<br/>fill and check template"]
            end
            Rules["Business rules<br/>plain functions and Dhaka clock"]
            Prisma["Prisma ORM"]
            Cross["Error filter and safe logging"]
            subgraph Pdf["Bangla PDF generation"]
                Chromium["Headless Chromium"]
                Font["Noto Sans Bengali<br/>local file, @font-face"]
            end
        end

        DB[("PostgreSQL<br/>constraints and indexes")]
    end

    User -->|"HTTP"| Pages
    Pages -->|"JSON"| Proxy
    Proxy -->|"REST with cookie"| Security
    Security -->|"allowed calls"| Controllers
    Controllers --> Types
    Controllers --> Requests
    Controllers --> Balances
    Controllers --> Approval
    Controllers --> Letters
    Requests --> Rules
    Approval --> Rules
    Approval --> Balances
    Requests --> Balances
    Types --> Prisma
    Requests --> Prisma
    Balances --> Prisma
    Approval --> Prisma
    Letters --> Prisma
    Security --> Prisma
    Prisma -->|"SQL, transactions"| DB
    Letters -->|"escaped HTML"| Chromium
    Font --> Chromium
    Chromium -->|"PDF"| Letters
    Controllers -.->|"failures"| Cross
```

Main flow: the browser talks only to the Next.js application, which forwards `/api` calls to the NestJS API. The API checks the session, the request origin and the role, validates input, and runs a service. Services use the business rules, then read and write PostgreSQL through Prisma. A letter is filled as HTML and printed to PDF by Chromium.

## 2. Components

| Component | Responsibility | Requirements |
|---|---|---|
| Web pages | Sign in, sign out, My balances, Apply, My requests, Requests to decide, Team records, All records, Notifications, Profile, Settings; errors beside fields, empty states, phone and keyboard use | FR-03, FR-17, UX-01 to UX-04, FR-19 to FR-21, NFR-02 |
| Auth | Sign in, sign out, current user, session cookie | FR-01 |
| Access guard | Session, Origin and role checks | FR-15, NFR-07 |
| Leave types | Lists Casual, Sick and Annual | FR-09 |
| Leave balances | Lists the balances a user may see; creates a missing yearly row | FR-09, FR-13, FR-18 |
| Leave requests | Preview, send, list, read one, cancel | FR-02 to FR-04, FR-06 to FR-08, FR-11, FR-14, FR-16, FR-17, FR-18 |
| Approval | Approve and reject, with the balance change | FR-05, FR-10 |
| Letters | Checks values, fills the template and produces the PDF | FR-12, NFR-06 |
| Profile | Own work details, phone number and photo | FR-19, FR-22, FR-23 |
| Business rules | Working days, date checks, who may see, decide, cancel or download | BR-01 to BR-12 |
| Clock | The one place that says what "today" is in Dhaka | NFR-05 |
| Error filter | Turns every failure, including database constraint errors, into the agreed answer | NFR-07 |
| Logging | Records method, path, status and duration with a request number; never bodies, cookies, passwords, tokens, names, emails, reasons or comments | NFR-09 |
| Database | Stores users, leave types, balances, requests and decisions | NFR-03 |

## 3. Main methods

| Component | Method | Takes | Returns |
|---|---|---|---|
| Business rules | countWorkingDays | start date, end date | number of days |
| Business rules | checkNewRequest | request, balance, existing requests, today | list of field errors |
| Business rules | canView | user, record owner | yes or no |
| Business rules | canDecide | user, requester | yes or no |
| Business rules | canCancel | user, request | yes or no |
| Business rules | canDownloadLetter | user, request | yes if the user is the requester |
| AuthService | signIn | email, password | user and session |
| AuthService | signOut | current session | cleared cookie |
| AuthService | currentUser | session | name and role |
| AuthService | changePassword | user, current and new password | new hash |
| ProfileService | read, savePhone, savePhoto | own user, number or picture | profile |
| LeaveTypeService | list | none | the three leave types |
| BalanceService | list | user, scope, year, search, sort, page | one page of balances |
| BalanceService | ensureYearRow | user, leave type, year | the balance row |
| LeaveRequestService | preview | user, leave type, dates | working days and balance left |
| LeaveRequestService | create | user, leave type, dates, reason | pending request |
| LeaveRequestService | list | user, scope, status, search, sort, page | one page of requests |
| LeaveRequestService | getOne | user, request id | one request |
| LeaveRequestService | cancel | user, request id | cancelled request |
| ApprovalService | approve | user, request id, comment | approved request |
| ApprovalService | reject | user, request id, comment | rejected request |
| LetterService | create | user, request id | PDF |

Business rules are plain functions with no database or network, so unit tests call them directly.

## 4. Yearly balances

A balance belongs to one user, one leave type and one year. A unique key on those three prevents duplicates.

| Situation | What happens |
|---|---|
| A request is sent or approved and the row does not exist | The row is inserted with the leave type's yearly allowance, inside the same transaction, using "insert, do nothing on conflict", then read |
| A preview or a balance list needs a row that does not exist | The yearly allowance is shown and nothing is saved, because a preview saves nothing (AC-07) |
| The row exists | It is used as it is and never reset |

## 5. Status changes and transactions

Approve, reject and cancel each run in one transaction and change the request only `where status = PENDING`. If no row is updated, the transaction is rolled back and the answer is 409.

| Action | Steps inside the transaction |
|---|---|
| Approve | Update the status if pending; ensure the balance row; reduce it only if enough days are left (otherwise roll back, 409); save the decision |
| Reject | Update the status if pending; save the decision |
| Cancel | Update the status if pending |

```mermaid
sequenceDiagram
    actor Maker as Decision maker
    participant Web
    participant API
    participant DB as PostgreSQL

    Maker->>Web: Approve with a comment
    Web->>API: POST /leave-requests/{id}/approve
    API->>API: Session, Origin, role, record, action, comment
    API->>DB: Begin transaction
    API->>DB: Update status where status is PENDING
    alt no row updated
        API->>DB: Roll back
        API-->>Web: 409 no longer pending
    else updated
        API->>DB: Ensure balance row, reduce if enough days
        alt not enough days
            API->>DB: Roll back
            API-->>Web: 409 not enough days
        else reduced
            API->>DB: Save decision and commit
            API-->>Web: 200 approved request
        end
    end
```

## 6. Database errors

The service checks the rules first. If two actions happen at the same moment, the database constraint still refuses the second one, and the error filter recognises it by the constraint name.

| Constraint | Answer | Message |
|---|---|---|
| Overlap exclusion constraint | 409, field start_date | You already have a request on these dates. |
| Balance not below zero | 409 | This needs more days than you have left. |
| One decision per request | 409 | This request is no longer pending. |
| Date order and year checks (normally caught by validation) | 422, field end_date | The matching message from section 8 of `srs.md` |

## 7. Authorization

Every call except sign-in needs a session. Checks run in this order:

| Order | Check | Failure |
|---|---|---|
| 1 | Does the user's role ever have this action? | 403, before any record is looked up |
| 2 | May the user see this record? (`canView`) | 404 |
| 3 | May the user do this action on it? (`canDecide`, `canCancel`, `canDownloadLetter`) | 403 |
| 4 | Is the request in the right status? | 409 |

A role never has these actions: an employee deciding; a line manager or the HR officer cancelling. For the letter, every role passes check 1, and only the requester passes check 3.

## 8. List scopes

`GET /leave-requests` and `GET /balances` take `scope`. The default is `mine`.

| Scope | Returns | Permitted roles | Endpoints |
|---|---|---|---|
| mine | The user's own records | All | Both |
| to-decide | Pending and decided requests that the user is the decision maker for, pending first | Line manager, HR officer | Requests |
| team | Records of the users whose manager is the signed-in user | Line manager | Both |
| all | Every user's records, view only | HR officer | Both |

A scope the role may not use answers 403; an unknown value answers 422. Name search applies to `to-decide`, `team` and `all`. Every list is paged. Requests can be sorted by start date or time sent and filtered by status; balances can be sorted by name.

## 9. Session and request security

| Topic | Design |
|---|---|
| Session | A signed token in a cookie that is HttpOnly, `SameSite=Strict`, `Path=/` |
| Expiry | 8 hours, set by `SESSION_HOURS`; after that the user signs in again |
| Signing secret | `JWT_SECRET`, read from `.env`; the API does not start without it |
| Secure flag | Set whenever the web address (`WEB_ORIGIN`) is HTTPS; off only for local HTTP |
| Sign out | The API clears the cookie and answers 204 |
| CSRF | `SameSite=Strict`, and every state-changing request (any method other than GET or HEAD) must carry an `Origin` header equal to `WEB_ORIGIN`, otherwise 403 |
| Current role | Read from the database on each call, not trusted from the token |
| Passwords | Stored as bcrypt hashes |

**Known security limitation:** signing out deletes the cookie in the browser but does not revoke the token. A token that was already copied keeps working until it expires, at most 8 hours after sign-in.

## 10. Bangla PDF generation

| Topic | Design |
|---|---|
| Browser engine | Chromium is installed by `api/Dockerfile`; the API drives it, and its path comes from `CHROMIUM_PATH` |
| Fonts | `NotoSansBengali` and, for Latin text, `NotoSans` font files are committed under `api/assets/fonts/` with their licence |
| Loading | The template declares them with `@font-face` from the local files; no network request is made; printing waits until fonts are ready |
| Values | Employee name, leave type, start date, end date, number of working days and approval date must all be present and not blank, and each is HTML-escaped |
| Placeholder safety | If any value is missing or `{{` remains, no PDF is produced and the answer is 409 |
| Approval date | The decision time shown as a date in Dhaka time |

## 11. Names and search

Names are normalised to Unicode NFC before they are saved, and the search text is normalised the same way before comparing. English search ignores letter case.

## 12. Technical decisions

| Decision | Choice | Reason |
|---|---|---|
| Same origin | Next.js forwards `/api` to the API | The cookie works without cross-origin settings |
| Password hashing | bcrypt | Widely used and well tested |
| Letter | HTML template printed to PDF by Chromium | A browser engine joins Bangla characters correctly |
| Overlap and balance safety | Database constraints as well as service checks | Two actions at the same moment cannot break a rule |
| API description | OpenAPI file at `docs/api/openapi.yaml` | Required by the assignment |

## 13. Seed data

The seed runs on each start and only creates what is missing. Users are found by email, leave types by name, balances by user, type and year, and sample requests by fixed identifiers. It never updates or deletes existing data and never resets a balance. A sample approved request reduces its balance only in the same transaction that first creates it. Seed passwords come from `SEED_PASSWORD`; no password is committed.

## 14. Testing and running

`docker compose up` starts PostgreSQL, the API (which applies migrations and runs the seed) and the web application. Settings come from `.env`, copied from `.env.example`.

**Prerequisite:** Docker with Docker Compose must be installed and running before `make test`. It needs nothing else and runs without a `.env` file:

| Step | What happens |
|---|---|
| 1 | Temporary passwords and secrets are generated for this run |
| 2 | `docker-compose.test.yml` starts a separate, empty PostgreSQL and waits until it is ready |
| 3 | A container built from `api/Dockerfile` applies migrations and runs unit, API and PDF tests, so Chromium and the fonts are present |
| 4 | The web tests run in a container |
| 5 | A Playwright container runs the browser tests against the API and web containers |
| 6 | Coverage reports are written to `api/coverage/` and `web/coverage/`, and the containers are removed |

`make install` builds the images. Linters run in the same containers.

## 15. Dependencies and folders

| From | To | How |
|---|---|---|
| Browser | Web | HTTP |
| Web | API | REST and JSON through the `/api` proxy |
| Controllers | Services | Direct calls |
| Services | Business rules | Direct calls; the rules depend on nothing |
| Services | Database | Prisma |
| Letters | Chromium and local fonts | Inside the API container |

| Folder | Holds |
|---|---|
| `api/` | NestJS application, Prisma schema, migrations, seed, fonts, unit and API tests |
| `web/` | Next.js application and its tests |
| `e2e/` | Playwright browser tests |
| `docs/api/` | OpenAPI file |
| repository root | Compose files, `Makefile`, `.env.example`, `README.md`, `SUBMISSION.md` |

## 16. Traceability

| Requirement | Design component | Data entities |
|---|---|---|
| FR-01 | Auth | User |
| FR-02 | Business rules, Leave requests | LeaveRequest |
| FR-03 | Leave requests, Web pages | LeaveBalance, LeaveRequest |
| FR-04, FR-05 | Leave requests, Approval, Leave balances | LeaveBalance |
| FR-06 | Leave requests, database constraint | LeaveRequest |
| FR-07, FR-08, FR-16 | Business rules, Clock | LeaveRequest |
| FR-09 | Leave types, Leave balances | LeaveType, LeaveBalance |
| FR-10 | Approval, Business rules | Decision, User |
| FR-11 | Leave requests | LeaveRequest |
| FR-12 | Letters | User, LeaveType, LeaveRequest, Decision |
| FR-13 | Leave balances, Leave requests | User, LeaveBalance, LeaveRequest |
| FR-14, FR-17 | Leave requests, Web pages | LeaveRequest |
| FR-15 | Access guard, Business rules | User |
| FR-18 | Leave balances, Leave requests | User |

| Non-functional requirement | Where it is designed |
|---|---|
| NFR-01 | Sections 1 and 12 |
| NFR-02 | Sections 1 and 2 |
| NFR-03 | `data-model.md`, section 13 |
| NFR-04 | Sections 14 and 15 |
| NFR-05 | Clock, section 10 |
| NFR-06 | Sections 10 and 11 |
| NFR-07 | Sections 6 and 7 |
| NFR-08 | Sections 9 and 13 |
| NFR-09 | Logging component |
| NFR-10 | Lock files and a package scan, in `execution-plan.md` |
| NFR-11, NFR-12 | Section 14 |
| NFR-13 | Linters in `execution-plan.md` quality gates |

## 17. Decisions approved after review

| Decision | Approved choice |
|---|---|
| Error answers not listed in the SRS endpoint table | Kept in the design, and the approved SRS is not changed: 403 for a list scope the role may not use, 403 for a failed Origin check, and 409 for a letter with a missing value |
| Session lifetime | 8 hours |
| Sign out | Deletes the cookie only; a copied token is not revoked. Recorded as a known limitation in section 9 |
| Running tests | Docker is a prerequisite for `make test` (section 14) |
