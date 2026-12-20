# Entities: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` (U4 u4-web: the web screens). [scope]
- `mockups.md` screens M1 to M8; `stories.md` US1.1 to US6.2 and US7.6. [scope]
- [Q1], [Q2] and [Q3] answered A.

```yaml
entities:
  - name: Session
    description: What the browser keeps after a login. It is kept in the browser only; the server stores nothing about it.
    attributes:
      - { name: token, type: text, required: true, constraints: "the access token from the login answer, valid 8 hours" }
      - { name: user, type: object, required: true, constraints: "id, name, email and role (OWNER or SALESPERSON) of the person" }
    constraints:
      - a screen other than login needs a Session; without one the person is sent to login
      - a 401 answer to a request that carried a token removes the Session and opens login
    relationships:
      - "comes from the login answer of the foundation unit"
  - name: LeadView
    description: A lead as the screens show it. Not stored by this unit; it is the answer of the leads unit.
    attributes:
      - { name: id, type: identifier, required: true }
      - { name: customerName, type: text, required: true }
      - { name: phone, type: text, required: true, constraints: "shown as the server sends it (+8801XXXXXXXXX)" }
      - { name: source, type: choice, required: true, allowed_values: [PHONE, FACEBOOK, WEBSITE] }
      - { name: status, type: choice, required: true, allowed_values: [NEW, PROPOSAL_SENT, WON, LOST] }
      - { name: expectedAmount, type: money, required: true, constraints: "a string from the server; the screen formats it for display and never adds it up" }
      - { name: isWaiting, type: boolean, required: true, constraints: "decided by the server; the screen only shows the mark" }
      - { name: lostReason, type: text, required: false }
    relationships:
      - "one LeadView has many history entries (status moves) and many edit entries, both read oldest first"
  - name: ScreenState
    description: The state every data screen is in at one moment.
    attributes:
      - { name: state, type: choice, required: true, allowed_values: [loading, empty, error, ready] }
    constraints:
      - the error state shows the message and a Retry button
```

This Unit stores nothing. It keeps a Session in the browser and shows what the other units answer.
