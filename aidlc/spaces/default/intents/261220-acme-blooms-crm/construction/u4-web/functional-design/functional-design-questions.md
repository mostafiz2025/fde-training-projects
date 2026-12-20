# Functional Design (u4-web): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` (U4), `mockups.md` (M1 to M8), `stories.md` (the screen-facing criteria of US1.1 to US7.5), `requirements.md`, `components.md` (WebApp), `contract-summary.md`. [scope]

## Question 1

How do sign-in, the shell and the owner-only screen behave?

A. The login screen (M1) sends email and password and keeps the token in the browser; a wrong login shows the server message; any screen other than login sends a signed-out person to login; an expired token (401) sends the person back to login; the shell (sidebar, top bar with search, mobile drawer) shows Users only to the owner, and a salesperson who types the Users address is shown nothing about users.
X. Other (please specify)

[Answer]: A

## Question 2

How do the lead screens (M3 list, M4 new lead, M5 details) behave?

A. The list shows name, phone, source, status, amount and a Waiting mark, and the person narrows it by text, status and source (the text goes to the server, status and source are filtered in the browser); a new lead is entered with the phone in any format and the server's 400 and 409 messages are shown next to the form (the owner must also choose a salesperson); the details screen shows the lead, its Waiting mark, the status history and the edit history (oldest first), lets an open lead be edited and moved, and shows a closed lead as read-only.
X. Other (please specify)

[Answer]: A

## Question 3

How do the dashboard (M2), pipeline (M6), users (M7) and the states (M8) behave?

A. The dashboard shows four count and total cards, a pipeline overview and the recent activity feed (the entries keyed by kind and id); the pipeline shows four columns with a Move-to button for the next allowed status and asks for a reason before moving to Lost; the users screen lists name, email and role; every screen shows a loading state, an empty state and an error state with a Retry button; the screens use the amount strings from the server and format them for display; layouts work from phone width.
X. Other (please specify)

[Answer]: A
