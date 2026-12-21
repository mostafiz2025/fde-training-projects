# Scalability Design: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`; answers Q1 to Q3 (all A). [Q1]

- NFR-U4.3: there is no cache, no paging and no shared data store in the browser; each screen asks the server again when it opens, so the lists grow with the number of leads.

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
