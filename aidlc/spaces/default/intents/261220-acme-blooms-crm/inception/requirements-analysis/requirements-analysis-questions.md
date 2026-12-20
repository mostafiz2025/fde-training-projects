# Requirements Analysis Questions

The brief and the SRS already settle the eight business rules. These questions cover only the corners they leave open. Each has a suggested answer (A) that matches what is already built.

## Q1. [Product] Can a salesperson edit a lead's name, phone, note or amount after saving it?
Context: the brief lets a lead move through steps, but does not say whether its details can change. Editing a phone would also have to re-run the duplicate check.

A. No. After saving, only the status changes. Details are fixed (simplest, matches the current build)
B. Yes, while the lead is open (New or Proposal sent); closed leads stay frozen
X. Other (please specify)

[Answer]: X. Other: Yes. A salesperson edits name, phone, source, note and amount of their own open leads; the owner edits every open lead and can also reassign it. Status is never edited this way (status keeps its own endpoint and rules). Won and Lost leads cannot be edited. A changed phone is normalized and duplicate-checked again. Every successful edit is recorded per changed field (lead, field, old value, new value, user, date and time). Backend checks are mandatory.

## Q2. [Product] How should long lead lists be shown?
Context: search returns leads newest first. A shop with a few hundred leads still fits on one screen.

A. One list, no paging, newest first (matches the current build)
B. Page by page, 20 leads per page
X. Other (please specify)

[Answer]: A

## Q3. [Operations] How are users (owner and salespeople) created and how long does a login last?
Context: the brief has no screen for managing users, and a login token must expire at some point.

A. Users come from the seed data only; there is no sign-up screen. A login lasts 8 hours, then the person logs in again (matches the current build)
B. The owner can add salespeople from a screen
X. Other (please specify)

[Answer]: A

## Q4. [Product] What counts as "untouched for 7 days" for the Waiting mark?
Context: a lead is Waiting when it is still open and nothing has changed for 7 days. The only change a lead can have is a status move (see Q1).

A. Seven full days since the last status move, or since creation if it never moved; a closed lead is never Waiting (matches the current build)
B. Seven days since creation, whatever happened since
X. Other (please specify)

[Answer]: A
