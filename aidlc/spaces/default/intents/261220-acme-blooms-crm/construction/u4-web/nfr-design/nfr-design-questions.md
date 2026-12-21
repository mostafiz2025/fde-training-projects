# NFR Design (u4-web): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (NFR-U4.1 to NFR6.4), `functional-design/rules.md`. [scope]

## Question 1

Which design patterns realize sign-in, access control and safe display?

A. One shell component wraps every screen: it reads the saved session from the browser, sends a signed-out person to login, builds the menu from the role (Users only for the owner) and gives the session to the screen; one request helper adds the token, unwraps the standard answer, turns failures into an error with the server message and, on a 401 for a request that carried a token, removes the session and opens login; server text is rendered as plain text by React, never as HTML.
X. Other (please specify)

[Answer]: A

## Question 2

Which design realizes loading, error, reliability and performance?

A. Each screen is a client component that loads its data in an effect and keeps loading, error and data in its own state; a Retry button bumps a counter to load again (dashboard, leads, pipeline); the lead list sends the text to the server and filters status and source in the browser; money goes through one display helper; layout is Tailwind v4 plus one stylesheet with a 640 pixel breakpoint; no cache, no paging and no shared data store.
X. Other (please specify)

[Answer]: A

## Question 3

Which logical components and tests does this design name?

A. The logical components are Shell (session, menu, drawer, search), StatusBadge, the request helper and session storage in `lib/api.ts`, the lead helpers in `lib/leads.ts` (next statuses, money and date display, edit diff) and the eight page components; the helpers have unit tests named after their cases, the page components have none (a known limit).
X. Other (please specify)

[Answer]: A
