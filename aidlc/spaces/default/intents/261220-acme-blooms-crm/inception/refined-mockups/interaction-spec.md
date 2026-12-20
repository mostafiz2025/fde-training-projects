# Interaction Specification

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `acme-blooms-crm-design.md` sections 7 to 12 and 15 to 17; answers Q2 and Q3. [Q2]
- Stories US2 to US5.

## Components

| Component | Behaviour | Stories |
|---|---|---|
| AppSidebar | Highlights the current page; Users only for the owner; Logout clears the session and returns to Login. Drawer on mobile. | US1.2 |
| SearchInput | Filters by name or phone as the person types (debounced); the list stays newest first. | US5.1 |
| FilterBar | Status, source and (owner) assignee filters combine with search. | US5.1 |
| LeadForm | Validates required fields; shows API errors (duplicate phone 409 on the phone field); disables Save while saving; toast only after the API confirms. | US2.1 to US2.4 |
| LeadEditForm | Pre-filled; sends only changed fields; never contains status; owner also sees assignee. Shown only for open leads. | US3.1 to US3.4 |
| StatusMenu | Lists valid next steps only; Lost opens a dialog that requires a reason. Hidden for closed leads. | US4.1 to US4.5 |
| LeadStatusBadge, LeadSourceBadge, WaitingBadge | Text label plus colour; Waiting sits beside the status and never shows on closed leads. | US5.2 |
| StatCard, PipelineStageCard | Count and ৳ total from the dashboard API; no invented trends. | US6.1 |
| EmptyState, LoadingState, ErrorState | Shown by every data page; error has Retry. | US7.5 |
| Toast | Success or failure after an API response. | US2.1 |

## States

Loading: skeleton blocks. Empty: explanation and next action. Error: message and Retry. Success: toast. Permission: "Lead not found" (404) or "You do not have access" (403). Validation: field messages. Session expired (401): clear session, go to Login with a message.

## Money and dates

Money shows as ৳ with two decimals, taken from the API string without floating point. Dates use the browser locale with the date and time together.

## Assumptions & Open Questions

- Open questions: None.
- Search is sent to the API as the `search` query already supported by the list endpoint. [assumption]
