# Scalability Requirements: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR3.1 to BR3.4); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR-U3.3 | A small shop (about 10 users, hundreds of leads) is the target: the stats are one grouped query, the activity is two ordered queries of at most 10 rows each, merged in memory, with no cache and no paging | The stats and the feed answer within NFR-U3.1 at 500 leads |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
