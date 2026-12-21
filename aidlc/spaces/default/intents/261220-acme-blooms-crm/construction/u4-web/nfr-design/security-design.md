# Security Design: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`; answers Q1 to Q3 (all A). [Q1]

- NFR2.7: the shell builds the menu from the role and the users screen shows an access message to a salesperson; this is a convenience: the role is read from the user record saved in local storage, which a person can edit, so it is untrusted display data and the 403 or 404 from the server is the only enforcement.
- NFR-U4.2: the request helper adds the token, and on a 401 for a request that carried a token it removes the saved session and opens the login screen (test expired_token_returns_to_login); the login request has no token, so a wrong password only shows its message (test wrong_login_does_not_redirect). The token is kept in local storage, a known trade-off. Server text is rendered by React as text, and no screen uses dangerouslySetInnerHTML.
- NFR5.4: the API address is read from NEXT_PUBLIC_API_URL with a local default; no secret is in the frontend.
- NFR10.3: amounts stay strings; one display helper formats them for the screen and the edit comparison converts one amount to compare it; nothing totals amounts, totals come from the server.

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
