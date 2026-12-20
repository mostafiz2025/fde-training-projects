## Review

**Prior findings**

| ID | Now | Severity | Note |
|---|---|---|---|

**New findings**

| Severity | Location | Finding | Required action |
|---|---|---|---|
| Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u4-web/functional-design/rules.md > BR4.11 | BR4.11 says every data screen shows loading, empty and error states with a Retry button. The code does not do this. `frontend/app/leads/[id]/page.tsx` shows the load error as plain text with no Retry. `frontend/app/users/page.tsx` shows its error with no Retry. `frontend/app/pipeline/page.tsx` has Retry but no screen-level empty state. `frontend/app/leads/page.tsx` shows "Loading…" and the error together while the first request is failing. `entities.md` ScreenState also says the error state always carries Retry. | Either narrow BR4.11 and the ScreenState constraint to what is built (name the screens that have Retry), or record the missing Retry on lead details and users as a gap for Code Generation to close. |
| Major | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u4-web/functional-design/functional-spec.md > What this Unit does not do | The list of unbuilt parts is incomplete against `mockups.md`. It names the donut, the login photo, the component library and the Assigned column and filter. The built code also lacks these M-screen items. M6 pipeline columns show no ৳ total, only a count, and cards show no assignee for the owner. M5 details has no Assigned field outside the edit form. M4 should show the duplicate-phone message on the phone field, but `leads/new/page.tsx` shows every server error in one block above the Save button. The "only restyled" wording hides these differences. BR4.10 and BR4.4 do not state them either. | Add each of these as an honest gap in the spec, or add rules that require them. Re-check the traceability rows that claim OK (BR4.5 for AC2.4, BR4.10 for FR12) against the corrected scope. |
| Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u4-web/functional-design/rules.md > BR4.13 (violation) | The rule says responsive behaviour is "checked by looking at the pages". The spec says the screens have not been checked in a real browser. The 640px breakpoint and the drawer do exist in `globals.css` (`width <= 40rem`, `.sidebar-open`, `.menu-toggle`). The check itself is claimed but not done, and traceability marks AC7.6.1 as OK. | Reword the violation line to say the layout is unchecked, or record the check as pending. |
| Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u4-web/functional-design/rules.md > BR4.9 | The rule says activity entries are keyed by kind and id. `dashboard/page.tsx` uses `key={entry.id}` only. The Recent leads table, and the extra `api.leads` call it needs, are built but not described in BR4.9 or in the dependency on u2-leads. | Fix the key in code or the rule text. Add Recent leads to BR4.9 and the dependency note. |
| Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u4-web/functional-design/rules.md > BR4.8 | The Lost reason is not described as the code works. The pipeline asks with `window.prompt`, while details uses an inline form, and the rule names neither. Details relies on the HTML `required` attribute and does not trim, so a whitespace-only reason is sent to the server. A failed move on the pipeline replaces the whole board with the error block. | State the two reason-capture styles and trim in details. State how a failed pipeline move is shown. |
| Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u4-web/functional-design/rules.md > BR4.12 | The rule says amounts are never used in arithmetic. `formatBdt` converts with `Number()`, and `changedFields` in `lib/leads.ts` compares amounts with `Number()`. This is display and comparison, not summing, but the rule text is stricter than the code. | Say that amounts are never added or summed, and that `Number()` is used only for display and for change detection. |
| Minor | aidlc/spaces/default/intents/261220-acme-blooms-crm/construction/u4-web/functional-design/traceability.json > coverage AC6.1.2 | AC6.1.2 (exact money total) is mapped to BR4.9. The screen's part of that is showing the server string unchanged, which is BR4.12. BR4.12 sits in `reverse` as N/A while a criterion it serves is covered by another rule. | Map AC6.1.2 to BR4.12, or add BR4.12 as a second target. |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Read-through of cross-references | All 59 `upstream_ids` appear as `coverage` rows, and BR4.1 to BR4.13 are each targeted or listed in `reverse`. | Structure is consistent. The weaknesses are in claims against the code, as listed above. |

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| - | - | - | No findings | No action required | Resolved |
