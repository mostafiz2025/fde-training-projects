# Product Requirements Document: Acme Textiles Leave Management

BMAD agent: Product Manager

Status: Approved

Change 1 (12 December 2026, approved by the learner): profile, notifications and changing the password were added.

Change 2 (13 December 2026, approved by the learner): the profile gained department, joining date, line manager, phone number, photo and a leave summary.

Basis: `requirements.md` and `brd.md`, both approved. IDs beginning FR, UX and NFR refer to `requirements.md`; IDs beginning BO and BR refer to `brd.md`.

## 1. Product overview

A small web application, backed by a REST API and a database, that replaces Acme Textiles' paper leave slips and balance spreadsheet. Employees apply, the assigned person decides, balances update on approval, and an approved request gives a PDF letter.

## 2. Problem

Leave is handled on paper and retyped into a spreadsheet once a week. In one month this counted a weekend as leave, approved two overlapping requests, approved more days than an employee had, and sent a letter that began "Dear {{name}}".

## 3. Goals

| Goal | How we know it is met | Business objective |
|---|---|---|
| Leave is counted correctly | Thursday to Monday counts as 3 working days | BO-1 |
| No overlapping leave | A request that starts on the last day of an approved one is refused | BO-2 |
| Balances can be trusted | With 3 days left, a request for 4 is refused, and no balance goes below zero | BO-3 |
| Letters are always complete | No letter contains `{{`, and a Bangla name prints correctly | BO-4 |
| No paper slips or spreadsheet | Applying, deciding, balances and letters all happen in the application | BO-5 |

## 4. Users

| User | Number | What they need from the product |
|---|---|---|
| Employee | Factory staff, within 120 employees | Know how many days a request uses and how many are left; get a letter when approved |
| Line manager | 8 | See what is waiting and decide it quickly, for their own team only |
| HR officer | 1 | See every balance and request without retyping anything; decide line managers' requests |

Many users write their names in Bangla, and the product must work on a phone.

## 5. Features

Every feature below is needed for the first release.

| ID | Feature | What it includes | Users | Requirements |
|---|---|---|---|---|
| F-01 | Sign in | Sign in with a seeded account. Each role can access only the actions and records permitted for that role. | All | FR-01, FR-15 |
| F-02 | My balances | Balance for Casual, Sick and Annual leave for the year | All | FR-09 |
| F-03 | Apply for leave | Type, dates and reason; working days and balance left shown before sending; invalid requests refused with a plain message | All | FR-02, FR-03, FR-04, FR-06, FR-07, FR-08, FR-16 |
| F-04 | My requests | Own requests with their status, with sorting, filtering and paging | All | FR-14 |
| F-05 | Cancel a pending request | An employee cancels their own request before it is decided | Employee | FR-11 |
| F-06 | Decide requests | Pending requests first; approve or reject in one step with a required comment; balance checked again at approval | Line manager, HR officer | FR-05, FR-10, FR-17 |
| F-07 | Team records | A manager sees their team's requests and balances, with search by name | Line manager | FR-14, FR-15, FR-18 |
| F-08 | All records | The HR officer views every employee's balances and requests, with search by name | HR officer | FR-13, FR-14, FR-18 |
| F-09 | Approval letter | Download a PDF letter for an own approved request | All | FR-12 |
| F-10 | Profile | Own name, email, role, work details, phone number, photo and leave summary | All | FR-19, FR-22, FR-23 |
| F-11 | Notifications | Decisions on own requests; how many requests wait for a decision maker | All | FR-20 |
| F-12 | Change password | Change the own password with the current one | All | FR-21 |

## 6. Key user journeys

### J-1: An employee applies for leave

1. The employee signs in and opens the apply form.
2. They choose a leave type, a start date and an end date.
3. The form shows, for example, "3 working days · 7 days left after this".
4. They write a reason and send the request.
5. The request appears in My requests as pending.

If something is wrong, the message appears beside the field that caused it and the form keeps what was typed. The request is refused when it exceeds the balance, shares a date with a pending or approved request, starts before today, ends before it starts or crosses a year end.

### J-2: A decision maker decides a request

1. The line manager signs in and sees pending requests first.
2. They write a comment beside a request and approve or reject it.
3. On approval, the requester's balance goes down by the working days.

If the balance is no longer enough, the approval is refused and the balance stays unchanged. The HR officer follows the same steps for line managers' requests, and the designated line manager follows them for the HR officer's.

### J-3: An employee cancels a request

1. The employee opens My requests.
2. They cancel a request that is still pending.
3. It shows as cancelled, and the balance does not change.

A request that has been approved or rejected cannot be cancelled.

### J-4: A requester downloads the approval letter

1. The requester opens an approved request.
2. They download the letter as a PDF.
3. The letter shows their name correctly, in Bangla or English, with no unfilled placeholder.

### J-5: The HR officer checks a balance

1. The HR officer signs in and opens all records.
2. They search for an employee by name, in Bangla or English.
3. They see that employee's balances and requests. They cannot edit them.

## 7. Product behaviour

| Topic | Behaviour | Reference |
|---|---|---|
| Weekend | Friday and Saturday are not counted | BR-01 |
| Allowances | Initially configured as Casual 10, Sick 14, Annual 15 days, as values selected for this assessment | BR-02 |
| Pending requests | They do not reduce the balance | BR-03 |
| Overlap | Pending and approved requests block the same dates; rejected and cancelled ones do not | BR-05 |
| Year end | A request may not cross it | BR-08 |
| Who decides | Employee by their line manager; line manager by the HR officer; HR officer by the designated line manager | BR-10 |
| Comment | Required to approve or reject | BR-11 |
| Cancel | Employees only, own request, while pending | BR-12 |

## 8. Experience principles

- Errors are in plain words, beside the field, and nothing typed is lost (UX-01).
- An empty list says what to do next, for example "No requests yet. Apply for leave." (UX-02).
- Every page works on a phone and with the keyboard alone (UX-03).
- Real labels and one consistent style, with no filler text, random gradients or emoji as icons (UX-04).

## 9. Quality and technology

| Area | Expectation | Reference |
|---|---|---|
| Technology | Next.js web application, NestJS REST API with an OpenAPI file, PostgreSQL through Prisma, Docker Compose | NFR-01 to NFR-04 |
| Time | Dates judged and shown in Dhaka time, stored in UTC | NFR-05 |
| Language | Bangla and English in names, searches and letters | NFR-06 |
| Security | Server-side checks, hashed passwords, no secrets committed, no personal data in logs, no known high or critical package holes | NFR-07 to NFR-10 |
| Testing and code | Every rule tested, one command runs all tests with coverage, linters clean | NFR-11 to NFR-13 |

## 10. Out of scope

Holiday calendar, half days, carry forward, attendance, email, a sign-up screen, adding users in the application, and editing allowances or balances.

## 11. Release

One release containing all features in section 5. It is ready when every goal in section 3 is shown by a passing test and `docker compose up` starts the application with seed data.
