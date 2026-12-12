# Software Requirements Specification: Acme Textiles Leave Management

BMAD agent: Analyst

Status: Approved

Change 1 (12 December 2026, approved by the learner): profile, notifications and changing the password were added.

Change 2 (13 December 2026, approved by the learner): the profile gained department, joining date, line manager, phone number, photo and a leave summary.

Basis: `requirements.md`, `brd.md` and `prd.md`, all approved. IDs beginning FR, UX, NFR and DR refer to `requirements.md`; BR and BO to `brd.md`; F and J to `prd.md`.

## 1. Purpose and scope

This document specifies how the leave system behaves, so that it can be designed, built and tested. The system is a Next.js web application and a NestJS REST API with a PostgreSQL database, replacing paper leave slips and a balance spreadsheet at Acme Textiles (120 employees, eight line managers, one HR officer).

Out of scope: holiday calendar, half days, carry forward, attendance, email, a sign-up screen, adding users in the application, and editing allowances or balances.

## 2. Definitions

| Term | Meaning |
|---|---|
| Requester | The person who sent a leave request |
| Decision maker | The one person allowed to approve or reject a given request |
| Employee | A user with the Employee role |
| Line manager | A user who leads a team and decides its requests |
| HR officer | The single user who views every record and decides line managers' requests |
| Designated line manager | The one line manager set in the seed data as the HR officer's manager |
| Working day | Any day except Friday and Saturday |
| Today | The current date in Dhaka time (UTC+6) |
| Balance | Days left for one person, one leave type and one year, counting approved leave only |
| Request status | Pending, approved, rejected or cancelled |

## 3. Decisions and reasons

| Decision | Choice | Reason | Source |
|---|---|---|---|
| Request crossing a year end | Refused; one request is sent for each year | Simple, and each year's balance stays clear | Q1 |
| Database | PostgreSQL through Prisma | The data is relational; a transaction can change a request and its balance together; it stores Bangla text as UTF-8; Prisma supports it with migrations | Stack |
| Pending requests and balance | Pending requests do not reduce the balance | The balance changes only on approval | Q3, C3 |
| Letter format | PDF with an embedded Bangla font | Bangla names print the same on any device | Q10 |
| Accounts | Created by seed data only | Smallest scope | Q8 |
| Approving after the start date | A pending request can be approved or rejected at any time, even after its start date; the balance is checked again at approval | Adds no new rule | SRS Q1 |
| Letter contents | Employee name, leave type, start date, end date, number of working days and approval date | Enough for a proper letter | SRS Q2 |

## 4. Roles and permissions

All three roles can apply for their own leave, see their own balances and requests, and download their own approval letter. Nobody decides their own request.

| Action | Employee | Line manager | HR officer |
|---|---|---|---|
| Apply for own leave | Yes | Yes | Yes |
| See own balances and requests | Yes | Yes | Yes |
| Download own approval letter | Yes | Yes | Yes |
| Cancel own pending request | Yes | No | No |
| See other people's balances and requests | No | Own team only | Everyone |
| Approve or reject | No | Own team's requests | Line managers' requests only |
| Edit allowances or balances | No | No | No |

Apart from applying for own leave and deciding line managers' requests, the HR officer's access is view only.

| Requester | Decision maker |
|---|---|
| Employee | Their line manager |
| Line manager | The HR officer |
| HR officer | The designated line manager |

The HR officer is a member of the designated line manager's team.

## 5. Business rules

| ID | Rule | Reference |
|---|---|---|
| BR-01 | Friday and Saturday are not counted as leave | FR-02 |
| BR-02 | Initial configured yearly allowances are Casual 10, Sick 14 and Annual 15 days: values selected for this assessment, not universal legal requirements or mandatory company policy | FR-09 |
| BR-03 | A request needing more days than the balance is refused when sent; pending requests do not reduce the balance | FR-04 |
| BR-04 | The balance is checked again at approval and never goes below zero | FR-05 |
| BR-05 | A request may not share a date with the same person's pending or approved request | FR-06 |
| BR-06 | A request may not start before today | FR-07 |
| BR-07 | The end date must be on or after the start date | FR-16 |
| BR-08 | A request may not cross a year end | FR-08 |
| BR-09 | Nobody decides their own request | FR-10 |
| BR-10 | Each request has the decision maker shown in section 4 | FR-10 |
| BR-11 | A comment is required to approve or to reject | FR-10 |
| BR-12 | Only an employee can cancel their own request, and only while it is pending | FR-11 |
| BR-13 | A password is changed only with the current one; the new one has at least 8 characters, is at most 72 bytes and differs from it | FR-21 |
| BR-14 | A phone number is optional: 6 to 20 English or Bangla digits, spaces or hyphens, with an optional leading plus | FR-23 |
| BR-15 | A photo is a PNG or JPEG of at most 1 MB, judged by its content, and is shown only to its owner | FR-23 |

Status changes allowed:

| From | To | Who | Effect on balance |
|---|---|---|---|
| New | Pending | Requester | None |
| Pending | Approved | Decision maker | Reduced by the working days |
| Pending | Rejected | Decision maker | None |
| Pending | Cancelled | Requester with the Employee role | None |

No other status change is possible.

## 6. Functional specification

| Reference | Function | Input | Behaviour | Output |
|---|---|---|---|---|
| FR-01 | Sign in | Account identifier and password | Check against the stored password hash | A signed-in session, or an error that does not say which value was wrong |
| FR-02 | Count working days | Start and end date | Count every day in the range, both ends included, except Friday and Saturday | Number of working days |
| FR-03 | Preview a request | Leave type, start date, end date | Count the days and subtract them from the balance without saving anything | Working days and balance left |
| FR-03, FR-04, FR-06, FR-07, FR-08, FR-16 | Send a request | Leave type, start date, end date, reason | Apply BR-03 and BR-05 to BR-08, then save as pending | The new pending request |
| FR-09 | Show balances | Year | Return the balance for each leave type | Balances |
| FR-10, FR-05 | Approve | Comment | Check the decision maker, the pending status and the balance; the start date is not checked again; change the status and the balance together, or neither | The approved request |
| FR-10 | Reject | Comment | Check the decision maker and the pending status | The rejected request |
| FR-11 | Cancel | None | Check the requester, the Employee role and the pending status | The cancelled request |
| FR-12 | Download letter | Approved request | Fill the template with the employee name, leave type, start date, end date, number of working days and approval date; produce no letter containing an unfilled placeholder | PDF file |
| FR-13, FR-17 | List requests | Scope, status, name search, sort, page | Return only records the user may see; for a decision maker, pending ones first | One page of requests |
| FR-13, FR-18 | List balances | Name search, sort, page | Return only the balances the user may see | One page of balances |
| FR-19 | Show profile | None | Return the signed-in user | Name, email and role |
| FR-20 | Show notifications | None | Read the user's own decided requests and, for a decision maker, the number of pending ones | Notifications |
| FR-21 | Change password | Current and new password | Apply BR-13, then store the new hash | Done, or the field that is wrong |
| FR-22 | Show work details | None | Return the own department, joining date, line manager, phone and whether a photo exists | Profile |
| FR-23 | Keep phone and photo | A number, or a picture file | Apply BR-14 or BR-15, then save | The profile, or the field that is wrong |

## 7. API behaviour

All endpoints except sign-in need a signed-in user. Requests and responses are JSON, except the letter, which is a PDF. The committed OpenAPI file describes every endpoint.

| Method and path | Purpose | Who | Success | Errors |
|---|---|---|---|---|
| POST /auth/login | Sign in | Anyone | 200 | 401, 422 |
| POST /auth/logout | Sign out | Signed in | 204 | 401 |
| GET /auth/me | Current user and role | Signed in | 200 | 401 |
| POST /auth/password | Change the own password | Signed in | 204 | 401, 403, 422 |
| GET /profile | Own profile | Signed in | 200 | 401 |
| POST /profile | Save or remove the own phone number | Signed in | 200 | 401, 403, 422 |
| GET /profile/photo | Own photo | Signed in | 200 | 401, 404 |
| POST /profile/photo | Replace the own photo | Signed in | 204 | 401, 403, 422 |
| GET /leave-types | Leave types | Signed in | 200 | 401 |
| GET /balances | Balances the user may see; paged, sorted, searched by name | Signed in | 200 | 401, 422 |
| POST /leave-requests/preview | Working days and balance left | Signed in | 200 | 401, 422 |
| POST /leave-requests | Send a request | Signed in | 201 | 401, 409, 422 |
| GET /leave-requests | List requests the user may see; paged, sorted, filtered by status, searched by name | Signed in | 200 | 401, 422 |
| GET /leave-requests/{id} | One request | Anyone who may see it | 200 | 401, 404 |
| POST /leave-requests/{id}/approve | Approve with a comment | Decision maker | 200 | 401, 403, 404, 409, 422 |
| POST /leave-requests/{id}/reject | Reject with a comment | Decision maker | 200 | 401, 403, 404, 409, 422 |
| POST /leave-requests/{id}/cancel | Cancel own pending request | Employee | 200 | 401, 403, 404, 409 |
| GET /leave-requests/{id}/letter | Approval letter | Requester | 200 | 401, 403, 404, 409 |

## 8. Validation

Every check runs on the server. The web form shows the same message beside the field.

| Field | Check | Status | Message |
|---|---|---|---|
| leave_type | Required; one of the configured types | 422 | Choose a leave type. |
| start_date | Required; a real date | 422 | Enter a start date. |
| start_date | Not before today; checked only when the request is sent | 422 | The start date cannot be in the past. |
| end_date | Required; a real date | 422 | Enter an end date. |
| end_date | On or after the start date | 422 | The end date must be on or after the start date. |
| end_date | In the same year as the start date | 422 | A request cannot cross the year end. Send one request for each year. |
| end_date | Working days not more than the balance | 422 | This needs more days than you have left. |
| start_date | No date shared with a pending or approved request | 409 | You already have a request on these dates. |
| reason | Required; not blank | 422 | Enter a reason. |
| comment | Required to approve or reject; not blank | 422 | Enter a comment. |
| current_password | Required; the user's present password | 422 | Enter your current password. / The current password is wrong. |
| new_password | Required; 8 characters or more, 72 bytes or less, different from the current one | 422 | Enter a new password. / Use at least 8 characters. / Use a shorter password. / Choose a password different from the current one. |
| phone | Empty, or as BR-14 | 422 | Enter a phone number of 6 to 20 digits. |
| photo | As BR-15; a file over 1 MB is refused as an unreadable body | 422 | Choose a PNG or JPEG picture. |

No approved rule refuses a range that has no working days; it counts as 0 days.

The date checks differ between sending and deciding:

| Moment | Start date | Balance |
|---|---|---|
| When a request is sent | Must not be before today | Must cover the working days |
| When a pending request is approved | Not checked; it may already have passed | Checked again; must cover the working days |
| When a pending request is rejected | Not checked | Not checked |

## 9. Error handling

An error answer holds a plain message and, when a field caused it, the field name and that field's message. It never holds a stack trace or internal detail.

| Status | When |
|---|---|
| 401 | Not signed in, or sign-in details are wrong |
| 403 | The user may see the record but may not do this action: an employee calling approve or reject; anyone deciding their own request; the HR officer deciding a request that is not a line manager's; a line manager or the HR officer calling cancel; anyone but the requester asking for a letter |
| 404 | The record does not exist, or the user may not see it, including another team's request |
| 409 | The action conflicts with the current state: overlapping dates; the request is no longer pending; the balance is no longer enough at approval; a letter for a request that is not approved |
| 422 | A field is missing or invalid; every bad field is named |

When a role never has an action (an employee deciding, a line manager or the HR officer cancelling), the answer is 403 before the record is looked up.

## 10. Data requirements

This lists what must be stored. Tables, keys and links are drawn in the ERD during application design.

| Data | Holds | Rules |
|---|---|---|
| User | Name, sign-in identifier, password hash, role, line manager, department, joining date, phone number | Name may be Bangla or English; the HR officer's line manager is the designated line manager |
| Leave type | Name, yearly allowance | Casual, Sick, Annual |
| Balance | User, leave type, year, days left | One per user, type and year; starts at the yearly allowance; never below zero |
| Leave request | Requester, leave type, start date, end date, working days, reason, status, time sent | Dates are calendar dates; times are stored in UTC |
| Decision | Request, decision maker, comment, time decided | At most one per request |
| Photo | User, file type, the picture | At most one per user; seen only by that user |

Migrations create the schema. Invented seed data includes all three roles, the designated line manager, balances and sample requests.

## 11. Security

| ID | Requirement | Reference |
|---|---|---|
| SEC-01 | Passwords are stored only as hashes | NFR-08 |
| SEC-02 | Every route checks sign-in, role and record on the server | FR-15 |
| SEC-03 | No password, key, token or .env file is committed; .env.example lists every setting | NFR-08 |
| SEC-04 | Logs hold no passwords, tokens or personal data | NFR-09 |
| SEC-05 | Every input is validated on the server, and errors reveal no internal detail | NFR-07 |
| SEC-06 | No package has a known high or critical security hole; lock files are committed | NFR-10 |

## 12. Performance and capacity

| Item | Requirement | Reference |
|---|---|---|
| Size | Serves one company of 120 employees, eight line managers and one HR officer | Brief |
| Long lists | Every list that can grow is paged | FR-14 |
| Targets | The project documents set no response-time or load targets, so none are specified | Not applicable |

## 13. Usability

| ID | Requirement | Reference |
|---|---|---|
| US-01 | Working days and balance left appear as soon as both dates are picked, for example "3 working days · 7 days left after this" | FR-03 |
| US-02 | Errors appear beside their field in plain words, and the form keeps what was typed | UX-01 |
| US-03 | Empty lists say what to do next, for example "No requests yet. Apply for leave." | UX-02 |
| US-04 | Every page works on a phone-sized screen and with the keyboard alone | UX-03 |
| US-05 | Real labels and one consistent style; no filler text, random gradients or emoji as icons | UX-04 |
| US-06 | A decision maker sees pending requests first and decides in one step with the comment box beside the request | FR-17 |
| US-07 | Names, searches and letters work in Bangla and English | NFR-06 |

## 14. Other quality requirements

| Requirement | Reference |
|---|---|
| REST API with a committed OpenAPI file that matches every endpoint, at most four folders deep | NFR-01 |
| docker compose up builds and starts the whole system; each Dockerfile has a .dockerignore covering .git and .env | NFR-04 |
| Dates are judged and times shown in Dhaka time; times are stored in UTC | NFR-05 |
| Unit tests without database or network, API tests with good and bad input, browser tests in their own folder | NFR-11 |
| One command runs every test and writes coverage reports; every fixed bug gets a test | NFR-12 |
| Linters report no errors or warnings; function complexity 15 or less; duplication under 5% | NFR-13 |

## 15. Acceptance criteria

| ID | Reference | Given | When | Then |
|---|---|---|---|---|
| AC-01 | FR-01 | A seeded account | The user signs in with the right password | They are signed in with their role |
| AC-02 | FR-01 | A seeded account | The password is wrong | The answer is 401 |
| AC-03 | FR-15 | No signed-in user | Any protected endpoint is called | The answer is 401 |
| AC-04 | FR-15 | A signed-in employee | They call approve | The answer is 403 |
| AC-05 | FR-15 | A line manager and a request from another team | They open or approve it | The answer is 404 |
| AC-06 | FR-02 | A start date on Thursday and an end date on the next Monday | Days are counted | The result is 3 |
| AC-07 | FR-03 | 10 days left and a range of 3 working days | Both dates are picked | The form shows 3 working days and 7 days left, and nothing is saved |
| AC-08 | FR-04 | 3 days left | A request for 4 days is sent | It is refused with 422 |
| AC-09 | FR-04 | 3 days left | A request for 3 days is sent | It is saved as pending |
| AC-10 | FR-04 | 5 days left and a pending request for 4 days | A request for 3 other days is sent | It is saved as pending |
| AC-11 | FR-05 | A pending request for more days than are now left | The decision maker approves it | The answer is 409, and the request and balance are unchanged |
| AC-12 | FR-06 | An approved request | A new request starts on its last day | It is refused with 409 |
| AC-13 | FR-06 | A pending request | A new request shares a date with it | It is refused with 409 |
| AC-14 | FR-06 | A rejected or cancelled request | A new request uses the same dates | It is saved as pending |
| AC-15 | FR-07 | Today in Dhaka time | A request starts yesterday | It is refused with 422 naming start_date |
| AC-16 | FR-07 | Today in Dhaka time | A request starts today | The start date is accepted |
| AC-17 | FR-16 | A start date | The end date is earlier | It is refused with 422 naming end_date |
| AC-18 | FR-08 | A range from 28 December to 3 January | It is sent | It is refused with 422, asking for one request for each year |
| AC-19 | FR-09 | 10 days left | A request for 3 days is approved | 7 days are left |
| AC-20 | FR-09 | A pending request | It is rejected or cancelled | The balance is unchanged |
| AC-21 | FR-10 | A pending request from the manager's team | The manager approves it with a comment | It is approved and the comment is saved |
| AC-22 | FR-10 | A pending request | The decision maker approves or rejects without a comment | The answer is 422 naming comment |
| AC-23 | FR-10 | A line manager's own pending request | They approve it | The answer is 403 |
| AC-24 | FR-10 | A line manager's pending request | The HR officer decides it with a comment | The decision is saved |
| AC-25 | FR-10 | An employee's pending request | The HR officer tries to decide it | The answer is 403 |
| AC-26 | FR-10 | The HR officer's pending request | The designated line manager decides it with a comment | The decision is saved |
| AC-27 | FR-10 | A request already decided or cancelled | The decision maker decides it | The answer is 409 |
| AC-28 | FR-17 | Pending and decided requests | The decision maker opens the list | Pending requests come first, each with a comment box |
| AC-29 | FR-11 | An employee's pending request | The employee cancels it | It is cancelled |
| AC-30 | FR-11 | An employee's approved or rejected request | The employee cancels it | The answer is 409 |
| AC-31 | FR-11 | A line manager's or the HR officer's own pending request | They call cancel | The answer is 403 |
| AC-32 | FR-12 | An approved request from a person with a Bangla name | The requester downloads the letter | A PDF shows the name correctly |
| AC-33 | FR-12 | Any approved request | The letter is produced | It contains no {{ placeholder |
| AC-34 | FR-12 | A request that is not approved | The letter is asked for | The answer is 409 |
| AC-35 | FR-13 | Any employee's records | The HR officer opens them | They are shown, with no way to edit them |
| AC-36 | FR-14 | More requests than one page holds | A page is asked for with a status filter | Only that page of requests with that status is returned |
| AC-37 | FR-18 | An employee with a Bangla name | A user who may see them searches that name | Their records are found |
| AC-38 | FR-18 | A line manager | They search for a person outside their team | No records are returned |
| AC-39 | FR-10 | A pending request whose start date has passed, with enough balance | The decision maker approves it with a comment | It is approved and the balance is reduced |
| AC-40 | FR-05 | A pending request whose start date has passed, without enough balance | The decision maker approves it | The answer is 409, and the request and balance are unchanged |
| AC-41 | FR-10 | A pending request whose start date has passed | The decision maker rejects it with a comment | It is rejected and the balance is unchanged |
| AC-42 | FR-12 | An approved request | The requester downloads the letter | It shows the employee name, leave type, start date, end date, number of working days and approval date |
| AC-43 | FR-19 | A signed-in user | They open their profile | Their name, email and role are shown |
| AC-44 | FR-21 | A signed-in user | They change the password with the current one | Only the new password signs them in |
| AC-45 | FR-21 | A signed-in user | The current password is wrong, or the new one breaks BR-13 | The answer is 422 naming the field, and the password is unchanged |
| AC-46 | FR-20 | A decided request of the user | They open notifications | The decision, who made it and the comment are shown |
| AC-47 | FR-20 | A pending request the user may decide | They open notifications | The number of waiting requests is shown |
| AC-48 | FR-22 | A signed-in user | They open their profile | Department, joining date, line manager, balance and request numbers are shown |
| AC-49 | FR-23 | A signed-in user | They save a phone number | It is shown on their profile |
| AC-50 | FR-23 | A signed-in user | They save a value that is not a phone number | The answer is 422 naming phone |
| AC-51 | FR-23 | A signed-in user | They choose a PNG or JPEG picture | It is kept and shown only to them |
| AC-52 | FR-23 | A signed-in user | They send a file that is not a small picture | The answer is 422 and nothing changes |

## 16. Traceability of the incidents

| Incident | Business objective | Requirements | Acceptance criteria |
|---|---|---|---|
| I-1 Weekend counted as leave | BO-1 | FR-02, FR-03 | AC-06, AC-07 |
| I-2 Overlapping approvals | BO-2 | FR-06 | AC-12, AC-13 |
| I-3 More days approved than left | BO-3 | FR-04, FR-05 | AC-08, AC-11 |
| I-4 Letter showing a placeholder | BO-4 | FR-12 | AC-32, AC-33 |

## 17. Resolved questions

Both were answered in `srs-clarification-questions.md`. No question is open.

| ID | Question | Answer |
|---|---|---|
| OQ-1 | May a pending request be approved after its start date has passed? | Yes; it can be approved or rejected at any time, and the balance is checked again at approval |
| OQ-2 | What must the approval letter show? | Employee name, leave type, start date, end date, number of working days and approval date |
