# Functional Specification: u2-leads

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `entities.md`, `rules.md`, `contract-summary.md` (C1, C2, C3). [scope]

## Workflow W1 Create a lead

1. A signed-in person sends name, phone, source, amount and an optional note (the owner also names a salesperson).
2. The system normalizes the phone (BR2.2); if invalid, answer 400.
3. The system checks that no other lead has the phone (BR2.3); if one has, answer 409.
4. The system stores the lead as NEW, assigned as BR2.1 says, and returns it with `waiting: false`.

## Workflow W2 Find and read leads

1. The person asks for the list, optionally with a search text (BR2.11); the web screens narrow it by status and source in the browser.
2. A salesperson gets only their leads; the owner gets all (BR2.4).
3. Each lead carries its Waiting mark as the field isWaiting (BR2.12). One lead is read by id; someone else's lead answers 404.

## Workflow W3 Edit a lead

1. The person sends the changed fields of an open lead (BR2.9, BR2.5).
2. A changed phone is normalized and checked again (BR2.2, BR2.3); only the owner may change the assignee (BR2.6).
3. The system updates the lead and writes one change row per changed field in the same transaction.

## Workflow W4 Move a lead

1. The person sends the new status, and a reason for LOST (BR2.7, BR2.8).
2. The system refuses a closed lead (BR2.9).
3. The system updates the status and the status time and writes one history row in one transaction (BR2.10).

## Workflow W5 Read the history

1. The person asks for the status history or the edit history of a lead they can see (BR2.4).
2. The system returns the rows oldest first, so the history reads as a timeline.

## Lead states

```mermaid
stateDiagram-v2
  [*] --> NEW
  NEW --> PROPOSAL_SENT
  PROPOSAL_SENT --> WON
  PROPOSAL_SENT --> LOST
  WON --> [*]
  LOST --> [*]
```

## ER view

```mermaid
erDiagram
  LEAD ||--o{ LEAD_HISTORY : "status moves"
  LEAD ||--o{ LEAD_CHANGE : "edits"
```

## Stored fields not in the entity list

The lead also stores updatedAt; history and change rows keep who made them (changedBy) and are indexed by lead and time. These are storage details of the schema.

## Rules summary

See `rules.md`: BR2.1 to BR2.12.

## Assumptions & Open Questions

- Open questions: None.
