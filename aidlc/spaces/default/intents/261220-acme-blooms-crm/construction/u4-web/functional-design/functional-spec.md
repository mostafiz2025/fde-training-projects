# Functional Specification: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `entities.md`, `rules.md`, `mockups.md` M1 to M8. [scope]

## Workflow W1 Sign in and out

1. The person opens any address; without a Session they land on login (BR4.2).
2. They submit email and password; the Session is kept and the dashboard opens (BR4.1).
3. Logout removes the Session. A 401 from the server does the same (BR4.2).

## Workflow W2 Find and read leads

1. The leads screen lists leads and the person narrows them by text, status and source (BR4.4).
2. Opening a lead shows its details and both histories (BR4.6).

## Workflow W3 Create and edit a lead

1. The new lead form sends what was typed; the server's 400 and 409 messages appear by the form (BR4.5).
2. An open lead can be edited; a closed one is read-only (BR4.7).

## Workflow W4 Move a lead

1. Details and pipeline offer the next allowed status; Lost asks for a reason first (BR4.8).
2. After a move the screens reload from the server.

## Workflow W5 Overview

1. The dashboard shows cards, pipeline overview and recent activity (BR4.9); the pipeline shows four columns (BR4.10).
2. The owner alone has the Users screen (BR4.3).

## Dependencies

This Unit depends on u1-foundation for login and roles, on u2-leads for leads, history and edits, and on u3-dashboard for stats and activity. It calls the API only and never reads the database.

## What this Unit does not do

The design in `mockups.md` is followed for layout and colour, but these parts were not built: the donut chart on the dashboard, the floral photo on the login screen, a library of components (the styling is Tailwind and plain CSS), and an Assigned To column with an assignee filter. The pipeline columns show a count but no total amount and the cards show no assignee. The details screen shows no Assigned field outside the edit form. The duplicate-phone message appears in one block above Save, not on the phone field. The new lead and details screens are only restyled. The screens have not been checked in a real browser during this work; they are covered by unit tests of the shared helpers and by the type checker and linters.

## Screen map

```mermaid
flowchart LR
  M1[Login] --> M2[Dashboard]
  M2 --> M3[Leads]
  M3 --> M4[New lead]
  M3 --> M5[Lead details]
  M2 --> M6[Pipeline]
  M2 --> M7[Users, owner only]
  M6 --> M5
```
