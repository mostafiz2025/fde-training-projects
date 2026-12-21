# Scalability Requirements: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR4.1 to BR4.13); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR-U4.3 | A small shop (about 10 users, hundreds of leads) is the target: the lists load every lead the server returns, with no paging and no cache | The list screens open with the seed data; behaviour beyond a few hundred leads is not designed |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U4.n belong to this Unit only. [assumption]
- Open questions: None.
