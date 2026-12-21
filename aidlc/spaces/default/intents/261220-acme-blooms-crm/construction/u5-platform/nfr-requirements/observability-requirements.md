# Observability Requirements: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `unit-of-work.md` (U5); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR-U5.4 | Health is read with docker compose ps and the service logs with docker compose logs; there is no metrics or alerting service | The README names the two commands and the make logs target; the README does not yet do this, so Code Generation adds it (work carried forward) |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U5.n belong to this Unit only. [assumption]
- Open questions: None.
