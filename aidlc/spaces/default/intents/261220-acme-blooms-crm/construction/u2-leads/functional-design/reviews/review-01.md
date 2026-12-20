## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-20
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/functional-design/rules.md > BR2.11; functional-spec.md > W2 | The design says the list filters by status and source. The built `GET /leads` (backend/src/leads/leads.controller.ts, leads.service.ts `list`) takes only `search`. There is no status or source filter. | Either add the status and source filters to the list endpoint and its tests, or change BR2.11 and W2 to say that filtering happens in the web unit. Also say which unit owns it. | New |
| R-02 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/functional-design/functional-spec.md > W5 | W5 says history is returned newest first (Q4 says the same). `LeadHistoryService.editsOf` and `forLead` order by `changedAt` ascending, so oldest first. | Make code and design agree. Either sort descending in both lookups, or change W5 and Q4 to oldest first. Then update the u4 web expectations to match. | New |
| R-03 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/functional-design/rules.md > BR2.12; functional-spec.md > W1 | The design names the Waiting flag `waiting`. The code returns `isWaiting` (`toLeadView`). u3-dashboard and u4-web read this field across the C1 contract, and neither wording is pinned in the contract summary. | Pick one field name. Record the lead response shape in the design (field names, amount as a string, `isWaiting`), and keep it in line with the OpenAPI file. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/functional-design/entities.md > Lead; backend/prisma/schema.prisma | The code's Lead has `updatedAt`, which is not in the design. LeadHistory and LeadChange have `changedBy` relations and the `(leadId, changedAt)` indexes, which are not in the design either. | Add these attributes and indexes to the entities, or state that they are implementation detail. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/functional-design/functional-design-questions.md > Question 1 | Q1 says the amount is optional. entities.md and rules.md (BR2.1) make it required, and the code requires it. | Correct Q1 to say the amount is required. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/functional-design/rules.md > BR2.5, BR2.9, BR2.7 | Three behaviours are in the code but not in the design. (a) An edit that changes nothing returns the lead with no change rows. (b) `note` cannot be cleared, because the DTO accepts only a string and a null is refused. (c) The status move reads the lead and then updates it with no guard on the old status. Two concurrent moves can both pass and write two history rows. | Document (a) and (b) as rules. For (c), either guard the update on the old status or record the race as accepted. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u2-leads/functional-design/rules.md > BR2.11 | Search by phone strips the typed text with `phoneSearchPart`, which allows partial phone matches. The rule says only that the phone is normalized first. | State the partial-match behaviour in BR2.11. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Source comparison (leads, lead-history, schema.prisma) | 3 divergences from the design (filters, history order, waiting field name) | The three Major findings. State machine, 404 visibility, one-transaction writes, phone uniqueness (409 plus P2002) and owner-only reassignment match the design. |
| Traceability cross-check (BR2.1 to BR2.12 in traceability.json) | All rules referenced | No broken references seen. |

### Summary

The business rules are complete and mostly built as designed. Three Major divergences (missing status and source filters, history order reversed, and the `waiting` vs `isWaiting` name) exceed the allowed two and cross the C1 contract with u3 and u4. They need to be settled before sign-off.
