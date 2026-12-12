# QA Checkpoints: Acme Textiles Leave Management

BMAD agent: Analyst

Status: Approved

Change 1 (12 December 2026, approved by the learner): profile, notifications and changing the password were added.

Change 2 (13 December 2026, approved by the learner): the profile gained department, joining date, line manager, phone number, photo and a leave summary.

Basis: `stories.md` and `srs.md`, both approved. Every acceptance criterion has a checkpoint. Together the checkpoints form the regression suite, run by one command before each push.

## 1. How to read this

| Item | Meaning |
|---|---|
| Unit | Tests a business rule in code, without database or network |
| API | Calls the endpoint and checks the status code and body |
| UI | Runs the flow in a real browser |
| Manual | Checked by a person |
| Test name | The automated test carries this name |
| Pass | The expected result happens; anything else is a fail |

## 2. E-01 Sign-in and access

| QA | Criterion | Story | Level | Test name | Given and when | Expected result | Test data |
|---|---|---|---|---|---|---|---|
| QA-01 | AC-01 | US-01 | API, UI | signs in with the right password | Given: A seeded account. When: The user signs in with the right password | They are signed in with their role | Seeded employee, correct password: signed in as Employee |
| QA-02 | AC-02 | US-01 | API, UI | rejects a wrong password | Given: A seeded account. When: The password is wrong | The answer is 401 | Seeded employee, wrong password: 401 |
| QA-03 | AC-03 | US-02 | API | rejects a call without sign-in | Given: No signed-in user. When: Any protected endpoint is called | The answer is 401 | Each protected endpoint with no session: 401 |
| QA-04 | AC-04 | US-02 | API | forbids an employee from approving | Given: A signed-in employee. When: They call approve | The answer is 403 | Employee calls approve on any request: 403 |
| QA-05 | AC-05 | US-02 | API | hides another team's request | Given: A line manager and a request from another team. When: They open or approve it | The answer is 404 | Manager of team B opens and approves a team A request: 404 both times |

## 3. E-02 Leave types and balances

| QA | Criterion | Story | Level | Test name | Given and when | Expected result | Test data |
|---|---|---|---|---|---|---|---|
| QA-06 | AC-F02-01 | US-03 | API, UI | shows my own balances | Given: A signed-in user. When: They open My balances | Their own balance for each of Casual, Sick and Annual leave for the year is shown, and no one else's | Employee opens My balances: Casual, Sick and Annual, own figures only |
| QA-07 | AC-19 | US-03 | Unit, API | reduces the balance when a request is approved | Given: 10 days left. When: A request for 3 days is approved | 7 days are left | 10 left, approve 3: 7 left |
| QA-08 | AC-20 | US-03 | Unit, API | keeps the balance when a request is rejected or cancelled | Given: A pending request. When: It is rejected or cancelled | The balance is unchanged | 10 left, reject one and cancel another: still 10 |

## 4. E-03 Leave requests

| QA | Criterion | Story | Level | Test name | Given and when | Expected result | Test data |
|---|---|---|---|---|---|---|---|
| QA-09 | AC-06 | US-04 | Unit | counts Thursday to Monday as 3 working days | Given: A start date on Thursday and an end date on the next Monday. When: Days are counted | The result is 3 | Thu to Mon: 3 (not 5). Fri to Sat: 0 |
| QA-10 | AC-07 | US-04 | API, UI | shows working days and balance left before sending | Given: 10 days left and a range of 3 working days. When: Both dates are picked | The form shows 3 working days and 7 days left, and nothing is saved | 10 left, Sun to Tue: 3 working days, 7 left; no request saved |
| QA-11 | AC-08 | US-05 | Unit, API, UI | rejects leave longer than the balance | Given: 3 days left. When: A request for 4 days is sent | It is refused with 422 | 3 left, ask 4: 422 |
| QA-12 | AC-09 | US-05 | Unit, API | accepts leave equal to the balance | Given: 3 days left. When: A request for 3 days is sent | It is saved as pending | 3 left, ask 3: 201, pending |
| QA-13 | AC-10 | US-05 | API | ignores pending requests when checking the balance | Given: 5 days left and a pending request for 4 days. When: A request for 3 other days is sent | It is saved as pending | 5 left, 4 pending, ask 3 on other days: 201 |
| QA-14 | AC-12 | US-06 | Unit, API | rejects a request starting on the last day of an approved one | Given: An approved request. When: A new request starts on its last day | It is refused with 409 | Approved Sun to Tue; new request starting that Tue: 409 |
| QA-15 | AC-13 | US-06 | Unit, API | rejects a request overlapping a pending one | Given: A pending request. When: A new request shares a date with it | It is refused with 409 | Pending Sun to Tue; new request Mon to Wed: 409 |
| QA-16 | AC-14 | US-06 | Unit, API | allows the dates of a rejected or cancelled request | Given: A rejected or cancelled request. When: A new request uses the same dates | It is saved as pending | Same dates as a rejected one, then as a cancelled one: 201 both times |
| QA-17 | AC-15 | US-07 | Unit, API | rejects a start date before today in Dhaka | Given: Today in Dhaka time. When: A request starts yesterday | It is refused with 422 naming start_date | Start yesterday: 422 naming start_date. Include a time after midnight in Dhaka but before midnight in UTC |
| QA-18 | AC-16 | US-07 | Unit, API | accepts a request starting today | Given: Today in Dhaka time. When: A request starts today | The start date is accepted | Start today in Dhaka: no start_date error |
| QA-19 | AC-17 | US-07 | Unit, API, UI | rejects an end date before the start date | Given: A start date. When: The end date is earlier | It is refused with 422 naming end_date | End one day before start: 422 naming end_date, message beside the field |
| QA-20 | AC-18 | US-07 | Unit, API | rejects a request that crosses the year end | Given: A range from 28 December to 3 January. When: It is sent | It is refused with 422, asking for one request for each year | 28 December to 3 January: 422 asking for one request for each year |
| QA-21 | AC-29 | US-08 | API, UI | lets an employee cancel a pending request | Given: An employee's pending request. When: The employee cancels it | It is cancelled | Employee cancels own pending request: cancelled |
| QA-22 | AC-30 | US-08 | Unit, API | refuses to cancel a decided request | Given: An employee's approved or rejected request. When: The employee cancels it | The answer is 409 | Cancel an approved and a rejected request: 409 each |
| QA-23 | AC-31 | US-08 | API | forbids managers and the HR officer from cancelling | Given: A line manager's or the HR officer's own pending request. When: They call cancel | The answer is 403 | Manager, then HR officer, cancels own pending request: 403 each |

## 5. E-04 Approval

| QA | Criterion | Story | Level | Test name | Given and when | Expected result | Test data |
|---|---|---|---|---|---|---|---|
| QA-24 | AC-21 | US-09 | API, UI | approves a team request with a comment | Given: A pending request from the manager's team. When: The manager approves it with a comment | It is approved and the comment is saved | Manager approves a team request with a Bangla comment: approved, comment saved as typed |
| QA-25 | AC-22 | US-09 | API, UI | requires a comment to approve or reject | Given: A pending request. When: The decision maker approves or rejects without a comment | The answer is 422 naming comment | Empty and blank comment, for both actions: 422 naming comment |
| QA-26 | AC-23 | US-09 | Unit, API | forbids deciding your own request | Given: A line manager's own pending request. When: They approve it | The answer is 403 | Manager approves their own request: 403 |
| QA-27 | AC-27 | US-09 | Unit, API | refuses to decide a request that is no longer pending | Given: A request already decided or cancelled. When: The decision maker decides it | The answer is 409 | Decide an approved, a rejected and a cancelled request: 409 each |
| QA-28 | AC-28 | US-09 | UI | shows pending requests first with a comment box | Given: Pending and decided requests. When: The decision maker opens the list | Pending requests come first, each with a comment box | One pending and one older decided request: pending is first and has a comment box |
| QA-29 | AC-24 | US-10 | API | lets the HR officer decide a line manager's request | Given: A line manager's pending request. When: The HR officer decides it with a comment | The decision is saved | HR officer approves a manager's request with a comment: 200 |
| QA-30 | AC-25 | US-10 | Unit, API | forbids the HR officer from deciding an employee's request | Given: An employee's pending request. When: The HR officer tries to decide it | The answer is 403 | HR officer approves an employee's request: 403 |
| QA-31 | AC-26 | US-10 | API | lets the designated manager decide the HR officer's request | Given: The HR officer's pending request. When: The designated line manager decides it with a comment | The decision is saved | Designated manager approves with a comment: 200. Any other manager: 404 |
| QA-32 | AC-11 | US-11 | Unit, API | refuses an approval that would take the balance below zero | Given: A pending request for more days than are now left. When: The decision maker approves it | The answer is 409, and the request and balance are unchanged | 5 left, two pending requests of 4; approve both: second answers 409, balance stays 1 |
| QA-33 | AC-39 | US-11 | Unit, API | approves a pending request after its start date has passed | Given: A pending request whose start date has passed, with enough balance. When: The decision maker approves it with a comment | It is approved and the balance is reduced | Pending request with a past start date and enough balance: approved, balance reduced |
| QA-34 | AC-40 | US-11 | Unit, API | refuses a late approval without enough balance | Given: A pending request whose start date has passed, without enough balance. When: The decision maker approves it | The answer is 409, and the request and balance are unchanged | Past start date, balance too low: 409, nothing changes |
| QA-35 | AC-41 | US-11 | Unit, API | rejects a pending request after its start date has passed | Given: A pending request whose start date has passed. When: The decision maker rejects it with a comment | It is rejected and the balance is unchanged | Past start date, reject with a comment: rejected, balance unchanged |

## 6. E-05 Approval letter

| QA | Criterion | Story | Level | Test name | Given and when | Expected result | Test data |
|---|---|---|---|---|---|---|---|
| QA-36 | AC-32 | US-12 | API, UI | prints a Bangla name correctly in the letter | Given: An approved request from a person with a Bangla name. When: The requester downloads the letter | A PDF shows the name correctly | Requester রহিমা বেগম: download, check the text and look at the letter once by eye |
| QA-37 | AC-33 | US-12 | Unit, API | never leaves a placeholder in the letter | Given: Any approved request. When: The letter is produced | It contains no {{ placeholder | Bangla and English names, and a missing value: no PDF text contains {{ |
| QA-38 | AC-34 | US-12 | API | refuses a letter for a request that is not approved | Given: A request that is not approved. When: The letter is asked for | The answer is 409 | Pending, rejected and cancelled requests: 409 each |
| QA-39 | AC-42 | US-12 | Unit, API | shows the six approved items in the letter | Given: An approved request. When: The requester downloads the letter | It shows the employee name, leave type, start date, end date, number of working days and approval date | Letter text holds employee name, leave type, start date, end date, working days and approval date |

## 7. E-06 Records and search

| QA | Criterion | Story | Level | Test name | Given and when | Expected result | Test data |
|---|---|---|---|---|---|---|---|
| QA-40 | AC-35 | US-13 | API, UI | shows the HR officer every record without editing | Given: Any employee's records. When: The HR officer opens them | They are shown, with no way to edit them | HR officer opens an employee from any team: shown; no edit control or edit endpoint |
| QA-41 | AC-F04-01 | US-14 | API, UI | lists my own requests with their status | Given: A signed-in user who has sent requests. When: They open My requests | Their own requests are listed, each with its status, and no one else's | Two users with requests: each sees only their own, with status |
| QA-42 | AC-F04-02 | US-14 | API, UI | filters and sorts my requests | Given: A signed-in user with requests in different statuses. When: They filter My requests by a status and sort it | Only their own requests with that status are shown, in the chosen order | Filter approved, sort by start date: only own approved requests, in order |
| QA-43 | AC-36 | US-14 | API | pages requests with a status filter | Given: More requests than one page holds. When: A page is asked for with a status filter | Only that page of requests with that status is returned | More than one page of pending and approved requests; page 2, status pending: only pending, second page |
| QA-44 | AC-F07-01 | US-15 | API, UI | shows a manager only their team's records | Given: A signed-in line manager. When: They open their team records | The leave requests and balances of the employees in their own team are listed, and no record of another team is shown | Manager opens team records: own team's requests and balances; nobody from another team |
| QA-45 | AC-37 | US-15 | API, UI | finds an employee by a Bangla name | Given: An employee with a Bangla name. When: A user who may see them searches that name | Their records are found | Search রহিমা, then an English name: matching records only |
| QA-46 | AC-38 | US-15 | API | does not find people outside the manager's team | Given: A line manager. When: They search for a person outside their team | No records are returned | Manager searches a name from another team: empty list |

## 8. User experience checkpoints

| QA | Requirement | Level | Test name | Check | Expected result |
|---|---|---|---|---|---|
| QA-47 | UX-01 | UI | shows errors beside the field and keeps what was typed | Send the apply form with an end date before the start date | The message "The end date must be on or after the start date." is beside the end date, and every typed value is still there |
| QA-48 | UX-02 | UI | tells the user what to do when a list is empty | Open My requests as a user with no requests, and every other list while empty | Each says what to do next, for example "No requests yet. Apply for leave." |
| QA-49 | UX-03 | UI | works on a phone-sized screen | Run applying, deciding, cancelling and downloading at 375 pixels wide | Every step can be completed with no sideways scrolling |
| QA-50 | UX-03 | UI | works with the keyboard alone | Run the same flows using only the keyboard | Every control is reachable, the focus is visible and every step can be completed |
| QA-51 | UX-04 | Manual | uses real labels and one style | Look through every page | Every field has a real label, the style is the same, and there is no filler text, random gradient or emoji used as an icon |

## 9. Endpoint checkpoints

| QA | Endpoint | Good input | Bad input |
|---|---|---|---|
| QA-52 | POST /auth/login | Right password: 200 | Wrong password: 401; missing field: 422 |
| QA-53 | POST /auth/logout | Signed in: 204 | Not signed in: 401 |
| QA-54 | GET /auth/me | Signed in: 200 with the role | Not signed in: 401 |
| QA-55 | GET /leave-types | Signed in: 200 with three types | Not signed in: 401 |
| QA-56 | GET /balances | Signed in: 200 | Not signed in: 401; invalid page: 422 |
| QA-57 | POST /leave-requests/preview | Valid dates: 200 | No end date: 422 naming end_date |
| QA-58 | POST /leave-requests | Valid request: 201 | No end date: 422 naming end_date; overlap: 409 |
| QA-59 | GET /leave-requests | Signed in: 200 | Invalid status filter: 422 |
| QA-60 | GET /leave-requests/{id} | Own request: 200 | Another person's request, as an employee: 404 |
| QA-61 | POST /leave-requests/{id}/approve | Decision maker with comment: 200 | No comment: 422; employee: 403; other team: 404 |
| QA-62 | POST /leave-requests/{id}/reject | Decision maker with comment: 200 | No comment: 422; already decided: 409 |
| QA-63 | POST /leave-requests/{id}/cancel | Employee, own pending: 200 | Already approved: 409; line manager: 403 |
| QA-64 | GET /leave-requests/{id}/letter | Own approved request: 200, a PDF | Pending request: 409; another employee: 404 |

## 10. Incident checkpoints

| Incident | Criteria | Checkpoints |
|---|---|---|
| I-1 Weekend counted as leave | AC-06, AC-07 | QA-09, QA-10 |
| I-2 Overlapping approvals | AC-12, AC-13 | QA-14, QA-15 |
| I-3 More days approved than left | AC-08, AC-11 | QA-11, QA-32 |
| I-4 Letter showing a placeholder | AC-32, AC-33 | QA-36, QA-37 |

## 11. E-07 Account and notifications

| QA | Criterion | Story | Level | Test name | Given and when | Expected result | Test data |
|---|---|---|---|---|---|---|---|
| QA-65 | AC-43 | US-16 | UI | shows my profile | Given: A signed-in user. When: They open their profile | Their name, email and role are shown | Seeded employee: own email and Employee |
| QA-66 | AC-44 | US-17 | API, UI | changes my password only with the current one | Given: A signed-in user. When: They change the password with the current one | Only the new password signs them in | Change, sign in with both, then change back |
| QA-67 | AC-45 | US-17 | API | refuses a wrong or weak password change | Given: A signed-in user. When: The current password is wrong, or the new one breaks BR-13 | The answer is 422 naming the field, and the password is unchanged | Nothing, wrong, short, over 72 bytes, same as before |
| QA-68 | AC-46 | US-18 | UI | shows the decisions on my requests as notifications | Given: A decided request of the user. When: They open notifications | The decision, who made it and the comment are shown | Seeded approved request with a Bangla comment |
| QA-69 | AC-47 | US-18 | UI | shows what waits for me as notifications | Given: A pending request the user may decide. When: They open notifications | The number of waiting requests is shown | Line manager with a pending team request |
| QA-70 | POST /auth/password | US-17 | API | POST /auth/password good and bad input | Right current password, then nothing | 204, then 422 | A seeded account |
| QA-71 | AC-48 | US-19 | UI | shows my work details and leave summary | Given: A signed-in user. When: They open their profile | Department, joining date, line manager, balance and request numbers are shown | Seeded employee: Sewing, Karim Uddin, balance and counts |
| QA-72 | AC-49 | US-19 | API, UI | saves my own phone number | Given: A signed-in user. When: They save a phone number | It is shown on their profile | English, international and Bangla digits |
| QA-73 | AC-50 | US-19 | API | refuses a phone number that is not one | Given: A signed-in user. When: They save a value that is not a phone number | The answer is 422 naming phone | Letters, too short, too long, not text |
| QA-74 | AC-51 | US-19 | API, UI | keeps my photo and shows it only to me | Given: A signed-in user. When: They choose a PNG or JPEG picture | It is kept and shown only to them | A PNG, then a JPEG; another user sees none |
| QA-75 | AC-52 | US-19 | API | refuses a file that is not a small picture | Given: A signed-in user. When: They send a file that is not a small picture | The answer is 422 and nothing changes | A text file, an empty file, over 1 MB |
| QA-76 | GET /profile | US-19 | API | GET /profile good and bad input | Signed in | 200, then 401 | A seeded account |
| QA-77 | POST /profile | US-19 | API | POST /profile good and bad input | A number, then a word | 200, then 422 | A seeded account |
| QA-78 | GET /profile/photo | US-19 | API | GET /profile/photo good and bad input | With and without a photo | 200, then 404 | A seeded account |
| QA-79 | POST /profile/photo | US-19 | API | POST /profile/photo good and bad input | A picture, then JSON | 204, then 422 | A seeded account |
