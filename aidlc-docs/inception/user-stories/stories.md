# User Stories: Acme Textiles Leave Management

BMAD agent: Product Manager

Status: Approved

Change 1 (12 December 2026, approved by the learner): profile, notifications and changing the password were added.

Change 2 (13 December 2026, approved by the learner): the profile gained department, joining date, line manager, phone number, photo and a leave summary.

Basis: `requirements.md` and `srs.md`, both approved, and the approved story generation plan. P IDs refer to `personas.md` and E IDs to `epics.md`. Acceptance criteria AC-01 to AC-42 keep their SRS IDs and wording; each appears in exactly one story. Criteria beginning AC-F are taken from the PRD feature named in their ID.

## 1. Story summary

| Story | Title | Epic | Personas | Requirements | Acceptance criteria |
|---|---|---|---|---|---|
| US-01 | Sign in | E-01 | P-1, P-2, P-3 | FR-01 | AC-01, AC-02 |
| US-02 | Reach only what my role permits | E-01 | P-1, P-2, P-3 | FR-15 | AC-03, AC-04, AC-05 |
| US-03 | See a balance that changes only on approval | E-02 | P-1, P-2, P-3 | FR-09 | AC-F02-01, AC-19, AC-20 |
| US-04 | See what a request will use before sending | E-03 | P-1, P-2, P-3 | FR-02, FR-03 | AC-06, AC-07 |
| US-05 | Send a request within my balance | E-03 | P-1, P-2, P-3 | FR-04 | AC-08, AC-09, AC-10 |
| US-06 | Be stopped from overlapping my own leave | E-03 | P-1, P-2, P-3 | FR-06 | AC-12, AC-13, AC-14 |
| US-07 | Be told when the dates are not allowed | E-03 | P-1, P-2, P-3 | FR-07, FR-08, FR-16 | AC-15, AC-16, AC-17, AC-18 |
| US-08 | Cancel my pending request | E-03 | P-1 | FR-11 | AC-29, AC-30, AC-31 |
| US-09 | Decide my team's requests | E-04 | P-2 | FR-10, FR-17 | AC-21, AC-22, AC-23, AC-27, AC-28 |
| US-10 | Decide requests from managers and the HR officer | E-04 | P-2, P-3 | FR-10 | AC-24, AC-25, AC-26 |
| US-11 | Decide safely, even after the start date | E-04 | P-2, P-3 | FR-05, FR-10 | AC-11, AC-39, AC-40, AC-41 |
| US-12 | Download my approval letter | E-05 | P-1, P-2, P-3 | FR-12 | AC-32, AC-33, AC-34, AC-42 |
| US-13 | View everyone's records | E-06 | P-3 | FR-13 | AC-35 |
| US-14 | Page through and filter long lists | E-06 | P-1, P-2, P-3 | FR-14 | AC-F04-01, AC-F04-02, AC-36 |
| US-15 | Search records by name | E-06 | P-2, P-3 | FR-18 | AC-F07-01, AC-37, AC-38 |
| US-16 | See my profile | E-07 | P-1, P-2, P-3 | FR-19 | AC-43 |
| US-17 | Change my password | E-07 | P-1, P-2, P-3 | FR-21 | AC-44, AC-45 |
| US-18 | See my notifications | E-07 | P-1, P-2, P-3 | FR-20 | AC-46, AC-47 |
| US-19 | Keep my profile up to date | E-07 | P-1, P-2, P-3 | FR-22, FR-23 | AC-48 to AC-52 |

## 2. E-01 Sign-in and access

### US-01: Sign in

As a user, I want to sign in with my account, so that I can use the leave system in my own role.

Personas: P-1, P-2, P-3. Requirements: FR-01.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-01 | FR-01 | A seeded account | The user signs in with the right password | They are signed in with their role |
| AC-02 | FR-01 | A seeded account | The password is wrong | The answer is 401 |

### US-02: Reach only what my role permits

As a user, I want every action and record checked against my role, so that nobody can see or change what they are not permitted to.

Personas: P-1, P-2, P-3. Requirements: FR-15.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-03 | FR-15 | No signed-in user | Any protected endpoint is called | The answer is 401 |
| AC-04 | FR-15 | A signed-in employee | They call approve | The answer is 403 |
| AC-05 | FR-15 | A line manager and a request from another team | They open or approve it | The answer is 404 |

## 3. E-02 Leave types and balances

### US-03: See a balance that changes only on approval

As a user, I want my balance for each leave type to change only when a request is approved, so that I can trust the days I have left.

Personas: P-1, P-2, P-3. Requirements: FR-09.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-F02-01 | F-02 | A signed-in user | They open My balances | Their own balance for each of Casual, Sick and Annual leave for the year is shown, and no one else's |
| AC-19 | FR-09 | 10 days left | A request for 3 days is approved | 7 days are left |
| AC-20 | FR-09 | A pending request | It is rejected or cancelled | The balance is unchanged |

## 4. E-03 Leave requests

### US-04: See what a request will use before sending

As a person applying for leave, I want to see the working days and the balance left as soon as I pick the dates, so that a weekend is never counted against me.

Personas: P-1, P-2, P-3. Requirements: FR-02, FR-03.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-06 | FR-02 | A start date on Thursday and an end date on the next Monday | Days are counted | The result is 3 |
| AC-07 | FR-03 | 10 days left and a range of 3 working days | Both dates are picked | The form shows 3 working days and 7 days left, and nothing is saved |

### US-05: Send a request within my balance

As a person applying for leave, I want a request longer than my balance refused, so that I never ask for days I do not have.

Personas: P-1, P-2, P-3. Requirements: FR-04.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-08 | FR-04 | 3 days left | A request for 4 days is sent | It is refused with 422 |
| AC-09 | FR-04 | 3 days left | A request for 3 days is sent | It is saved as pending |
| AC-10 | FR-04 | 5 days left and a pending request for 4 days | A request for 3 other days is sent | It is saved as pending |

### US-06: Be stopped from overlapping my own leave

As a person applying for leave, I want a request that shares a date with my other leave refused, so that the same day is never booked twice.

Personas: P-1, P-2, P-3. Requirements: FR-06.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-12 | FR-06 | An approved request | A new request starts on its last day | It is refused with 409 |
| AC-13 | FR-06 | A pending request | A new request shares a date with it | It is refused with 409 |
| AC-14 | FR-06 | A rejected or cancelled request | A new request uses the same dates | It is saved as pending |

### US-07: Be told when the dates are not allowed

As a person applying for leave, I want dates that are in the past, in the wrong order or across a year end refused, so that I can correct them before anyone decides.

Personas: P-1, P-2, P-3. Requirements: FR-07, FR-08, FR-16.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-15 | FR-07 | Today in Dhaka time | A request starts yesterday | It is refused with 422 naming start_date |
| AC-16 | FR-07 | Today in Dhaka time | A request starts today | The start date is accepted |
| AC-17 | FR-16 | A start date | The end date is earlier | It is refused with 422 naming end_date |
| AC-18 | FR-08 | A range from 28 December to 3 January | It is sent | It is refused with 422, asking for one request for each year |

### US-08: Cancel my pending request

As an employee, I want to cancel my own request while it is pending, so that leave I no longer need is not decided.

Personas: P-1. Requirements: FR-11.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-29 | FR-11 | An employee's pending request | The employee cancels it | It is cancelled |
| AC-30 | FR-11 | An employee's approved or rejected request | The employee cancels it | The answer is 409 |
| AC-31 | FR-11 | A line manager's or the HR officer's own pending request | They call cancel | The answer is 403 |

## 5. E-04 Approval

### US-09: Decide my team's requests

As a line manager, I want to see pending requests first and approve or reject each with a comment in one step, so that my team gets an answer quickly.

Personas: P-2. Requirements: FR-10, FR-17.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-21 | FR-10 | A pending request from the manager's team | The manager approves it with a comment | It is approved and the comment is saved |
| AC-22 | FR-10 | A pending request | The decision maker approves or rejects without a comment | The answer is 422 naming comment |
| AC-23 | FR-10 | A line manager's own pending request | They approve it | The answer is 403 |
| AC-27 | FR-10 | A request already decided or cancelled | The decision maker decides it | The answer is 409 |
| AC-28 | FR-17 | Pending and decided requests | The decision maker opens the list | Pending requests come first, each with a comment box |

### US-10: Decide requests from managers and the HR officer

As the HR officer or the designated line manager, I want to decide the requests assigned to me, so that nobody ever decides their own leave.

Personas: P-2, P-3. Requirements: FR-10.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-24 | FR-10 | A line manager's pending request | The HR officer decides it with a comment | The decision is saved |
| AC-25 | FR-10 | An employee's pending request | The HR officer tries to decide it | The answer is 403 |
| AC-26 | FR-10 | The HR officer's pending request | The designated line manager decides it with a comment | The decision is saved |

### US-11: Decide safely, even after the start date

As a decision maker, I want the balance checked again when I approve, even after the start date has passed, so that no balance ever goes below zero.

Personas: P-2, P-3. Requirements: FR-05, FR-10.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-11 | FR-05 | A pending request for more days than are now left | The decision maker approves it | The answer is 409, and the request and balance are unchanged |
| AC-39 | FR-10 | A pending request whose start date has passed, with enough balance | The decision maker approves it with a comment | It is approved and the balance is reduced |
| AC-40 | FR-05 | A pending request whose start date has passed, without enough balance | The decision maker approves it | The answer is 409, and the request and balance are unchanged |
| AC-41 | FR-10 | A pending request whose start date has passed | The decision maker rejects it with a comment | It is rejected and the balance is unchanged |

## 6. E-05 Approval letter

### US-12: Download my approval letter

As a person whose leave was approved, I want to download a complete letter with my name printed correctly, so that I have proper proof of my leave.

Personas: P-1, P-2, P-3. Requirements: FR-12.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-32 | FR-12 | An approved request from a person with a Bangla name | The requester downloads the letter | A PDF shows the name correctly |
| AC-33 | FR-12 | Any approved request | The letter is produced | It contains no {{ placeholder |
| AC-34 | FR-12 | A request that is not approved | The letter is asked for | The answer is 409 |
| AC-42 | FR-12 | An approved request | The requester downloads the letter | It shows the employee name, leave type, start date, end date, number of working days and approval date |

## 7. E-06 Records and search

### US-13: View everyone's records

As the HR officer, I want to see every employee's balances and requests, so that I no longer retype slips into a spreadsheet.

Personas: P-3. Requirements: FR-13.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-35 | FR-13 | Any employee's records | The HR officer opens them | They are shown, with no way to edit them |

### US-14: Page through and filter long lists

As a user, I want long lists paged, sorted and filtered, so that I can find the requests I am looking for.

Personas: P-1, P-2, P-3. Requirements: FR-14.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-F04-01 | F-04 | A signed-in user who has sent requests | They open My requests | Their own requests are listed, each with its status, and no one else's |
| AC-F04-02 | F-04 | A signed-in user with requests in different statuses | They filter My requests by a status and sort it | Only their own requests with that status are shown, in the chosen order |
| AC-36 | FR-14 | More requests than one page holds | A page is asked for with a status filter | Only that page of requests with that status is returned |

### US-15: Search records by name

As a line manager or the HR officer, I want to search by name in Bangla or English among the people I may see, so that I can find one person's records.

Personas: P-2, P-3. Requirements: FR-18.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-F07-01 | F-07 | A signed-in line manager | They open their team records | The leave requests and balances of the employees in their own team are listed, and no record of another team is shown |
| AC-37 | FR-18 | An employee with a Bangla name | A user who may see them searches that name | Their records are found |
| AC-38 | FR-18 | A line manager | They search for a person outside their team | No records are returned |

## E-07 Account and notifications

### US-16: See my profile

As a user, I want to see my name, email and role, so that I know which account I am using.

Personas: P-1, P-2, P-3. Requirements: FR-19.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-43 | FR-19 | A signed-in user | They open their profile | Their name, email and role are shown |

### US-17: Change my password

As a user, I want to change my password, so that only I know it.

Personas: P-1, P-2, P-3. Requirements: FR-21.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-44 | FR-21 | A signed-in user | They change the password with the current one | Only the new password signs them in |
| AC-45 | FR-21 | A signed-in user | The current password is wrong, or the new one breaks BR-13 | The answer is 422 naming the field, and the password is unchanged |

### US-18: See my notifications

As a user, I want to see decisions and waiting requests in one place, so that I do not miss them.

Personas: P-1, P-2, P-3. Requirements: FR-20.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-46 | FR-20 | A decided request of the user | They open notifications | The decision, who made it and the comment are shown |
| AC-47 | FR-20 | A pending request the user may decide | They open notifications | The number of waiting requests is shown |

### US-19: Keep my profile up to date

As a user, I want to see my work details and keep my phone number and photo, so that my account is complete.

Personas: P-1, P-2, P-3. Requirements: FR-22, FR-23.

| AC | Requirement | Given | When | Then |
|---|---|---|---|---|
| AC-48 | FR-22 | A signed-in user | They open their profile | Department, joining date, line manager, balance and request numbers are shown |
| AC-49 | FR-23 | A signed-in user | They save a phone number | It is shown on their profile |
| AC-50 | FR-23 | A signed-in user | They save a value that is not a phone number | The answer is 422 naming phone |
| AC-51 | FR-23 | A signed-in user | They choose a PNG or JPEG picture | It is kept and shown only to them |
| AC-52 | FR-23 | A signed-in user | They send a file that is not a small picture | The answer is 422 and nothing changes |

## 8. Requirement traceability

| Requirement | Stories |
|---|---|
| FR-01 | US-01 |
| FR-02 | US-04 |
| FR-03 | US-04 |
| FR-04 | US-05 |
| FR-05 | US-11 |
| FR-06 | US-06 |
| FR-07 | US-07 |
| FR-08 | US-07 |
| FR-09 | US-03 |
| FR-10 | US-09, US-10, US-11 |
| FR-11 | US-08 |
| FR-12 | US-12 |
| FR-13 | US-13 |
| FR-14 | US-14 |
| FR-15 | US-02 |
| FR-16 | US-07 |
| FR-17 | US-09 |
| FR-18 | US-15 |
| FR-19 | US-16 |
| FR-20 | US-18 |
| FR-21 | US-17 |
| FR-22 | US-19 |
| FR-23 | US-19 |

## 9. Incident coverage

| Incident | Stories | Acceptance criteria |
|---|---|---|
| I-1 Weekend counted as leave | US-04 | AC-06, AC-07 |
| I-2 Overlapping approvals | US-06 | AC-12, AC-13 |
| I-3 More days approved than left | US-05, US-11 | AC-08, AC-11 |
| I-4 Letter showing a placeholder | US-12 | AC-32, AC-33 |

## 10. PRD feature traceability

| PRD feature | Stories | Acceptance criteria |
|---|---|---|
| F-01 Sign in | US-01, US-02 | AC-01 to AC-05 |
| F-02 My balances | US-03 | AC-F02-01, AC-19, AC-20 |
| F-03 Apply for leave | US-04, US-05, US-06, US-07 | AC-06 to AC-10, AC-12 to AC-18 |
| F-04 My requests | US-14 | AC-F04-01, AC-F04-02, AC-36 |
| F-05 Cancel a pending request | US-08 | AC-29 to AC-31 |
| F-06 Decide requests | US-09, US-10, US-11 | AC-11, AC-21 to AC-28, AC-39 to AC-41 |
| F-07 Team records | US-02, US-15 | AC-F07-01, AC-05, AC-37, AC-38 |
| F-08 All records | US-13, US-15 | AC-35, AC-37 |
| F-09 Approval letter | US-12 | AC-32 to AC-34, AC-42 |
| F-10 Profile | US-16, US-19 | AC-43, AC-48 to AC-52 |
| F-11 Notifications | US-18 | AC-46, AC-47 |
| F-12 Change password | US-17 | AC-44, AC-45 |
