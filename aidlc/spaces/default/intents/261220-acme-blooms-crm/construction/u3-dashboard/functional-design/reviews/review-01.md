## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-21
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/functional-design/functional-spec.md > Sources and workflows W1, W2 (also entities.md relationships) | The design never says this Unit depends on u1-foundation and u2-leads. It only says "owned by the leads unit". The contract summary (C2) says u3 only reads the Lead, LeadHistory and LeadChange rows u2 owns. The built code also relies on u1 for the sign-in guard, the `CurrentUser` and the Role of the caller. A developer cannot see from this design that u3 builds after u1 and u2 and must not write to their tables. | Add a short Dependencies section to functional-spec.md. Name u1-foundation (signed-in person and role) and u2-leads (Lead, LeadHistory, LeadChange, read-only). Reference C2 of contract-summary.md. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/functional-design/entities.md > ActivityEntry.changedBy | The design says `changedBy` is text. The code returns an object `{id, name}`. Neither the design nor the spec defines the response shapes, such as field names or the array of four StatusSummary rows. | State the response shape in the design and make `changedBy` match the code (or change the code). Say whether the person is an id, a name or both. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/functional-design/entities.md > ActivityEntry.id | `id` comes from two tables (LeadHistory and LeadChange), so a status move and an edit can share the same id. The design calls it a plain identifier and does not say it is unique across kinds. The web unit may use it as a list key. | Say that `id` is unique only together with `kind`, or define a combined key. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/functional-design/rules.md > BR3.4 | The rule does not say how entries with the same time are ordered. It also does not say what an edit entry shows as `field` for a status move (the code uses the literal "status"). The code takes 10 of each source before merging, which matches the rule. | Add the tie order and the `field` value for a status move to BR3.4. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u3-dashboard/functional-design/functional-spec.md > W1, W2 | No error cases are given, for example a request with no valid token, or a database failure. The user is only called "a signed-in person". | Add one line for each workflow: an unauthenticated request is refused by the u1 guard, and a database failure is returned in the common error shape. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Read of backend/src/dashboard/dashboard.service.ts and dashboard.controller.ts | The code matches the design on the main points | Four statuses are always returned in the fixed order NEW, PROPOSAL_SENT, WON, LOST. An empty status gives 0 and "0.00". The total is a Decimal from the database sum, sent as a string with two places (`toFixed(2)`). A salesperson is limited to `assignedToId = user.id` in both stats and activity (BR3.3). Activity takes the latest 10 moves and 10 edits, merges, sorts newest first and keeps 10 (BR3.4). Nothing is written. |
| Read of dashboard.service.spec.ts | The tests cover each design rule and use the story test names | Tests named dashboard_counts_and_totals, dashboard_money_is_exact, dashboard_scoped_to_salesperson and activity_merges_moves_and_edits_newest_first exist. I did not run them. |
| traceability.json | PASS on review | AC6.1.1, AC6.1.2 and AC6.2.1 map to BR3.1, BR3.2 and BR3.3. BR3.4 is recorded as N/A with its reason (FR13 only). |

### Summary

The design is true of the built code on all points asked: four statuses with 0 and 0.00, exact Decimal strings, salesperson scoping and the merged newest-first activity feed of 10. The only real gap is that the dependency on u1 and u2 is not stated in the design. That is one Major finding, which is within the READY limit. The other findings are minor differences in the response shape and missing edge detail.
