## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20T17:08:00Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/contract-design/contract-summary.md > C1 REST API, path /auth/login | The summary says login answers `200`. `docs/openapi.yaml` declares `'201'` for POST /auth/login. A web developer or a test written from the summary would expect the wrong status. | Pick one status for login. Make the summary and `docs/openapi.yaml` agree. Also list the 400 that the OpenAPI file declares for login. | New |
| R-02 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/contract-design/contract-summary.md > Contract ownership rules, and C1 Owner column | The summary says "the api units own `docs/openapi.yaml`". `unit-of-work.md` says U5 u5-platform delivers the OpenAPI file. Two different owners are named, so nobody is clearly responsible for keeping the file true to the code when a breaking change lands. | Name one owning unit for the file. If U5 writes it, say that u1, u2 and u3 must tell U5 about changes. Or move the file into U1 to U3 and edit the `unit-of-work.md` U5 line. | New |
| R-03 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/contract-design/contract-summary.md > C2 Shared database schema (owner: u1-foundation) | C2 gives one owner, u1-foundation, for User, Lead, LeadHistory and LeadChange. `components.md` Entity Ownership gives Lead to LeadsComponent and LeadHistory and LeadChange to LeadHistoryComponent (both U2). `unit-of-work.md` says U1 delivers the schema "for User" only. U3 is listed as a schema co-owner but only reads. The ownership and change rule is unclear: who edits the Lead table? | Restate C2 per entity: User belongs to u1, and Lead, LeadHistory and LeadChange belong to u2. State that u3 only reads, and say who may write the migrations for each table. | New |
| R-04 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/contract-design/contract-summary.md > Contracts table (C1, C2 only) | U5 u5-platform depends on all four units, but no contract covers it. These are missing: the `GET /health` endpoint (in `docs/openapi.yaml` but absent from the summary) that the Compose health checks need; the environment variables the api and web read (database URL, JWT secret, api base URL, port 3001); the seed users that login depends on. Contract question Q1 offered only "REST" and "schema". | Add a contract for the u5 to api/web/db boundary: health endpoint, environment variables and seed. Add `/health` to the endpoint list. Add the same boundary question to `contract-design-questions.md`. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/contract-design/contract-summary.md > Response shape paragraph | The failure example shows `message` as a string. `docs/openapi.yaml` ErrorResponse allows a string or an array of strings (validation errors). The web must handle both. | State the array case in the summary, and say how the web shows it. | New |
| R-06 | Minor | docs/openapi.yaml > /users, /leads/{id}/history and /dashboard/activity 200 responses | These three responses have no schema, only a description. The summary sets no shape for them either. A web developer would have to guess the fields. Login `user` and `changedBy` are bare `object`. | Add response schemas for these endpoints, and for the user and changedBy objects. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/contract-design/contract-summary.md > C1 error codes | Error codes are listed per endpoint only in part. The summary omits the 401 on every protected endpoint, the 404 on PATCH /leads/{id}/status and the 404 on the history and edits reads, all of which the OpenAPI file declares. | Add a short line that every protected endpoint can return 401, and add the missing 404 entries. | New |
| R-08 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/inception/contract-design/contract-summary.md > Response shape, Timeouts | The timeout rule has no number ("waits for the server's answer"). No limit means the web can hang on a slow call. | Give a web request timeout value, for example 10 seconds, and say what the web shows when it is reached. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Manual endpoint comparison, summary vs `docs/openapi.yaml` | 9 of 10 documented paths match. `/health` is missing from the summary. Login status differs (200 vs 201). | See the login and boundary findings above. |
| Cross-check against `components.md` and `unit-of-work.md` | The unit dependency graph is acyclic. Entity and OpenAPI ownership statements conflict with the contract summary. | See the ownership findings above. |

### Summary

The two main boundaries (REST to the web, and the shared schema) are identified, the error codes and the one response shape are consistent in intent, and the open-questions table is present. Four Major gaps remain: a login status mismatch, two conflicting ownership statements, and no contract for the u5-platform boundary (health endpoint and environment). Fix them and the contract design is ready.
