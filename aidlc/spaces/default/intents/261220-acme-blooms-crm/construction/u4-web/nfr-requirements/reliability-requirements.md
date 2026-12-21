# Reliability Requirements: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` NFR1 to NFR10; `functional-design/rules.md` (BR4.1 to BR4.13); answers Q1 to Q3 (all A). [Q1]

| ID | Requirement | Pass / fail |
|---|---|---|
| NFR4.9 | When the server cannot be reached, or answers an error, the screen shows the message instead of failing silently, with a Retry button on the dashboard, leads and pipeline screens (BR4.11) | The test named explains when the server cannot be reached passes; the missing Retry on lead details and users, and the lack of a whole-board empty state on the pipeline (each empty column shows No leads here), are known limits |
| NFR9.1 | The layout switches to the small-screen style at 640 pixels and the sidebar becomes a drawer (BR4.13) | The rule exists in the stylesheet; it was not checked in a real browser during this work (known limit) |

## Assumptions & Open Questions

- Each question offered one option, so no alternatives were recorded; the person answered A to all. [assumption]
- Ids of the form NFRn.m extend the parent requirement NFRn of requirements.md; ids NFR-U4.n belong to this Unit only. [assumption]
- Open questions: None.
