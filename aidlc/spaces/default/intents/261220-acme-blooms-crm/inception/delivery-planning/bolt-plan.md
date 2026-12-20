# Bolt Plan

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` (FR1 to FR17, NFR1 to NFR10), `components.md` and `unit-of-work.md` give the scope each Bolt covers.
- [Q1] thin slice first, then by value; [Q2] one Bolt per Unit of Work, one after another; `unit-of-work-dependency.md`; `team-practices.md` (walking skeleton on, test-after). [scope]

A Bolt is one build pass over a piece of the work, ending in something that runs. The walking skeleton is the smallest working slice through the whole system.

| Bolt | Unit | Walking skeleton | Definition of Done | Confidence hypothesis | Expected demo |
|---|---|---|---|---|---|
| B1 | u1-foundation | Yes | Schema migrated; seed users exist; login returns a token valid 8 hours; owner-only user list; one response shape; tests pass and coverage is at least 80% | Login and roles work against the real database | `docker compose up`, log in as a seeded user, `GET /health` answers |
| B2 | u2-leads | No | Create, edit, search, status rules, Lost reason, closed leads, history and edit history, Waiting; phone unique in code and database; tests named after the business rules pass | The phone and pipeline rules hold under test | Create a lead, refuse a duplicate phone, move it to Won, read its history |
| B3 | u3-dashboard | No | Counts and exact totals per status and the recent activity feed; scoped to the salesperson | Exact money totals and own-leads scoping hold | Dashboard numbers match the leads |
| B4 | u4-web | No | All screens M1 to M8 work against the API with loading, empty and error states; lint clean; tests pass | A person can do every story through the screens | Walk through login, dashboard, new lead, edit, pipeline move |
| B5 | u5-platform | No | `docker compose up` starts api, db and web healthy; `make install && make test && make lint` pass on a fresh clone; OpenAPI file, README, `.env.example` | A reviewer can run everything on a clean machine | Fresh clone, one command, healthy stack |

The first resolved Unit (u1-foundation) is the walking skeleton: after B1 a seeded user can log in against a running api and database. The real check for it is `make test` plus the `docker compose up` health checks (team practice).

## Assumptions & Open Questions

- Open questions: None.
