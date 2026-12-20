## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/nfr-requirements/reliability-requirements.md > NFR4.8 | The pass condition says "a test makes the query fail and finds the error propagated", but backend/src/dashboard/dashboard.service.spec.ts has no such test (its cases cover counts, 0.30, scoping and activity only). The behaviour itself is true of the code: stats() and activity() do not catch, and Promise.all rejects as a whole, so no half answer is returned. | Either add the failing-query test during Code Generation or reword the pass condition to "checked by reading the service; no catch and no partial result". | New |
| R-02 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/nfr-requirements/security-requirements.md > NFR2.6 | The pass condition promises "a request without a token gets 401". The dashboard spec has no test for this, and the 401 comes from the u1 global guard, not from the dashboard module. | State that the 401 is provided by the foundation guard, and name the test (a u1 test or a new e2e case) that proves it for these two routes. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/nfr-requirements/traceability.json and the five requirement files > ids NFR2.6, NFR4.8, NFR5.3, NFR10.2, NFR6.3 | Each of these reuses an upstream NFRn prefix with a sub-number. The parent mapping is sound (NFR4 response shape, NFR10 money as string, NFR2 backend-enforced access, NFR5 secrets, NFR6 tests and coverage). However, requirements.md defines only NFR1 to NFR10, so these look like upstream ids. The u2 unit uses the same style, so this is a consistency matter. | Rename them to NFR-U3.n, and keep each upstream id (NFR2, NFR4 and so on) as the trace target in traceability.json. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/nfr-requirements/performance-requirements.md > NFR-U3.1 | The p95 of at most 1 second is measurable, but it needs a 500-lead seed that this unit does not define. The scalability note says the activity feed is "two small queries". The code runs two ordered, joined queries, each with take: limit, then merges them in memory. This is fine at this size, and the leadId and changedAt indexes exist. | Name the command or script that extends the seed to 500 leads, and say whether history and change rows are seeded too, since the activity cost depends on them. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/nfr-requirements/traceability.json > NFR8 | NFR8 is marked N/A and handed to u5. The dashboard routes are new endpoints that the OpenAPI file must describe, and nothing records that u5 has to cover GET /dashboard/stats and GET /dashboard/activity. | Record this as a dependency on u5-platform (or mark NFR8 OK for u3 with a requirement that the two routes are documented). | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Code inspection of backend/src/dashboard | stats() makes one groupBy on status with a count and a sum, with the owner scope applied. The sum goes through decimal.js and toFixed(2), so totals are exact strings. There are no write calls in the module. The controller has only two GET routes and takes no body. | NFR-U3.2, NFR10.2, NFR2.6 scoping and NFR-U3.3 are true of the built code. |
| Spec inspection (dashboard.service.spec.ts) | Tests exist for the 0.10 + 0.20 = "0.30" case, the null sum, salesperson scoping for stats and activity, and the merge order. | Matches the stated pass conditions for NFR10.2 and the scoping half of NFR2.6. The failure-path and 401 tests are absent (see the Minor findings). |
| all-exceptions.filter.ts inspection | The filter logs the exception stack and does not log the request body. | NFR-U3.4 holds, and the "known limit" of no automated test is declared honestly. |
| Upstream mapping NFR1 to NFR10 | NFR1, NFR3, NFR7 and NFR9 are N/A with correct owners. NFR4, NFR5, NFR6 and NFR10 are mapped to the correct meaning. | No upstream id is repurposed for something unrelated. |

### Summary

The requirements are small, measurable and true of the built dashboard code. The code uses one grouped query, only reads, gives exact decimal strings, and is scoped by role. Only minor gaps remain: two pass conditions name tests that do not exist, the sub-numbered ids should follow the NFR-U3.n form, and the seed and OpenAPI hand-offs need to be stated.
