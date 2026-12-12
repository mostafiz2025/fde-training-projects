# Requirements: Acme Textiles Leave Management

BMAD agent: Analyst

Status: Approved

Change 1 (12 December 2026, approved by the learner): profile, notifications and changing the password were added.

Change 2 (13 December 2026, approved by the learner): the profile gained department, joining date, line manager, phone number, photo and a leave summary.

## 1. Intent analysis

| Item | Finding |
|---|---|
| User request | Build the leave system for Acme Textiles: a REST API with a database, plus a web page for the leave flows |
| Request type | New project |
| Scope estimate | System-wide: API, database and web application |
| Complexity estimate | Moderate: few screens, but strict rules on days, balances, overlaps and access |
| Requirements depth | Standard |

Sources used in this document:

- **Brief**: the Project 1 question paper
- **Common**: the HR module instructions for every project
- **Assessment**: the assessment dos and don'ts
- **Q1 to Q13**: `requirement-verification-questions.md`
- **C1 to C3**: `requirement-clarification-questions.md`
- **Stack**: the learner's stack choice, recorded in `audit.md`

## 2. Business problem

Acme Textiles is a garment factory with 120 employees, eight line managers and one HR officer. An employee fills in a paper slip, the manager signs it, and every Friday the HR officer types the slips into a spreadsheet that holds everyone's balance. Many employees write their names in Bangla.

The managing director wants a small system to replace the slips and the spreadsheet: employees apply, managers decide, HR can trust every balance, and an approved request gives the employee a proper letter.

| Incident | What went wrong | Requirements that prevent it |
|---|---|---|
| I-1 | The spreadsheet counted a weekend as leave, so an employee lost three days instead of one | FR-02, FR-03 |
| I-2 | A manager approved two requests that overlapped by a day | FR-06 |
| I-3 | A manager approved four days for someone who had only three left | FR-04, FR-05 |
| I-4 | An approval letter went out beginning "Dear {{name}}" | FR-12 |

## 3. Users and permissions

There are three roles. All three can apply for their own leave, see their own balances and requests and download their own approval letter. Only an employee can cancel their own request, and only while it is pending (Brief, C1). Nobody decides their own request.

| Role | Can also see | Can decide | Can cancel | Cannot |
|---|---|---|---|---|
| Employee | Nothing more | Nothing | Own request while pending | See anyone else's records; cancel after approval or rejection |
| Line manager | Their team's records | Requests from their own team | Nothing | See or decide another team's requests; cancel a request |
| HR officer | Every employee's balances and requests (Q7) | Requests from line managers (Q6, C1) | Nothing | Cancel a request, including their own; decide any other person's request; change allowances or balances by hand. Apart from applying for own leave and deciding line managers' requests, access is view only (C1) |

Who decides each request:

| Requester | Decided by | Source |
|---|---|---|
| Employee | Their line manager | Brief |
| Line manager | The HR officer | Q6, C1 |
| HR officer | The designated line manager: one line manager set in the seed data as the HR officer's manager | C2 |

The HR officer belongs to the designated line manager's team. That manager therefore sees the HR officer's records and decides the HR officer's requests in the same way as for any team member. The HR officer in turn decides that manager's requests.

The HR officer's view of every record is the one exception to the common rule that each user sees only their own records and a manager only their team's (Q7).

## 4. Functional requirements

### Sign-in and access

| ID | Requirement | Source |
|---|---|---|
| FR-01 | Users sign in with an account created by seed data. There is no sign-up screen. | Common, Q8 |
| FR-15 | Every route checks the role and the record on the server. A request without sign-in answers 401. An action the role does not allow, such as an employee calling the approve endpoint, answers 403. A record the user may not see, including another team's request, answers 404. | Brief, Common |

### Applying for leave

| ID | Requirement | Source |
|---|---|---|
| FR-02 | Only working days are counted. Friday and Saturday are the weekend. Thursday to Monday is 3 working days. | Brief, Common |
| FR-03 | An employee applies with a leave type, a start date, an end date and a reason. As soon as both dates are picked, and before sending, the form shows the working days used and the balance left, for example "3 working days · 7 days left after this". | Brief |
| FR-04 | A request that needs more working days than the balance for its leave type and year is refused when it is sent. The balance counts approved leave only; pending requests do not reduce it. Example: with 7 days left, a request for 8 is refused. | Brief, Q3, C3 |
| FR-05 | The balance is checked again at approval. An approval that would take the balance below zero is refused and the balance stays unchanged. | Brief, Q3, C3 |
| FR-06 | A request that shares any date with the same person's pending or approved request is refused, including one that starts on the last day of an approved request. Rejected and cancelled requests do not block. | Brief, Q4 |
| FR-07 | For every leave type, the start date must not be before today in Dhaka time. | Common, Q5 |
| FR-16 | The end date must be on or after the start date. | Brief |
| FR-08 | A request that starts in one year and ends in the next is refused, and the employee is asked to send one request for each year. | Brief, Q1 |

### Balances

| ID | Requirement | Source |
|---|---|---|
| FR-09 | Each employee has a balance per leave type per year. The leave types are Casual, Sick and Annual. Their initial configured yearly allowances are 10, 14 and 15 days: values selected for this assessment, not universal legal requirements or mandatory company policy. A balance changes only when a request is approved, and never goes below zero. | Brief, Q2 |

### Deciding and cancelling

| ID | Requirement | Source |
|---|---|---|
| FR-10 | The person named in section 3 approves or rejects a pending request, and must add a comment in both cases. Nobody decides their own request. | Brief, Q6, Q9, C1, C2 |
| FR-17 | A person who decides requests sees the pending ones first and decides each in a single step, with the comment box beside it. | Brief |
| FR-11 | An employee can cancel their own request while it is pending, and not after it is approved or rejected. Line managers and the HR officer have no cancel action. | Brief, C1 |

### Approval letter

| ID | Requirement | Source |
|---|---|---|
| FR-12 | An approved request becomes a letter made from a template, which the requester can download as a PDF with an embedded Bangla font. A Bangla name prints correctly. No letter ever shows an unfilled `{{...}}` placeholder. | Brief, Q10 |

### HR view, lists and search

| ID | Requirement | Source |
|---|---|---|
| FR-13 | The HR officer can see every employee's balances and requests. Allowances and balances cannot be edited in the application. | Brief, Q7, C1 |
| FR-14 | Lists that can grow are paged and can be sorted and filtered, for example by status. | Common |
| FR-18 | Lists that show other people's requests or balances can be searched by employee name, in Bangla or English. | Common |

### Account and notifications

| ID | Requirement | Source |
|---|---|---|
| FR-19 | A signed-in user can see their own name, email and role on a profile page. | Change 1 |
| FR-20 | A notifications page shows the decisions on the user's own requests, and tells a decision maker how many requests wait. It is read from the requests; nothing extra is stored, and no email is sent. | Change 1 |
| FR-21 | A signed-in user can change their own password by giving the current one. The new password has at least 8 characters, is at most 72 bytes and differs from the current one. | Change 1 |
| FR-22 | The profile also shows the department, joining date, line manager, leave balance and the number of pending, approved and rejected requests. Department and joining date come from seed data. | Change 2 |
| FR-23 | A user can save or remove their own phone number, and choose their own photo: PNG or JPEG, at most 1 MB. Only they can see the photo. | Change 2 |

## 5. User experience requirements

| ID | Requirement | Source |
|---|---|---|
| UX-01 | An error appears beside the field that caused it, in plain words, and the form keeps what was typed. Example: "The end date must be on or after the start date." | Brief |
| UX-02 | An empty list says what to do next. Example: "No requests yet. Apply for leave." | Brief |
| UX-03 | Every page works on a phone-sized screen and with the keyboard alone. | Brief, Common |
| UX-04 | Screens use real labels and one consistent style, with no filler text, random gradients or emoji used as icons. | Common |

## 6. Non-functional requirements

| ID | Requirement | Source |
|---|---|---|
| NFR-01 | The back end is a REST API built with NestJS. A committed OpenAPI file, at most four folders deep, matches every endpoint. | Common, Stack |
| NFR-02 | The web application is built with Next.js. | Brief, Stack |
| NFR-03 | Data is stored in PostgreSQL through Prisma, and the SRS states why. Migrations create the schema, and invented seed data with all three roles lets the application be tried at once. | Common, Stack |
| NFR-04 | `docker compose up` builds and starts the whole system. Every Dockerfile has a `.dockerignore` beside it that covers `.git` and `.env`. | Common, Stack |
| NFR-05 | Dates and deadlines are judged in Dhaka time (UTC+6). Times are stored in UTC and shown in Dhaka time. | Common |
| NFR-06 | Names, letters and searches work in Bangla and English, from saving to printing. | Brief, Common |
| NFR-07 | Every input is checked on the server. A bad input answers 422 naming the bad fields. Errors use 401, 403, 404, 409 or 422 as appropriate, never a crash or a stack trace. | Common |
| NFR-08 | Passwords are stored hashed. No password, key, token or `.env` file is ever committed, and `.env.example` lists every setting. | Common |
| NFR-09 | Logs never hold passwords, tokens or personal data. | Common |
| NFR-10 | Packages have no known high or critical security holes, and lock files are committed. | Common |
| NFR-11 | Every acceptance criterion, business rule and edge case has a test named after it. Unit tests cover business rules without database or network. API tests call each endpoint with good and bad input and check status and body. Browser tests in their own folder cover the main flows. | Common |
| NFR-12 | One command runs every test and writes a coverage report for each part. Every fixed bug gets a test that would have caught it. | Common |
| NFR-13 | Linters report no errors or warnings, and no linter rule is switched off. Each function has a complexity of 15 or less, and less than 5% of the code is duplicated. | Common, Assessment |

## 7. Delivery requirements

| ID | Requirement | Source |
|---|---|---|
| DR-01 | The BRD, PRD, SRS, personas, epics, user stories with Given / When / Then criteria (at least 5 stories) and QA checkpoints are kept as Markdown and Excel files in `aidlc-docs/`, written by BMAD agents, each business document naming its agent. | Common |
| DR-02 | An architecture diagram and an ERD are kept in `aidlc-docs/inception/application-design/`. Code starts only after the plan and design are approved. | Common |
| DR-03 | `aidlc-docs/aidlc-state.md` and `audit.md` stay current, `_bmad/` is committed, and no template line is left unfilled. | Common |
| DR-04 | `README.md` has at least 150 words and Setup, Usage and Test headings with exact commands. `SUBMISSION.md` at the root is filled in. | Common |
| DR-05 | The GitHub repository is public until results are out. Commits are small, start with feat, fix, refactor, docs, test or chore, and name no AI tool as co-author. | Common, Assessment |
| DR-06 | `.gitignore` covers `.env` and every AI tool folder. No document beyond the ones the assignment lists is added. | Common |

## 8. Out of scope

Holiday calendar, half days, carry forward, attendance and email (Brief). Sign-up screen and adding users in the application (Q8). Editing allowances or balances (Q7, C1).

## 9. Extension rules

The AI-DLC security, resiliency and property-based testing extensions are not applied (Q11, Q12, Q13). The security requirements above come from the assignment and still apply.

## 10. Summary

Employees apply for Casual, Sick or Annual leave and see the working days before sending. The system refuses requests that exceed the balance, overlap another request, start in the past, end before they start or cross a year end. Line managers decide their team's requests with a comment, the HR officer decides line managers' requests, and the designated line manager decides the HR officer's. An approved request gives a PDF letter that prints Bangla correctly and never shows a placeholder.
