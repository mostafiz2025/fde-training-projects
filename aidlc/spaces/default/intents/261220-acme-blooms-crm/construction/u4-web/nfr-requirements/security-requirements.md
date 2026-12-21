# Security Requirements: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR4.1 to BR4.13); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR2.7 | Hiding the Users entry and the edit controls is a convenience only; the server enforces every role rule (BR4.3, BR4.7) | The server answers 403 or 404 for the same request made by hand; the role and ownership tests of u1-foundation and u2-leads cover it (for example users_salesperson_forbidden and salesperson_cannot_open_other_lead), not this Unit |
| NFR-U4.2 | The browser keeps the token in local storage, a known trade-off because script injected into a page could read it; server text is shown as text and never as HTML; a rejected token (401) removes the session and opens login (BR4.1, BR4.2) | The test named expired_token_returns_to_login passes; a search of the screens finds no use of dangerouslySetInnerHTML |
| NFR5.4 | The API address comes from an environment variable and no secret is committed (only .env.example) | A search of the repository finds no real secret |
| NFR10.3 | Amounts are strings from the server, shown with the taka sign and digit grouping, and never added up in the browser (BR4.12) | Read from the code: the display helper and the edit comparison convert one amount with Number() to format or compare it, and nothing totals amounts; the totals shown come from the server |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U4.n belong to this Unit only. [assumption]
- Open questions: None.
