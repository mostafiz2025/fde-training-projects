# Business Requirements Document: Acme Textiles Leave Management

BMAD agent: Analyst

Status: Approved

Change 1 (12 December 2026, approved by the learner): profile, notifications and changing the password were added.

Change 2 (13 December 2026, approved by the learner): the profile gained department, joining date, line manager, phone number, photo and a leave summary.

Basis: `requirements.md`, approved. IDs beginning FR, UX and NFR refer to that document.

## 1. Background

Acme Textiles is a garment factory with 120 employees, eight line managers and one HR officer. Leave works on paper: an employee fills in a slip, the manager signs it, and every Friday the HR officer types the slips into a spreadsheet that holds everyone's balance. Many employees write their names in Bangla.

Last month this process failed four times. The managing director wants a small system to replace the slips and the spreadsheet.

## 2. Business problems

| Incident | What happened | Problem it shows | Cost to the business |
|---|---|---|---|
| I-1 | The spreadsheet counted a weekend as leave, so an employee lost three days instead of one | Leave days are counted by hand, with no weekend rule | An employee loses leave they were entitled to |
| I-2 | A manager approved two requests that overlapped by a day | Nothing compares a new request with earlier ones | The same day is approved twice |
| I-3 | A manager approved four days for someone who had only three left | The manager cannot see or enforce the balance when deciding | Leave is granted beyond the entitlement |
| I-4 | An approval letter went out beginning "Dear {{name}}" | Letters are filled in by hand and sent unchecked | An employee receives a broken letter from the company |

## 3. Business objectives

| ID | Objective | Measure of success | Incident |
|---|---|---|---|
| BO-1 | Count leave correctly | Friday and Saturday are never counted: Thursday to Monday is 3 working days | I-1 |
| BO-2 | Never approve overlapping leave | No person has two pending or approved requests that share a date | I-2 |
| BO-3 | Keep every balance trustworthy | A balance changes only on approval and is never below zero | I-3 |
| BO-4 | Send only complete letters | No letter shows `{{...}}`, and Bangla names print correctly | I-4 |
| BO-5 | Replace paper slips and the spreadsheet | Applying, deciding, checking balances and getting the letter all happen in the system | All |

## 4. Stakeholders and users

| Stakeholder | Interest | How they use the system |
|---|---|---|
| Managing director | Replace the slips and spreadsheet with a system that does not repeat the incidents | Sponsor; has no account in the system |
| Employee | Get leave counted fairly and receive a proper letter | Applies, sees own balances and requests, cancels own pending request, downloads the letter |
| Line manager | Decide the team's requests correctly and quickly | Approves or rejects own team's requests with a comment; applies for own leave |
| HR officer | Trust every balance without retyping slips | Sees every balance and request; approves or rejects line managers' requests; applies for own leave |

The HR officer's own request is decided by the designated line manager. Full permissions are in section 3 of `requirements.md`.

## 5. Current and future process

| Step | Today | With the system | Requirements |
|---|---|---|---|
| Apply | Employee fills in a paper slip | Employee applies online and sees the working days and balance left before sending | FR-02, FR-03 |
| Check | Nobody checks before the manager signs | The system refuses a request that exceeds the balance, overlaps, starts in the past or crosses a year end | FR-04, FR-06, FR-07, FR-08, FR-16 |
| Decide | Manager signs the slip | The assigned decision maker approves or rejects with a comment | FR-10, FR-17 |
| Record | HR types slips into a spreadsheet every Friday | The balance changes at the moment of approval | FR-05, FR-09 |
| Inform | A letter is filled in from a template | The system makes a PDF letter from the template | FR-12 |

## 6. Business needs

| ID | Need | Requirements |
|---|---|---|
| BN-01 | Employees apply with a type, a start date, an end date and a reason, and see the working days used before sending | FR-02, FR-03, FR-07, FR-08, FR-16 |
| BN-02 | Managers approve or reject requests from their own team only, never their own, and add a comment | FR-10, FR-15, FR-17 |
| BN-03 | Each employee has a balance per leave type per year that changes only on approval and never goes below zero | FR-04, FR-05, FR-09 |
| BN-04 | Two requests from the same person never overlap | FR-06 |
| BN-05 | An employee can cancel their own request while it is pending, not after a decision | FR-11 |
| BN-06 | An approved request becomes a letter made from a template, ready to download | FR-12 |
| BN-07 | Each person signs in and sees only what their role allows | FR-01, FR-13, FR-15 |
| BN-08 | People can find records in long lists, with names in Bangla or English | FR-14, FR-18 |
| BN-09 | Each person can see their account, be told of decisions and waiting requests, and change their own password | FR-19, FR-20, FR-21 |
| BN-10 | Each person sees their work details and keeps their phone number and photo | FR-22, FR-23 |

## 7. Business rules

| ID | Rule | Requirements |
|---|---|---|
| BR-01 | Friday and Saturday are the weekend and are not counted as leave | FR-02 |
| BR-02 | The yearly allowances are initially configured as Casual 10, Sick 14 and Annual 15 days, as values selected for this assessment | FR-09 |
| BR-03 | A request needing more days than the current balance is refused when sent; pending requests do not reduce the balance | FR-04 |
| BR-04 | The balance is checked again at approval and never goes below zero | FR-05 |
| BR-05 | A request may not share a date with the same person's pending or approved request | FR-06 |
| BR-06 | A request may not start before today in Dhaka time | FR-07 |
| BR-07 | The end date must be on or after the start date | FR-16 |
| BR-08 | A request may not cross a year end; the employee sends one request for each year | FR-08 |
| BR-09 | Nobody decides their own request | FR-10 |
| BR-10 | An employee's request is decided by their line manager, a line manager's by the HR officer, and the HR officer's by the designated line manager | FR-10 |
| BR-11 | A comment is required to approve or to reject | FR-10 |
| BR-12 | Only an employee can cancel their own request, and only while it is pending | FR-11 |
| BR-13 | A password is changed only with the current one; the new one has at least 8 characters, is at most 72 bytes and differs from it | FR-21 |
| BR-14 | A phone number is optional: 6 to 20 English or Bangla digits, spaces or hyphens, with an optional leading plus | FR-23 |
| BR-15 | A photo is a PNG or JPEG of at most 1 MB, judged by its content, and is shown only to its owner | FR-23 |

## 8. Scope

### In scope

- Sign-in for three roles, with accounts created by seed data
- Applying for leave, with working-day count and balance shown before sending
- Approving and rejecting leave requests, and allowing employees to cancel their own pending requests.
- Balances per leave type per year
- PDF approval letter that supports Bangla
- HR view of every balance and request
- A REST API with a database, and a web application that works on a phone and by keyboard
- Own profile, notifications inside the application and changing the own password

### Out of scope

Holiday calendar, half days, carry forward, attendance, email, a sign-up screen, adding users in the application, and editing allowances or balances.

## 9. Constraints

| Constraint | Detail |
|---|---|
| Working week | Friday and Saturday are the weekend |
| Time zone | Dates and deadlines are judged in Dhaka time (UTC+6) |
| Language | Names, letters and searches work in Bangla and English |
| Technology | NestJS, Prisma, PostgreSQL, Next.js and Docker |
| Delivery | Plan and design are approved before code starts |

## 10. Acceptance of the business solution

The business accepts the system when each incident can no longer happen:

| Incident | Check |
|---|---|
| I-1 | A request from Thursday to Monday uses 3 days |
| I-2 | A request that starts on the last day of an approved one is refused |
| I-3 | With 3 days left, a request for 4 is refused |
| I-4 | A downloaded letter for an employee with a Bangla name shows the name correctly and contains no `{{` |
