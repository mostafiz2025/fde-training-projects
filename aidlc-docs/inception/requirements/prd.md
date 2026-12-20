# Product Requirements Document (PRD): Acme Blooms Leads & Pipeline CRM

BMAD agent: John (Product Manager)
Inputs: `aidlc-docs/inception/requirements/brd.md`, `acme-blooms-crm-project-brief.md`
Status: Draft for approval

## 1. Product goal
One simple web application where Acme Blooms records every customer enquiry, assigns it to one salesperson, moves it through a fixed pipeline, and shows the owner how many leads and how much money sit in each stage.

## 2. Users
| User | Role in the product | Detail |
|---|---|---|
| Owner | `OWNER` | Sees all leads and all statistics. See `personas.md` |
| Salesperson | `SALESPERSON` | Sees and manages only their own leads. See `personas.md` |

## 3. Features
| ID | Feature | Priority | BRD |
|---|---|---|---|
| F1 | Create and view leads with name, phone, source, note, expected amount (BDT), assigned salesperson, status, created and updated dates | Must | BR1 |
| F2 | Duplicate phone prevention: phone normalized to one stored form, unique in the database | Must | BR2 |
| F3 | Pipeline: New, Proposal Sent, Won, Lost; Lost needs a reason; Won and Lost are closed | Must | BR3 |
| F4 | Search by customer name or phone, newest first | Must | BR4 |
| F5 | Login and two roles; role rules enforced on the backend | Must | BR5 |
| F6 | Waiting marker for leads not updated for 7 days; creation date always shown | Must | BR6 |
| F7 | Dashboard: lead count and total expected BDT for each stage, respecting role | Must | BR7 |
| F8 | Lead history: every status change with lead, old status, new status, user, time | Must | BR8 |
| F9 | Edit a lead: salesperson edits own open leads, owner edits any open lead and can reassign; every edit kept with field, old value, new value, user, time | Must | BR10 |

Screens: Login, Dashboard, Leads list (with search), Create lead, Lead details (with edit form, status change, status history and edit history).

## 4. Acceptance summary
- The same phone typed as `01711-000000`, `01711000000` or `+8801711000000` is refused the second time, by the API and by the database.
- Allowed moves only: New to Proposal Sent; Proposal Sent to Won or Lost. Any other move is refused. Lost without a reason is refused. A Won or Lost lead cannot be edited or moved. Status cannot be changed through the edit.
- A salesperson asking for another salesperson's lead gets a refusal (not found or forbidden); the owner can open every lead.
- An open lead with no status change for 7 or more days (counted from creation if it never moved) is shown as Waiting; editing details does not reset it.
- Dashboard counts and amounts equal what the database holds for the user's visible leads.
- Each status change adds exactly one history row.
- Each edit adds one edit row for every field that really changed; an edit that changes nothing adds none. A salesperson cannot change the assigned salesperson, and cannot edit another salesperson's lead.
- Money is stored and calculated as a decimal, never a floating-point number.

## 5. Non-goals (out of scope by the brief)
Reminders, teams, quotations, email integration, file uploads. They are not built.

## 6. Non-functional expectations
| Area | Expectation |
|---|---|
| Security | Passwords hashed; JWT login; role checks on the backend; no secrets in git |
| Quality | Tests named after the business rules; coverage report from `make test`; linters report nothing |
| Operations | `docker compose up` starts database, API and web; `.env.example` provided |
| Responsiveness | Screens usable on phone and desktop widths |

## 7. Success metrics
| Metric | Target |
|---|---|
| Duplicate leads with the same normalized phone | 0 |
| Leads without an assigned salesperson | 0 |
| Business rules covered by a named test | all of them `[assumption]` |
| Setup on a fresh clone | `make install && make test` pass; `docker compose up` starts everything `[assumption]` |

## 8. Assumptions
Phone numbers are Bangladeshi and stored as `+8801XXXXXXXXX`; users come from seed data (no sign-up screen); the owner may assign a lead to any salesperson; Waiting is measured from the lead's last update.
