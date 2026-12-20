# Reliability Requirements: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR2.1 to BR2.12); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR-U2.4 | A status move or an edit and its history rows are one transaction; a failure leaves none of them written (BR2.5, BR2.10) | A test checks that the lead update and the history insert are made inside one transaction call; the real rollback is the database transaction itself and is not simulated (known limit) |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
