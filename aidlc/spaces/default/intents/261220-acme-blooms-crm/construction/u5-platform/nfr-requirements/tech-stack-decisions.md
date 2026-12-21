# Tech Stack Decisions: u5-platform

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `unit-of-work.md` (U5); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR6.5 | make install then make test pass on a fresh clone and print coverage for both packages with the floors of 80% statements, functions and lines and 70% branches unchanged; make lint reports nothing; GNU Make, Docker Compose, Node 22, PostgreSQL 16 | make install, make test and make lint exit 0; a fresh-clone run is part of Build and Test |
| NFR8.1 | docs/openapi.yaml lists every endpoint of the SRS endpoint table, including /health, /dashboard/stats and /dashboard/activity; the README explains setup, start, stop (docker compose down or make down) and the demo accounts; the README today explains start only, so Code Generation adds stop (work carried forward); SUBMISSION.md states what was built, how AI-DLC was used and the known gaps; there is no CI workflow and no cloud deploy | Every path of the endpoint table is found in the OpenAPI file by reading it; no automated check compares the two (known limit) |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U5.n belong to this Unit only. [assumption]
- Open questions: None.
