# Scalability Design: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR-U2.3: one api container and one database serve the target shop; the list returns all leads in one response, and paging is the planned change if a shop passes 1000 leads.

## Assumptions & Open Questions

- Open questions: None.
