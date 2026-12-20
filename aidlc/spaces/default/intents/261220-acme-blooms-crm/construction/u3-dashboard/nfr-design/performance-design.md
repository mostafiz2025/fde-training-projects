# Performance Design: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `nfr-requirements/*.md` (performance, security, scalability, reliability, observability and tech-stack decisions), `functional-spec.md`, `contract-summary.md`; answers Q1 and Q2 (both A). [Q1]

- NFR-U3.1: the stats are one grouped database query; the activity is two ordered queries of at most 10 rows each, run together; at 500 leads each stays far under the 1-second budget. The two feed results are merged in memory, sorted newest first and cut to 10. No cache and no extra index are needed at this size.

## Assumptions & Open Questions

- Open questions: None.
