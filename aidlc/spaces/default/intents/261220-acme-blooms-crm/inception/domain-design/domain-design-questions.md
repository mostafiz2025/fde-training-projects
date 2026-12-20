# Domain Design: Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md`, `stories.md` and the built code layout (NestJS modules, Next.js web).

## Question 1

Which logical building blocks should the system have?

A. Seven components: Auth (login, token, roles), Users (user list), Leads (create, edit, search, status rules, Waiting), LeadHistory (status history and edit history), Dashboard (stats and recent activity), Web (screens), and Phone Normalizer is part of Leads.
B. Three components only: Api, Web, Database.
X. Other (please specify)

[Answer]: A

## Question 2

Who owns each entity?

A. Users owns User; Leads owns Lead; LeadHistory owns LeadHistory (status rows) and LeadChange (edit rows); Dashboard owns no entity and only reads.
B. Leads owns every entity, including history rows.
X. Other (please specify)

[Answer]: A

## Question 3

How do the components interact?

A. Web calls Auth, Leads, Users and Dashboard over REST (sync). Leads calls LeadHistory in the same database transaction as every status change and edit. Dashboard reads Lead, LeadHistory and LeadChange. Auth is applied to every call by a global guard.
X. Other (please specify)

[Answer]: A
