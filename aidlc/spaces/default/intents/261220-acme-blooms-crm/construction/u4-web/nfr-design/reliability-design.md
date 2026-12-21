# Reliability Design: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`; answers Q1 to Q3 (all A). [Q1]

- NFR4.9: each screen keeps loading, error and data in its own state; the request helper turns a network failure into the message Cannot reach the server and a server refusal into the server message; Retry on the dashboard, leads and pipeline bumps a counter that runs the effect again. Lead details and users show the error without Retry, and a failed pipeline move replaces the board with the error (known limits).
- NFR9.1: the layout is Tailwind v4 plus one stylesheet; a media query at 640 pixels hides the sidebar behind a drawer opened from a menu button in the shell; a second query at 1024 pixels only adjusts the layout; neither was checked in a real browser (known limit).

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
