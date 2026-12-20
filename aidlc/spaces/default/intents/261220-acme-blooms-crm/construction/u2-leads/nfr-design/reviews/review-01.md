## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-design/observability-design.md > NFR-U2.5 and NFR4.7 bullets | The design says the foundation exception filter "logs the status code and message" and never logs phone numbers. The built filter (backend/src/common/all-exceptions.filter.ts) does neither. It writes nothing for an HttpException (so a 404 or 409 is not logged), and for any other error it logs only the raw stack, with no status code. The stack or message of a Prisma error can carry request data such as a phone number, and nothing redacts it. The reply shape and status code are correct (NFR4.7 holds), but the NFR-U2.5 statement is not true of the code. | Either change the design to say what the filter really does (logs the stack of unexpected errors only, no redaction, accepted as a known limit), or record a code change: log status code and message for every error, and keep request data out of the log. Say which in the design. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-design/performance-design.md > NFR-U2.1 bullet | "One indexed query" and "one or two queries" are not accurate. Search uses `contains` / ILIKE on name and phone, which none of the three indexes serve (a sequential scan, fine at 500 rows). Create runs 2 to 3 queries (assignee lookup, phone lookup, insert). Edit runs up to 4 (visible lookup, phone lookup, assignee lookup, transaction). | Reword: the list without search is one indexed query, search is a scan accepted at this size, and write actions use a few queries. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-design/reliability-design.md > NFR-U2.4 bullet | The $transaction in `changeStatus` and `update` covers only the write and its history rows. The lead is read and the closed and move checks run before it, outside the transaction, and the update has no guard on the old status. Two simultaneous moves can both pass the checks, and the second overwrites the first with a history row that has a stale old status. The design does not mention this. | State the limit explicitly (acceptable for a handful of users), or add a conditional update on the read status. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-design/security-design.md > NFR2.5 bullet | The design says P2002 maps to 409 everywhere. In the code it is mapped in `create` and `update`, which is correct. `changeStatus` does not touch phone, so nothing is missing there. The mapping is repeated in two places rather than held in one, which is not stated. | Optional: note that the mapping lives in LeadsService (create and update), or move it into one helper. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/nfr-design/logical-components.md > component table | The table names five components but no sixth for the shared pieces the design relies on: JwtAuthGuard and the global ValidationPipe (`whitelist` and `forbidNonWhitelisted`, main.ts), and the foundation filter. They are cited in security-design but their owning unit is never named in the table. | Add a row or a line naming these as u1-foundation dependencies. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Manual NFR id coverage (nfr-requirements vs nfr-design/traceability.json) | All 13 ids (NFR-U2.1 to NFR-U2.5, NFR2.2, 2.4, 2.5, 3.2, 4.7, 5.2, 6.2, 10.1) appear in upstream_ids and coverage, each with a target and a design statement | Complete; no orphan and no missing id |
| Code check: single lookup for 404 | TRUE: `findVisible` is used by findOne, changeStatus, update, editsOf, historyOf | Matches NFR2.2 |
| Code check: P2002 to 409 | TRUE in create and update; a pre-check also returns 409 | Matches NFR2.5; the unique index exists in schema.prisma |
| Code check: $transaction | TRUE for status move and edit, history rows included | Matches NFR-U2.4 (race note above) |
| Code check: Decimal to string | TRUE: `toLeadView` uses `toString()`; DTO accepts a decimal string; column is Decimal(12,2) | Matches NFR10.1 |
| Code check: validation pipe | TRUE: `whitelist` and `forbidNonWhitelisted` in main.ts | Matches NFR3.2 |
| Code check: indexes | TRUE: status, (assignedToId, createdAt desc), createdAt desc | Matches NFR-U2.2 |
| Code check: exception filter logging | DIFFERS: no status code or message logged, no redaction | See the Major finding |

### Summary

The design is complete against the requirements and nearly every statement matches the built code. The one real gap is the observability claim: the filter does not log the status code and message or keep phone numbers out of the log, so that sentence or the code needs correcting. The rest are wording and known-limit notes.
