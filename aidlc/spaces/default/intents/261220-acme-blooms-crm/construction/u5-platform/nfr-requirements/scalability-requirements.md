# Scalability Requirements: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `unit-of-work.md` (U5); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR-U5.3 | One host, one container for each service, about 10 users; no replicas, no load balancer, no cloud | Read from docker-compose.yml |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U5.n belong to this Unit only. [assumption]
- Open questions: None.
