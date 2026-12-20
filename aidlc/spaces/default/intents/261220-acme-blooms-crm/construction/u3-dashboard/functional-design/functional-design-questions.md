# Functional Design (u3-dashboard): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` (U3), `stories.md` (US6.1, US6.2), `requirements.md`, `components.md` (DashboardComponent), `contract-summary.md`. [scope]

## Question 1

What does the dashboard count show, and who sees what?

A. For each of the four statuses (NEW, PROPOSAL_SENT, WON, LOST) the dashboard shows the number of leads and the exact total of their expected amounts, with 0 and 0.00 for a status with no leads; the amount is added as an exact decimal and sent as a string with two places (0.10 plus 0.20 is 0.30); the owner's numbers cover all leads, a salesperson's cover only their own leads.
X. Other (please specify)

[Answer]: A

## Question 2

What does the recent activity feed show?

A. The 10 latest changes, newest first, mixing status moves and field edits; each entry has its kind (STATUS or EDIT), the lead id and customer name, the field, the old and new value, who made it and when; the owner sees changes of all leads and a salesperson only changes of their own leads; the feed is read-only and never changes data.
X. Other (please specify)

[Answer]: A
