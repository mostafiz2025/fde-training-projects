# Business Rules: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md`, `stories.md` US1.3, US2.1 to US5.2. [scope]
- [Q1] lead creation and phone; [Q2] pipeline and closed leads; [Q3] visibility, search and Waiting; [Q4] edits and history.

```yaml
rules:
  - id: BR2.1
    statement: A new lead needs a valid name, phone, source and amount, starts as NEW, and belongs to the person who made it, or to the salesperson the owner chose.
    category: validation
    applies_to: lead create
    trigger: create request
    logic: "IF the caller is a salesperson THEN assign the lead to them; IF the caller is the owner THEN a salesperson must be chosen, else answer 400; the status is NEW"
    violation: 400
    source: FR2
  - id: BR2.2
    statement: Every phone format becomes one number, +8801XXXXXXXXX.
    category: transformation
    applies_to: lead create, lead edit
    trigger: any phone received
    logic: "IF the phone is a valid Bangladeshi mobile number in any common format THEN store +8801XXXXXXXXX; ELSE answer 400"
    violation: 400
    source: FR3
  - id: BR2.3
    statement: Two leads never share a phone number.
    category: validation
    applies_to: lead create, lead edit
    trigger: normalized phone matches another lead
    logic: "IF another lead has the same normalized phone THEN answer 409; the database unique index decides when two requests race"
    violation: 409
    source: FR3
  - id: BR2.4
    statement: A salesperson sees only their own leads; the owner sees all.
    category: authorization
    applies_to: lead read, list, edit, status move, history
    trigger: any lead request
    logic: "IF the caller is a salesperson AND the lead is assigned to someone else THEN answer 404 as if it did not exist"
    violation: 404
    source: FR4
  - id: BR2.5
    statement: An open lead can be edited, and every changed field is recorded.
    category: workflow
    applies_to: lead edit
    trigger: edit request
    logic: "IF the lead is open THEN update the changed fields and write one LeadChange row per changed field (old value, new value, who, when) in the same transaction; an edit that changes nothing writes no rows; a note cannot be cleared by an edit; an edit never moves the Waiting clock"
    violation: 409
    source: FR5
  - id: BR2.6
    statement: Only the owner changes who a lead is assigned to.
    category: authorization
    applies_to: lead edit
    trigger: edit request that changes assignedToId
    logic: "IF the caller is a salesperson AND assignedToId changes THEN answer 403; the new person must be a salesperson, else 400"
    violation: 403
    source: FR5
  - id: BR2.7
    statement: A lead moves only forward: NEW to PROPOSAL_SENT, then WON or LOST.
    category: workflow
    applies_to: status move
    trigger: status move request
    logic: "IF the move is not NEW to PROPOSAL_SENT, PROPOSAL_SENT to WON, or PROPOSAL_SENT to LOST THEN answer 400"
    violation: 400
    source: FR6
  - id: BR2.8
    statement: A move to LOST needs a reason.
    category: validation
    applies_to: status move
    trigger: move to LOST
    logic: "IF the new status is LOST AND the reason is empty after trimming THEN answer 400"
    violation: 400
    source: FR6
  - id: BR2.9
    statement: WON and LOST leads are closed and cannot be changed or edited.
    category: workflow
    applies_to: status move, lead edit
    trigger: request on a closed lead
    logic: "IF the lead status is WON or LOST THEN answer 409"
    violation: 409
    source: FR6
  - id: BR2.10
    statement: Each status move writes one history row in the same transaction.
    category: workflow
    applies_to: status move
    trigger: successful status move
    logic: "Within one database transaction update status and statusChangedAt and insert one LeadHistory row (old, new, who, when); if either write fails neither is kept; two moves sent at the same instant are not serialized (known limit, see Assumptions)"
    violation: not applicable
    source: FR7
  - id: BR2.11
    statement: The server searches leads by name or phone; the web screens narrow the list by status and source in the browser.
    category: policy
    applies_to: lead list
    trigger: list request with search or filters
    logic: "The list endpoint accepts one search text and matches it against name or part of the phone (digits are compared after dropping spaces and dashes); newest leads come first; status and source filters are applied by the web screens on the returned list, not by the server; the visibility rule BR2.4 always applies"
    violation: not applicable
    source: FR8
  - id: BR2.12
    statement: An open lead is Waiting after 7 days without a status move.
    category: calculation
    applies_to: lead read, list
    trigger: any lead answer
    logic: "IF the status is NEW or PROPOSAL_SENT AND now minus statusChangedAt is 7 days or more THEN isWaiting is true; ELSE false; editing details does not move the clock"
    violation: not applicable
    source: FR9
```

| Rule | Summary |
|---|---|
| BR2.1 | Create: required fields, NEW, owner of the lead |
| BR2.2 | Phone becomes +8801XXXXXXXXX |
| BR2.3 | Duplicate phone: 409 |
| BR2.4 | Salesperson sees only own leads, others 404 (AC1.3.1, AC1.3.2, AC1.3.3) |
| BR2.5 | Edit open lead, one change row per field |
| BR2.6 | Only the owner reassigns |
| BR2.7 | Forward moves only |
| BR2.8 | LOST needs a reason |
| BR2.9 | Closed leads are frozen |
| BR2.10 | Status move and history in one transaction |
| BR2.11 | Server search by name or phone; browser filters |
| BR2.12 | Waiting after 7 days |

## Assumptions & Open Questions

- Status and source filters are done in the browser, so the answer to question 3 is read as: server search by name or phone, browser filters. [assumption]
- Two status moves at the same instant could both pass the open check and write two history rows. The foundation of this CRM is a small team, so this limit is accepted and recorded, not fixed. [assumption]
- Open questions: None.
