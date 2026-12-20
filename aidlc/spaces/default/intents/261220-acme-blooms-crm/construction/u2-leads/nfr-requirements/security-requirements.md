# Security Requirements: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR2.1 to BR2.12); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR2.4 | Every lead route needs a valid token; the token itself is issued by the foundation unit | A request without a token gets 401 |
| NFR2.2 | A salesperson never reaches another person's lead: read, edit, status move and history all answer 404 (BR2.4) | One test per action with a lead of someone else |
| NFR3.2 | Bodies are validated and unknown fields, such as status in an edit, are refused with 400 (BR2.5, BR2.6) | An edit body with status gets 400 |
| NFR5.2 | No secret or real customer data is committed; seed leads use fake names and numbers | A search of the repository finds no real secret |
| NFR10.1 | Money is a fixed-point decimal in the database and a string in every answer, never a floating-point number | A test reads a lead and finds the amount as a string, not a number (for example "1200" or "12.5"; the screens format it) |
| NFR2.5 | The unique phone index is the final guard against duplicates when two requests race (BR2.3) | The schema declares the unique index and a test checks the 409 answer |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Open questions: None.
