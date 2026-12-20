# Units Generation: Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `components.md` and `decisions.md` from Domain Design; `stories.md`; `mockups.md`. [scope]

## Question 1

How should the components be grouped into units of work?

A. By feature, five units: u1-foundation (database schema, Auth, Users, response shape; service), u2-leads (Leads and LeadHistory: create, edit, status rules, history, Waiting; service), u3-dashboard (stats and activity; service), u4-web (all screens; ui), u5-platform (Docker Compose, Makefile, seed, OpenAPI, README; packaging).
B. One unit for the whole API and one for the web.
X. Other (please specify)

[Answer]: A

## Question 2

Which build order rules apply between units?

A. Strict dependencies only: u2-leads and u3-dashboard need u1-foundation; u4-web needs u1, u2 and u3 for the screens it shows; u5-platform needs the others to run. u2-leads and u3-dashboard may be built in parallel.
X. Other (please specify)

[Answer]: A

## Question 3

What is the deployment model?

A. One deployment: api (u1 to u3) and web (u4) run as two containers with a database, started together by Docker Compose (hybrid: one api image, one web image).
X. Other (please specify)

[Answer]: A
