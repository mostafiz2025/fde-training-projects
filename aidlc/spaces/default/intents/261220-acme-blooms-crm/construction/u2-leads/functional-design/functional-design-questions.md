# Functional Design (u2-leads): Questions

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md` (U2), `stories.md` (lead capture, pipeline, history, search stories), `requirements.md`, `components.md` (LeadsComponent, LeadHistoryComponent), `contract-summary.md`. [scope]

## Question 1

How should a lead be created and its phone number kept unique?

A. Name, phone, source and the amount are required or validated at the edge; the phone is normalized to `+8801XXXXXXXXX` in one shared function before it is stored or compared; a phone that already exists (after normalization) is refused with 409 in the app and by a unique database index; the creator becomes the lead's owner; the lead starts in NEW.
X. Other (please specify)

[Answer]: A

## Question 2

How should the pipeline and closed leads behave?

A. The order is NEW, PROPOSAL_SENT, then WON or LOST; a move to LOST needs a reason (400 without it); WON and LOST are closed and cannot change status or be edited again (409); the status change and its history row are written in one database transaction.
X. Other (please specify)

[Answer]: A

## Question 3

Who sees which leads, and how are leads searched and marked Waiting?

A. The owner sees every lead; a salesperson sees only their own, and another person's lead answers 404; search matches name or phone, and the web screens filter by status and source; a lead is Waiting when its status has not changed for 7 days or more (decided from `statusChangedAt`), and only open leads can be Waiting.
X. Other (please specify)

[Answer]: A

## Question 4

How are edits and owner reassignment recorded?

A. Name, phone, source, amount and owner can be edited on an open lead; every changed field writes one history row (old value, new value, who, when) in the same transaction; changing the owner is allowed to the owner role only; history is read oldest first as a timeline and is visible to whoever can see the lead.
X. Other (please specify)

[Answer]: A
