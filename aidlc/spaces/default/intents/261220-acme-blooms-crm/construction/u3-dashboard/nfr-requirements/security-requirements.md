# Security Requirements: u3-dashboard

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR3.1 to BR3.4); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR2.6 | Both dashboard routes need a valid token, and a salesperson's numbers and feed cover only their own leads (BR3.3) | The 401 for a missing token comes from the foundation global guard and is tested there; one dashboard test shows a salesperson counts only own leads |
| NFR5.3 | No secret or real customer data is committed; the seed uses fake data | A search of the repository finds no real secret |
| NFR10.2 | Totals are exact decimals sent as strings with two places, never floating-point numbers (BR3.2) | A test adds 0.10 and 0.20 and finds the string 0.30 |
| NFR-U3.2 | The unit only reads and never writes any table (BR3.4) | No create, update or delete call exists in the dashboard module |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U3.n belong to this Unit only. [assumption]
- Open questions: None.
