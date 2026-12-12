# Epics: Acme Textiles Leave Management

BMAD agent: Product Manager

Status: Approved

Change 1 (12 December 2026, approved by the learner): profile, notifications and changing the password were added.

Change 2 (13 December 2026, approved by the learner): the profile gained department, joining date, line manager, phone number, photo and a leave summary.

Basis: `requirements.md`, `brd.md`, `prd.md` and `srs.md`, all approved. FR IDs refer to `requirements.md`, F IDs to `prd.md`, AC IDs to `srs.md`, and P IDs to `personas.md`.

## 1. Epic summary

| ID | Epic | Goal | Personas |
|---|---|---|---|
| E-01 | Sign-in and access | Each person signs in and reaches only what their role permits | P-1, P-2, P-3 |
| E-02 | Leave types and balances | Every balance is correct and never below zero | P-1, P-2, P-3 |
| E-03 | Leave requests | A person applies knowing the cost, and an invalid request never gets in | P-1, P-2, P-3 |
| E-04 | Approval | The right person decides each request, with a comment, without breaking a balance | P-2, P-3 |
| E-05 | Approval letter | An approved request gives a complete letter that prints Bangla correctly | P-1, P-2, P-3 |
| E-06 | Records and search | People who may see others' records can find them | P-2, P-3 |
| E-07 | Account and notifications | A person manages their own account and is told what happened | P-1, P-2, P-3 |

## 2. Epic coverage

| Epic | Requirements | PRD features | Acceptance criteria | Incidents |
|---|---|---|---|---|
| E-01 | FR-01, FR-15 | F-01 | AC-01 to AC-05 | None |
| E-02 | FR-09 | F-02 | AC-19, AC-20 | I-3 |
| E-03 | FR-02, FR-03, FR-04, FR-06, FR-07, FR-08, FR-11, FR-16 | F-03, F-04, F-05 | AC-06 to AC-10, AC-12 to AC-18, AC-29 to AC-31 | I-1, I-2, I-3 |
| E-04 | FR-05, FR-10, FR-17 | F-06 | AC-11, AC-21 to AC-28, AC-39 to AC-41 | I-3 |
| E-05 | FR-12 | F-09 | AC-32 to AC-34, AC-42 | I-4 |
| E-06 | FR-13, FR-14, FR-18 | F-04, F-07, F-08 | AC-35 to AC-38 | None |
| E-07 | FR-19 to FR-23 | F-10, F-11, F-12 | AC-43 to AC-52 | None |

## 3. Epic scope

| Epic | Includes | Does not include |
|---|---|---|
| E-01 | Sign in, sign out, role and record checks on every route | Sign-up screen, adding users |
| E-02 | Balance per person, leave type and year; change on approval | Editing allowances or balances, carry forward |
| E-03 | Working-day count, preview, send, validation, cancel by an employee | Half days, holiday calendar |
| E-04 | Pending-first list, approve, reject, required comment, balance re-check | Email notices |
| E-05 | PDF letter with the six approved items and no unfilled placeholder | Sending the letter by email |
| E-06 | Team view for line managers, view-only view of everyone for the HR officer, paging, sorting, filtering, name search | Attendance reports |
| E-07 | Profile, in-application notifications, changing the own password | Email, password reset by a link |

## 4. Order of work

| Order | Epic | Reason |
|---|---|---|
| 1 | E-01 | Every other epic needs a signed-in user |
| 2 | E-02 | Requests are checked against balances |
| 3 | E-03 | There must be requests before they can be decided |
| 4 | E-04 | Letters need approved requests |
| 5 | E-05 | Completes the employee's flow |
| 6 | E-06 | Builds on the records created above |
| 7 | E-07 | Added by Change 1, after the leave flows |
