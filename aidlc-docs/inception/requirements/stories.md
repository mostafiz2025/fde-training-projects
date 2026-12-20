# User Stories: Acme Blooms Leads & Pipeline CRM

BMAD agent: Sofia (Product Owner)
Inputs: `epics.md`, `srs.md`, `personas.md`
Status: Draft for approval

Format: **As a** actor, **I want** action, **so that** value. Acceptance criteria use Given / When / Then. Each case names the test that proves it.

---
## E1. Auth and roles

### S1.1 Login (FR1)
As a user, I want to log in with email and password, so that I can reach my screens.
- **Case `login_valid`:** **Given** a seeded user, **when** they post the right email and password, **then** they receive a JWT and their role.
- **Case `login_wrong_password`:** **Given** a seeded user, **when** they post a wrong password, **then** the answer is 401 and no token.

### S1.2 Owner-only user list (FR14)
As the owner, I want to list the users, so that I can assign leads to salespeople.
- **Case `users_owner_ok`:** **Given** the owner is logged in, **when** they ask for `/users`, **then** they receive the users without password fields.
- **Case `users_salesperson_forbidden`:** **Given** a salesperson is logged in, **when** they ask for `/users`, **then** the answer is 403.

### S1.3 Own leads only (FR11)
As a salesperson, I want to see only my own leads, so that nobody works on another person's customer.
- **Case `salesperson_cannot_open_other_lead`:** **Given** a lead assigned to Karim, **when** Sumi asks for it by id, **then** the answer is 404.
- **Case `salesperson_list_only_own`:** **Given** leads for Karim and Sumi, **when** Sumi lists leads, **then** only Sumi's leads appear.
- **Case `owner_sees_all`:** **Given** leads for Karim and Sumi, **when** the owner lists leads, **then** all appear.

---
## E2. Lead capture with duplicate prevention

### S2.1 Create a lead (FR2)
As a salesperson, I want to save an enquiry with name, phone, source, note and expected amount, so that it is not lost in a notebook.
- **Case `create_lead_ok`:** **Given** Karim is logged in, **when** he posts Rina, `01711000000`, Phone, "wedding on 20 Feb", 50000, **then** a lead is stored with status New, assigned to Karim, with creation and update dates.
- **Case `create_lead_invalid_source`:** **Given** Karim is logged in, **when** he posts a source other than Phone, Facebook or Website, **then** the answer is 400.

### S2.2 Owner assigns a salesperson (FR2)
As the owner, I want to create a lead for a chosen salesperson, so that every lead has one person in charge.
- **Case `owner_assigns_lead`:** **Given** the owner is logged in, **when** they create a lead with `assignedToId` of Sumi, **then** the lead belongs to Sumi.
- **Case `salesperson_cannot_assign_other`:** **Given** Karim is logged in, **when** he sends `assignedToId` of Sumi, **then** the lead is still assigned to Karim.

### S2.3 Phone formats are one number (FR3)
As a salesperson, I want phone numbers recognised however they are typed, so that duplicates cannot hide.
- **Case `normalize_dashed`:** **Given** `01711-000000`, **when** normalized, **then** the result is `+8801711000000`.
- **Case `normalize_plain`:** **Given** `01711000000`, **when** normalized, **then** the result is `+8801711000000`.
- **Case `normalize_international`:** **Given** `+8801711000000`, **when** normalized, **then** the result is `+8801711000000`.
- **Case `normalize_invalid`:** **Given** `abc123`, **when** a lead is created with it, **then** the answer is 400.

### S2.4 Duplicate phone refused (FR4)
As the shop, I want a second lead with an already known phone refused, so that two staff never call the same customer.
- **Case `duplicate_phone_refused`:** **Given** Rina's lead exists with `01711000000`, **when** anyone creates a lead with `+8801711000000`, **then** the answer is 409.
- **Case `duplicate_phone_database_unique`:** **Given** a lead row exists, **when** a second row with the same phone is inserted directly, **then** the database rejects it.

### S2.5 View one lead (FR15, FR12)
As a salesperson, I want to open a lead, so that I see its details and its creation date.
- **Case `lead_details_show_dates`:** **Given** Karim's lead, **when** Karim opens it, **then** it shows `createdAt`, `updatedAt`, `statusChangedAt` and `isWaiting`.

### S2.6 Edit a lead (FR16, FR17)
As a salesperson, I want to correct my lead's details, so that a typing mistake does not stay in the records.
- **Case `edit_own_lead_ok`:** **Given** an open lead of Karim, **when** he changes the name, source and amount, **then** the lead holds the new values and one edit row exists for each changed field.
- **Case `edit_unchanged_values_writes_nothing`:** **Given** an open lead, **when** the same values are sent again (even `50000.0` for `50000.00`), **then** nothing is updated and no edit row is written.
- **Case `edit_phone_normalized`:** **Given** an open lead, **when** Karim sets the phone to `01812-345678`, **then** `+8801812345678` is stored.
- **Case `edit_invalid_phone_refused`:** **Given** an open lead, **when** the phone is `abc123`, **then** the answer is 400.
- **Case `edit_duplicate_phone_refused`:** **Given** another lead holds `+8801812345678`, **when** Karim edits his lead to that phone, **then** the answer is 409; a database unique error is also answered with 409 (`edit_duplicate_phone_database_unique`).
- **Case `edit_other_salesperson_lead_404`:** **Given** Karim's lead, **when** Sumi edits it, **then** the answer is 404.
- **Case `status_not_editable`:** **Given** an open lead, **when** an edit contains `status`, **then** the answer is 400 and the status is unchanged.

### S2.7 Owner edits and reassigns (FR16)
As the owner, I want to edit any open lead and move it to another salesperson, so that work can be rebalanced.
- **Case `owner_reassigns_lead`:** **Given** an open lead of Karim, **when** the owner sets `assignedToId` to Sumi, **then** the lead belongs to Sumi and an edit row records Karim and Sumi.
- **Case `salesperson_cannot_reassign`:** **Given** Karim's lead, **when** Karim sends `assignedToId`, **then** the answer is 403.
- **Case `owner_cannot_assign_to_owner`:** **Given** an open lead, **when** the owner assigns it to a non-salesperson, **then** the answer is 400.

### S2.8 Closed leads cannot be edited (FR7, FR16)
As the owner, I want Won and Lost leads to stay as they were, so that the result is trustworthy.
- **Case `edit_won_lead_refused`:** **Given** a Won lead, **when** anyone edits it, **then** the answer is 409.
- **Case `edit_lost_lead_refused`:** **Given** a Lost lead, **when** anyone edits it, **then** the answer is 409.

### S2.9 Edit history (FR17)
As the owner or the lead's salesperson, I want to see who changed what, so that mistakes can be traced.
- **Case `edit_rows_one_per_changed_field`:** **Given** an edit that changes two fields, **when** the edit history is read, **then** two rows exist, each with field, old value, new value, user and time.
- **Case `edit_rolls_back_with_history`:** **Given** the edit-row insert fails, **when** an edit is attempted, **then** the lead is unchanged.
- **Case `edits_visible_to_assignee`:** **Given** Karim's lead, **when** Karim or the owner reads its edits, **then** the rows are returned; **when** Sumi reads them, **then** the answer is 404.

---
## E3. Pipeline and history

### S3.1 Move to Proposal Sent (FR5, FR8)
As a salesperson, I want to move a New lead to Proposal Sent, so that the pipeline shows progress.
- **Case `new_to_proposal_ok`:** **Given** a New lead of Karim, **when** he sets Proposal Sent, **then** the status changes and one history row is written with Karim and the time.

### S3.2 Move to Won (FR5, FR8)
As a salesperson, I want to mark a Proposal Sent lead as Won, so that the sale is counted.
- **Case `proposal_to_won_ok`:** **Given** a Proposal Sent lead, **when** the owner of the lead sets Won, **then** the status is Won and one history row is written.

### S3.3 Lost needs a reason (FR6, FR8)
As a salesperson, I want to mark a lead Lost with a reason, so that the shop learns why orders are lost.
- **Case `lost_with_reason_ok`:** **Given** a Proposal Sent lead, **when** Karim sets Lost with "Too expensive", **then** the status is Lost and the reason is stored.
- **Case `lost_without_reason_refused`:** **Given** a Proposal Sent lead, **when** Karim sets Lost with no reason, **then** the answer is 400 and the status is unchanged.

### S3.4 Disallowed moves refused (FR5)
As the shop, I want only the allowed steps accepted, so that the pipeline stays trustworthy.
- **Case `new_to_won_refused`:** **Given** a New lead, **when** someone sets Won, **then** the answer is 400.
- **Case `new_to_lost_refused`:** **Given** a New lead, **when** someone sets Lost, **then** the answer is 400.
- **Case `proposal_to_new_refused`:** **Given** a Proposal Sent lead, **when** someone sets New, **then** the answer is 400.

### S3.5 Closed leads are frozen (FR7)
As the owner, I want Won and Lost leads never to change, so that results can be trusted.
- **Case `won_lead_immutable`:** **Given** a Won lead, **when** anyone sets another status, **then** the answer is 409 and nothing changes.
- **Case `lost_lead_immutable`:** **Given** a Lost lead, **when** anyone sets another status, **then** the answer is 409 and nothing changes.

### S3.6 Each change leaves one history row (FR8)
As the owner, I want a record of every status change, so that I can audit the work.
- **Case `history_row_per_change`:** **Given** a lead moved New to Proposal Sent to Won, **when** its history is read, **then** there are exactly two rows in order, each with old status, new status, user and time.
- **Case `history_rolls_back_with_change`:** **Given** the history insert fails, **when** a status change is attempted, **then** the lead status is unchanged.
- **Case `refused_change_writes_no_history`:** **Given** a refused status change, **when** history is read, **then** no new row exists.

### S3.7 Read the history (FR9)
As a salesperson, I want to read a lead's history, so that I know who did what.
- **Case `history_visible_to_assignee_and_owner`:** **Given** Karim's lead, **when** Karim or the owner reads its history, **then** the rows are returned; **when** Sumi reads it, **then** the answer is 404.

---
## E4. Search, Waiting and dashboard

### S4.1 Search by name or phone (FR10)
As a salesperson, I want to search my leads by name or phone, so that I find a customer fast.
- **Case `search_by_name`:** **Given** Rina's lead, **when** Karim searches "rin", **then** Rina's lead is returned.
- **Case `search_by_phone_part`:** **Given** Rina's lead, **when** Karim searches "01711", **then** Rina's lead is returned.
- **Case `search_by_international_phone`:** **Given** Rina's lead, **when** Karim searches "+8801711", **then** Rina's lead is returned.

### S4.2 Newest first (FR10)
As a salesperson, I want the newest leads first, so that fresh enquiries are not missed.
- **Case `search_sorted_newest_first`:** **Given** three leads created one after another, **when** the list is read, **then** the last created is first.

### S4.3 Waiting marker (FR12)
As a salesperson, I want leads untouched for 7 days marked Waiting, so that nothing is forgotten.
- **Case `waiting_after_seven_days`:** **Given** an open lead whose last status change (or creation) was exactly 7 days ago, **when** it is read, **then** `isWaiting` is true.
- **Case `not_waiting_after_six_days`:** **Given** an open lead whose last status change was 6 days ago, **when** it is read, **then** `isWaiting` is false.
- **Case `status_change_resets_waiting`:** **Given** a Waiting lead, **when** its status changes, **then** `isWaiting` is false.
- **Case `editing_does_not_reset_waiting`:** **Given** a Waiting lead, **when** its details are edited, **then** `statusChangedAt` is unchanged and `isWaiting` stays true.
- **Case `closed_lead_never_waiting`:** **Given** a Won lead last updated 30 days ago, **when** it is read, **then** `isWaiting` is false.

### S4.4 Owner dashboard (FR13)
As the owner, I want count and total BDT for each stage, so that I see how much money is coming.
- **Case `dashboard_counts_and_totals`:** **Given** leads in several statuses with known amounts, **when** the owner reads the stats, **then** every status shows the exact count and the exact decimal total, with 0 for an empty status.
- **Case `dashboard_money_is_exact`:** **Given** amounts `0.10` and `0.20` in one status, **when** stats are read, **then** the total is exactly `0.30`.

### S4.5 Salesperson dashboard (FR13)
As a salesperson, I want the same numbers for my own leads only, so that I see my own pipeline.
- **Case `dashboard_scoped_to_salesperson`:** **Given** leads of Karim and Sumi, **when** Karim reads the stats, **then** only Karim's leads are counted.

---
## E5. Platform: Docker, setup, tests

### S5.1 One-command start (NFR7)
As a reviewer, I want `docker compose up` to start database, API and web, so that I can try the app.
- **Case `compose_starts_all`:** **Given** a fresh clone with `.env` copied from `.env.example`, **when** `docker compose up` runs, **then** the database is healthy, `/health` answers, and the web page opens.

### S5.2 Install and test on a fresh clone (NFR6)
As a reviewer, I want `make install && make test` to pass, so that I can trust the project.
- **Case `make_install_test_fresh_clone`:** **Given** a fresh clone, **when** `make install && make test` run, **then** they pass and a coverage report is printed.

### S5.3 Seed data (NFR7)
As a reviewer, I want sample users and leads, so that I can try the app at once.
- **Case `seed_creates_users_and_leads`:** **Given** migrations are applied, **when** the seed runs, **then** one owner, two salespeople and sample leads exist, and running it again does not duplicate them.

### S5.4 OpenAPI file (NFR8)
As a developer, I want an OpenAPI file, so that the API is documented.
- **Case `openapi_lists_every_endpoint`:** **Given** `docs/openapi.yaml`, **when** it is checked against the endpoint table in `srs.md`, **then** every endpoint is present.
