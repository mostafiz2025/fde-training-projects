# Business Requirements Document (BRD): Acme Blooms Leads & Pipeline CRM

BMAD agent: Mary (Business Analyst)
Source: `acme-blooms-crm-project-brief.md` (the only source). Anything not in the brief is tagged `[assumption]`.
Status: Draft for approval

## 1. Purpose
Acme Blooms needs one place where every customer enquiry is recorded, owned by one salesperson, moved through a clear sales pipeline, and counted, so the owner can see how much money is coming.

## 2. Business problem
- Enquiries about wedding flowers and event decorations arrive by phone, Facebook and the website and are written in notebooks.
- Last month one customer was called by two staff with two different prices and the shop lost the order.
- Consequences: duplicate customer records, several staff contacting the same customer, inconsistent prices, no view of potential sales.

## 3. Business objectives
| ID | Objective | How we will know |
|---|---|---|
| BO1 | Centralize every enquiry in one system | No enquiry is kept only in a notebook `[assumption]` |
| BO2 | One customer is never recorded twice | A second lead with the same normalized phone is refused |
| BO3 | One salesperson is in charge of each lead | Every lead has exactly one assigned salesperson |
| BO4 | Leads follow a fixed pipeline | Only allowed status changes are accepted |
| BO5 | Stalled leads are visible | Leads untouched for 7 days show as Waiting |
| BO6 | The owner sees expected revenue per stage | Dashboard shows lead count and total BDT per stage |
| BO7 | Changes can be audited | Every status change keeps who, what and when |

## 4. Stakeholders
| Stakeholder | Interest |
|---|---|
| Shop owner | Sees all leads and the pipeline numbers |
| Salesperson | Manages only their own leads |

## 5. Business requirements
| ID | Requirement | Brief reference |
|---|---|---|
| BR1 | Record a lead: customer name, phone, source (Phone, Facebook, Website), note, expected amount in BDT, assigned salesperson, status, created and updated dates | 4.1 |
| BR2 | Refuse a second lead with the same phone, however it is typed (`01711-000000`, `01711000000`, `+8801711000000`); enforced in the database too | 4.2, 10 |
| BR3 | Pipeline: New, Proposal Sent, Won, Lost. New moves to Proposal Sent; Proposal Sent moves to Won or Lost; Lost needs a reason; Won and Lost are closed and cannot be changed or reopened | 4.3, 10 |
| BR4 | Search leads by customer name or phone, newest first | 4.4 |
| BR5 | Two roles. Owner sees all leads and statistics. Salesperson sees and manages only their own leads. Enforced on the backend | 4.5, 10 |
| BR6 | Every lead shows its creation date; a lead with no status change (or creation) for 7 days is marked Waiting; editing details does not reset this | 4.6, 10 |
| BR7 | Dashboard: for each stage, the number of leads and the total expected amount in BDT, respecting the user's permissions and calculated from real records | 4.7, 10 |
| BR8 | History: every status change keeps lead, previous status, new status, user and date-time, and is preserved for audit | 4.8, 10 |
| BR9 | Money is handled without floating-point errors | 10 |
| BR10 | Open leads can be corrected after creation: a salesperson edits their own leads, the owner edits every lead and can reassign it; status is not edited this way; closed leads cannot be edited; a changed phone is normalized and checked for duplicates again; every edit is kept with the field, old value, new value, user and time | 4.1, 4.9, 10 |

## 6. Scope
In scope: the eight capabilities above, login with the two roles, a web screen and an API, PostgreSQL storage, Docker-based setup, setup documentation.
Out of scope (explicitly excluded by the brief): reminders, teams, quotations, email integration, file uploads. They are not built.

## 7. Constraints
- Stack fixed by the brief: NestJS, Next.js, TypeScript, PostgreSQL, Prisma, Docker and Docker Compose.
- Project must be submitted within a few hours of the start `[assumption]`.

## 8. Assumptions and open points
- `[assumption]` Phones are Bangladeshi numbers; the stored form is `+8801XXXXXXXXX`.
- `[assumption]` "Last relevant activity" for Waiting means the lead's last update (creation or status change).
- `[assumption]` Salespeople create leads assigned to themselves; the owner can assign a lead to any salesperson.
- `[assumption]` Users are created by seed data; there is no self-registration screen.
- `[assumption]` A closed lead's expected amount still counts in the dashboard row of its closed stage.

## 9. Risks
| Risk | Mitigation |
|---|---|
| Phone formats not recognized as the same number | One shared normalization function with tests for each format |
| Salesperson reaches another person's lead by guessing an id | Access checked on the backend for every lead endpoint, tested |
| Money rounding errors | Decimal type end to end, never floating point |
