# User Stories: Acme Blooms Leads & Pipeline CRM

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` (FR1 to FR17, NFR1 to NFR10) from Requirements Analysis.
- [Q1] Stories are grouped by workflow. [Q2] Priorities: all brief capabilities and platform stories are Must Have; lead editing and edit history are Should Have.
- team-practices: tests are named after business-rule cases, shown in backticks at the end of each criterion.

Format: As a persona, I want a goal, so that a benefit. Criteria use Given / When / Then. INVEST is checked per story: each story stands alone, has value, is small enough for one test group, and is testable through its criteria.

## US1. Sign in and roles

### US1.1 Log in

**As a** user, **I want to** log in with my email and password, **so that** I see only what my role allows.

- **Priority:** Must Have
- **Traces to:** FR1, NFR1
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC1.1.1:** **Given** a seeded user, **when** they post the right email and password, **then** they receive a token (valid 8 hours) and their role (`login_valid`).
- **AC1.1.2:** **Given** a seeded user, **when** they post a wrong password, **then** the answer is 401 and no token (`login_wrong_password`).

### US1.2 Owner-only user list

**As an** owner, **I want to** list the users, **so that** I can pick a salesperson for a lead.

- **Priority:** Must Have
- **Traces to:** FR14
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC1.2.1:** **Given** the owner is logged in, **when** they ask for the users, **then** they receive them without password fields (`users_owner_ok`).
- **AC1.2.2:** **Given** a salesperson is logged in, **when** they ask for the users, **then** the answer is 403 (`users_salesperson_forbidden`).

### US1.3 Own leads only

**As a** salesperson, **I want to** see only my own leads, **so that** my colleagues' customers stay private.

- **Priority:** Must Have
- **Traces to:** FR11, FR15, NFR2
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC1.3.1:** **Given** a lead of Karim, **when** Sumi asks for it by id, **then** the answer is 404 (`salesperson_cannot_open_other_lead`).
- **AC1.3.2:** **Given** leads of Karim and Sumi, **when** Sumi lists leads, **then** only Sumi's appear (`salesperson_list_only_own`).
- **AC1.3.3:** **Given** leads of Karim and Sumi, **when** the owner lists leads, **then** all appear (`owner_sees_all`).

## US2. Capture a lead

### US2.1 Create a lead

**As a** salesperson, **I want to** save a new enquiry with name, phone, source, note and expected amount, **so that** it is not lost.

- **Priority:** Must Have
- **Traces to:** FR2, NFR3, NFR10
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC2.1.1:** **Given** Karim is logged in, **when** he saves Rina, `01711000000`, Phone, a note and 50000, **then** the lead is stored as New, assigned to Karim, with its creation date (`create_lead_ok`).
- **AC2.1.2:** **Given** Karim is logged in, **when** he sends a source other than Phone, Facebook or Website, **then** the answer is 400 (`create_lead_invalid_source`).

### US2.2 Owner assigns a salesperson

**As an** owner, **I want to** choose the salesperson when I create a lead, **so that** every lead has one owner of the work.

- **Priority:** Must Have
- **Traces to:** FR2
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC2.2.1:** **Given** the owner creates a lead with a salesperson, **then** the lead belongs to that salesperson (`owner_assigns_lead`).
- **AC2.2.2:** **Given** Karim sends another salesperson as assignee, **then** the lead still belongs to Karim (`salesperson_cannot_assign_other`).

### US2.3 Phone formats are one number

**As a** salesperson, **I want to** type a phone in any usual format, **so that** one customer is never two records.

- **Priority:** Must Have
- **Traces to:** FR3, FR3.1, FR3.2
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC2.3.1:** **Given** `01711-000000`, **when** it is normalized, **then** the result is `+8801711000000` (`normalize_dashed`).
- **AC2.3.2:** **Given** `01711000000`, **when** it is normalized, **then** the result is `+8801711000000` (`normalize_plain`).
- **AC2.3.3:** **Given** `+8801711000000`, **when** it is normalized, **then** the result is `+8801711000000` (`normalize_international`).
- **AC2.3.4:** **Given** `abc123`, **when** a lead is created with it, **then** the answer is 400 (`normalize_invalid`).

### US2.4 Duplicate phone refused

**As a** salesperson, **I want to** be stopped when a phone already exists, **so that** I never chase the same customer twice.

- **Priority:** Must Have
- **Traces to:** FR4
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC2.4.1:** **Given** a lead with `01711000000`, **when** anyone creates a lead with `+8801711000000`, **then** the answer is 409 (`duplicate_phone_refused`).
- **AC2.4.2:** **Given** a lead row exists, **when** a second row with the same phone is inserted directly, **then** the database rejects it (`duplicate_phone_database_unique`).

### US2.5 View one lead

**As a** salesperson, **I want to** open a lead, **so that** I see its details and dates.

- **Priority:** Must Have
- **Traces to:** FR15, FR12
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC2.5.1:** **Given** Karim's lead, **when** Karim opens it, **then** it shows the creation date, `statusChangedAt` and `isWaiting` (`lead_details_show_dates`).

## US3. Edit a lead

### US3.1 Edit my lead

**As a** salesperson, **I want to** correct the details of my open lead, **so that** a typing mistake does not stay in the records.

- **Priority:** Should Have
- **Traces to:** FR16, FR16.2, NFR3
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC3.1.1:** **Given** an open lead of Karim, **when** he changes name, source and amount, **then** the lead holds the new values and one edit row exists per changed field (`edit_own_lead_ok`).
- **AC3.1.2:** **Given** an open lead, **when** the same values are sent again (even `50000.0` for `50000.00`), **then** nothing is updated and no edit row is written (`edit_unchanged_values_writes_nothing`).
- **AC3.1.3:** **Given** an open lead, **when** an edit contains `status`, **then** the answer is 400 and the status is unchanged (`status_not_editable`).
- **AC3.1.4:** **Given** Karim's lead, **when** Sumi edits it, **then** the answer is 404 (`edit_other_salesperson_lead_404`).

### US3.2 Edited phone is checked again

**As a** salesperson, **I want to** have an edited phone normalized and checked for duplicates, **so that** duplicates cannot sneak in through an edit.

- **Priority:** Should Have
- **Traces to:** FR16, FR3, FR4
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC3.2.1:** **Given** an open lead, **when** Karim sets `01812-345678`, **then** `+8801812345678` is stored (`edit_phone_normalized`).
- **AC3.2.2:** **Given** an open lead, **when** the phone is `abc123`, **then** the answer is 400 (`edit_invalid_phone_refused`).
- **AC3.2.3:** **Given** another lead holds `+8801812345678`, **when** Karim edits his lead to that phone, **then** the answer is 409, also when only the database unique index catches it (`edit_duplicate_phone_refused`, `edit_duplicate_phone_database_unique`).

### US3.3 Owner edits and reassigns

**As an** owner, **I want to** edit any open lead and move it to another salesperson, **so that** work can be rebalanced.

- **Priority:** Should Have
- **Traces to:** FR16, FR16.1
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC3.3.1:** **Given** an open lead of Karim, **when** the owner sets the assignee to Sumi, **then** the lead belongs to Sumi (`owner_reassigns_lead`).
- **AC3.3.2:** **Given** Karim's lead, **when** Karim sends an assignee, **then** the answer is 403 (`salesperson_cannot_reassign`).
- **AC3.3.3:** **Given** an open lead, **when** the owner assigns it to a non-salesperson, **then** the answer is 400 (`owner_cannot_assign_to_owner`).

### US3.4 Closed leads cannot be edited

**As an** owner, **I want to** Won and Lost leads to stay as they were, **so that** the result is trustworthy.

- **Priority:** Should Have
- **Traces to:** FR7, FR16
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC3.4.1:** **Given** a Won lead, **when** anyone edits it, **then** the answer is 409 (`edit_won_lead_refused`).
- **AC3.4.2:** **Given** a Lost lead, **when** anyone edits it, **then** the answer is 409 (`edit_lost_lead_refused`).

### US3.5 Edit history

**As an** owner, **I want to** see who changed which field, from what, to what, and when, **so that** mistakes can be traced.

- **Priority:** Should Have
- **Traces to:** FR17
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC3.5.1:** **Given** an edit that changes two fields, **when** the edits are read, **then** two rows exist with field, old value, new value, user and time (`edit_rows_one_per_changed_field`).
- **AC3.5.2:** **Given** the edit-row insert fails, **when** an edit is attempted, **then** the lead is unchanged (`edit_rolls_back_with_history`).
- **AC3.5.3:** **Given** Karim's lead, **when** Karim or the owner reads its edits, **then** rows are returned; when Sumi does, the answer is 404 (`edits_visible_to_assignee`).

## US4. Move a lead through the pipeline

### US4.1 Move to Proposal Sent

**As a** salesperson, **I want to** mark that I sent a proposal, **so that** the pipeline shows real progress.

- **Priority:** Must Have
- **Traces to:** FR5, FR8
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC4.1.1:** **Given** a New lead of Karim, **when** he sets Proposal Sent, **then** the status changes and one history row is written with Karim and the time (`new_to_proposal_ok`).

### US4.2 Move to Won

**As a** salesperson, **I want to** mark a lead Won, **so that** the sale is counted.

- **Priority:** Must Have
- **Traces to:** FR5, FR8
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC4.2.1:** **Given** a Proposal Sent lead, **when** its salesperson sets Won, **then** the status is Won and one history row is written (`proposal_to_won_ok`).

### US4.3 Lost needs a reason

**As a** salesperson, **I want to** give a reason when a lead is Lost, **so that** the owner learns why sales fail.

- **Priority:** Must Have
- **Traces to:** FR6, FR8
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC4.3.1:** **Given** a Proposal Sent lead, **when** Karim sets Lost with "Too expensive", **then** the status is Lost and the reason is stored (`lost_with_reason_ok`).
- **AC4.3.2:** **Given** a Proposal Sent lead, **when** Karim sets Lost with no reason, **then** the answer is 400 and the status is unchanged (`lost_without_reason_refused`).

### US4.4 Disallowed moves refused

**As an** owner, **I want to** only allowed moves to be possible, **so that** the pipeline cannot be skipped.

- **Priority:** Must Have
- **Traces to:** FR5
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC4.4.1:** **Given** a New lead, **when** someone sets Won, **then** the answer is 400 (`new_to_won_refused`).
- **AC4.4.2:** **Given** a New lead, **when** someone sets Lost, **then** the answer is 400 (`new_to_lost_refused`).
- **AC4.4.3:** **Given** a Proposal Sent lead, **when** someone sets New, **then** the answer is 400 (`proposal_to_new_refused`).

### US4.5 Closed leads are frozen

**As an** owner, **I want to** Won and Lost leads never to change, **so that** closed deals stay closed.

- **Priority:** Must Have
- **Traces to:** FR7
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC4.5.1:** **Given** a Won lead, **when** anyone sets another status, **then** the answer is 409 and nothing changes (`won_lead_immutable`).
- **AC4.5.2:** **Given** a Lost lead, **when** anyone sets another status, **then** the answer is 409 and nothing changes (`lost_lead_immutable`).

### US4.6 One history row per status change

**As an** owner, **I want to** every status change recorded exactly once, **so that** the history can be trusted.

- **Priority:** Must Have
- **Traces to:** FR8
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC4.6.1:** **Given** a lead moved New to Proposal Sent to Won, **when** its history is read, **then** exactly two rows exist in order, each with old status, new status, user and time (`history_row_per_change`).
- **AC4.6.2:** **Given** the history insert fails, **when** a status change is attempted, **then** the status is unchanged (`history_rolls_back_with_change`).
- **AC4.6.3:** **Given** a refused status change, **when** history is read, **then** no new row exists (`refused_change_writes_no_history`).

### US4.7 Read the history

**As a** salesperson, **I want to** read the status history of my lead, **so that** I know what happened and when.

- **Priority:** Must Have
- **Traces to:** FR9
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC4.7.1:** **Given** Karim's lead, **when** Karim or the owner reads its history, **then** rows are returned; when Sumi does, the answer is 404 (`history_visible_to_assignee_and_owner`).

## US5. Find and watch leads

### US5.1 Search by name or phone

**As a** salesperson, **I want to** search my leads by name or part of the phone, **so that** I find a customer fast.

- **Priority:** Must Have
- **Traces to:** FR10
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC5.1.1:** **Given** Rina's lead, **when** Karim searches "rin", **then** Rina's lead is returned (`search_by_name`).
- **AC5.1.2:** **Given** Rina's lead, **when** Karim searches "01711", **then** it is returned (`search_by_phone_part`).
- **AC5.1.3:** **Given** Rina's lead, **when** Karim searches "+8801711", **then** it is returned (`search_by_international_phone`).
- **AC5.1.4:** **Given** three leads created one after another, **when** the list is read, **then** the last created is first (`search_sorted_newest_first`).

### US5.2 Waiting marker

**As a** salesperson, **I want to** see which of my open leads have gone quiet, **so that** I follow them up.

- **Priority:** Must Have
- **Traces to:** FR12
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC5.2.1:** **Given** an open lead whose last status change was exactly 7 days ago, **when** it is read, **then** `isWaiting` is true (`waiting_after_seven_days`).
- **AC5.2.2:** **Given** an open lead whose last status change was 6 days ago, **then** `isWaiting` is false (`not_waiting_after_six_days`).
- **AC5.2.3:** **Given** a Waiting lead, **when** its status changes, **then** `isWaiting` is false (`status_change_resets_waiting`).
- **AC5.2.4:** **Given** a Waiting lead, **when** its details are edited, **then** `isWaiting` stays true (`editing_does_not_reset_waiting`).
- **AC5.2.5:** **Given** a Won lead last changed 30 days ago, **then** `isWaiting` is false (`closed_lead_never_waiting`).

## US6. Dashboard

### US6.1 Owner dashboard

**As an** owner, **I want to** see the number of leads and the total amount for each step, **so that** I know how much money is coming.

- **Priority:** Must Have
- **Traces to:** FR13, NFR10
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC6.1.1:** **Given** leads in several statuses with known amounts, **when** the owner reads the stats, **then** every status shows the exact count and the exact total, with 0 for an empty status (`dashboard_counts_and_totals`).
- **AC6.1.2:** **Given** amounts `0.10` and `0.20` in one status, **then** the total is exactly `0.30` (`dashboard_money_is_exact`).

### US6.2 Salesperson dashboard

**As a** salesperson, **I want to** see the same numbers for my own leads, **so that** I know my own pipeline.

- **Priority:** Must Have
- **Traces to:** FR13
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC6.2.1:** **Given** leads of Karim and Sumi, **when** Karim reads the stats, **then** only Karim's leads are counted (`dashboard_scoped_to_salesperson`).

## US7. Run it

### US7.1 One-command start

**As a** reviewer, **I want to** start database, API and web with one command, **so that** I can try the project on a clean machine.

- **Priority:** Must Have
- **Traces to:** NFR7
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC7.1.1:** **Given** a fresh clone with `.env` copied from `.env.example`, **when** `docker compose up` runs, **then** the database is healthy, `/health` answers and the web page opens (`compose_starts_all`).

### US7.2 Install and test on a fresh clone

**As a** reviewer, **I want to** `make install && make test` to pass with coverage, **so that** I can trust the project.

- **Priority:** Must Have
- **Traces to:** NFR6
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC7.2.1:** **Given** a fresh clone, **when** `make install && make test` run, **then** they pass and a coverage report is printed (`make_install_test_fresh_clone`).

### US7.3 Seed data and secrets

**As a** reviewer, **I want to** demo users and leads to exist and no secrets in git, **so that** I can log in at once and the repo is safe.

- **Priority:** Must Have
- **Traces to:** NFR5, NFR7
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC7.3.1:** **Given** migrations are applied, **when** the seed runs twice, **then** one owner, two salespeople and sample leads exist once (`seed_creates_users_and_leads`).
- **AC7.3.2:** **Given** the repository, **when** it is searched, **then** only `.env.example` with fake values is committed (`no_secrets_in_git`).

### US7.4 OpenAPI file

**As a** reviewer, **I want to** an OpenAPI file for every endpoint, **so that** I can read the API without the code.

- **Priority:** Must Have
- **Traces to:** NFR8
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC7.4.1:** **Given** `docs/openapi.yaml`, **when** checked against the endpoint table in the SRS, **then** every endpoint is present (`openapi_lists_every_endpoint`).

### US7.5 One response shape

**As a** salesperson, **I want to** every answer to look the same, **so that** the screens handle success and errors the same way.

- **Priority:** Must Have
- **Traces to:** NFR4
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC7.5.1:** **Given** any request, **when** it succeeds, **then** the body is `success: true` with `data`; when it fails, `success: false` with `error.statusCode` and `error.message` (`response_shape_consistent`).

### US7.6 Screens work on a phone

**As a** salesperson, **I want to** use the screens on a phone, **so that** I can work between calls.

- **Priority:** Must Have
- **Traces to:** NFR9
- **INVEST:** independent of other stories except through shared data; valuable; testable by the criteria below.

- **AC7.6.1:** **Given** a screen 640 pixels wide or less, **when** the pages are opened, **then** the layout switches to the small-screen style and nothing needs sideways scrolling except tables (`narrow_layout_applies`).

## Dependencies

US1.1 comes first because every other story needs a logged-in user. US2.x before US3.x and US4.x (a lead must exist before it can be edited or moved). US5.x and US6.x read what US2.x to US4.x produce. US7.x can be proven at any time.

## Assumptions & Open Questions

- Open questions: None.
- US7.6 (small-screen layout) is checked by looking at the pages, not by an automated test. [assumption]
