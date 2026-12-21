# Performance Design: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`; answers Q1 to Q3 (all A). [Q1]

- NFR-U4.1: each screen is a client component that loads its own data in an effect; the lead list sends the text search to the server and filters status and source in the browser; there is no extra library for data loading; the shell shows its own Loading message until the session is read, then the screen shows its loading state. The list size assumed is a few hundred leads and the browser filtering was not measured on larger lists.

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
