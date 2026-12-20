# Performance Design: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR-U2.1: the list is one database query; search uses a case-insensitive text match that no index serves, and create, edit and status move use up to four queries; each stays far under the 1-second budget at 500 leads.
- NFR-U2.2: the schema indexes status, owner with creation time, and creation time; the list is ordered newest first by the creation index. No cache is needed at this scale.

## Assumptions & Open Questions

- Open questions: None.
