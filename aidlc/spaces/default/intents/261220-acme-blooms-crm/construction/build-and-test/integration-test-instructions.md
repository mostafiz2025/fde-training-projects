# Integration Test Instructions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- The code summaries, plans and unit test instructions of u1-foundation to u5-platform, and their NFR requirements and design. [scope]

## Boundaries

| Boundary | How it is checked | Command |
|---|---|---|
| web to api | the request helper tests (token, error shape, 401 to login) | `cd frontend && npx vitest run` |
| api to database | service tests with a faked database client, and a live check against the Compose database | `make test`; the live scripts listed in test-results.md |
| api to api (guards, filter, interceptor) | controller and guard specs | `cd backend && npx jest` |
| stack | start order and health | `docker compose up --build`, `docker compose ps` |

## Setup and data

Start the stack with `docker compose up --build`; the demo users are seeded (password from SEED_PASSWORD). For the load checks create extra leads through the api and remove them afterwards.

## Coverage expectation

80% statements, functions and lines and 70% branches for each package; both passed in this run. No browser (end-to-end) test exists; this is a known limit.

## Assumptions & Open Questions

- Open questions: None.
