## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-requirements/traceability.json > coverage (NFR1, NFR4, NFR7) and performance-requirements.md NFR4.4, reliability-requirements.md NFR7.6, observability-requirements.md NFR7.7, security-requirements.md NFR1.6 | The new IDs do not match the upstream NFRs they claim to cover. Upstream NFR1 is bcrypt password storage, NFR4 is the single response shape, and NFR7 is docker compose with health checks. The unit maps NFR1 to "token required", NFR4 to "p95 under 1 second", and NFR7 to "transaction rollback" and "errors logged". The 1-second target and the rollback requirement have no upstream NFR. The response shape (upstream NFR4) and the compose health checks (NFR7) are marked OK but not covered. | Number the unit's extra requirements as unit-level IDs (for example U2-NFR-1) that name the upstream NFR they refine. Mark NFR1, NFR4 and NFR7 as covered only if a requirement in this unit really addresses their upstream meaning, or as N/A with a reason. | New |
| R-02 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-requirements/security-requirements.md > NFR10.1; backend/src/leads/leads.service.ts > toLeadView | NFR10.1 requires the amount as a string "with two places", but the code returns `lead.expectedAmount.toString()`. A Prisma Decimal prints 1200.00 as "1200" and 12.50 as "12.5", so the stated pass criterion fails on the built code. | Decide the format. Either change toLeadView to `toFixed(2)` and keep the requirement, or relax the requirement to "a string, not a number". Add a test with a whole-number amount. | New |
| R-03 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-requirements/reliability-requirements.md > NFR7.6; backend/src/leads/leads.service.spec.ts | The pass criterion is "a test makes the history write fail and finds the lead unchanged". The existing tests mock `$transaction` (`mockRejectedValue`), so they only prove the error is rethrown. They cannot show that the lead is left unchanged. The code does use the array `$transaction` correctly for both the status move and the edit. | Require a test against a real PostgreSQL that forces the history insert to fail and reads the lead back unchanged. Alternatively, restate the criterion as "both writes are in one `$transaction` call". | New |
| R-04 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-requirements/performance-requirements.md > NFR4.4 | The target is not fully measurable. "Seed data" has no stated row count, and no harness, environment or test name is given. No existing test checks it. The scalability file says "hundreds of leads" but sets no upper bound at which paging becomes mandatory. | State the seed size (for example 500 leads). Name the script or test that takes the 20 timed requests. Add a lead-count or latency threshold that triggers paging. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-requirements/observability-requirements.md > NFR7.7 | "Logged" has no measurable criterion. The pass check covers only the status code and error shape, not the log. Nothing says what the log must contain (status, route, request id) or must not contain (phone numbers, names). | Add a check that a 409 or 500 produces a log line with status and route. Add a requirement that logs carry no customer phone or name. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-requirements/nfr-requirements-questions.md > Q1 to Q3 | Each question offers a single option (A) plus Other, so the answers record no alternatives or trade-offs. The performance, security and reliability sections are one row each. | Add at least one alternative per question (for example paged list, or optimistic locking on edit) with a short reason it was rejected. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Schema inspection (backend/prisma/schema.prisma) | Indexes on [assignedToId, createdAt desc], [createdAt desc] and [status] exist. Phone is `@unique`. expectedAmount is `Decimal(12,2)`. | NFR4.5, NFR2.3 and the database half of NFR10.1 are true of the schema. |
| Code inspection (leads.service.ts) | `findVisible` answers 404 for another salesperson's lead on read, edit, status move, edits and history. The P2002 catch maps a phone race to 409. Status and edit each write the lead and its history in one `$transaction`. | NFR2.2, NFR2.3 and the transaction wiring of NFR7.6 hold. The money format and the rollback proof do not (see the findings above). |
| Test run | Not run; this was an advisory pass of the requirements. | Finding 3 is based on reading the spec, not on a test run. |

### Summary

The requirements are mostly true of the code: the indexes, the 404 rule, the transactions and the unique phone guard all match. The main problems are three. The IDs and traceability misrepresent the upstream NFRs. The "two places" money rule fails on the built code. The rollback requirement cannot be proven by the tests that exist.
