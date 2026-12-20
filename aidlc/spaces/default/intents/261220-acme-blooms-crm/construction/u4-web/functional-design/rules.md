# Business Rules: u4-web

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `requirements.md` FR1 to FR13, NFR9; `stories.md` US1.1 to US6.2 and US7.6; `mockups.md` M1 to M8. [scope]
- [Q1] sign-in, shell, owner-only screen; [Q2] lead screens; [Q3] dashboard, pipeline, users, states.

```yaml
rules:
  - id: BR4.1
    statement: A person signs in with email and password and the browser keeps the token.
    category: authentication
    applies_to: login screen M1
    trigger: the person submits the login form
    logic: "POST the email and password; on success keep token and user in the browser and open the dashboard; on failure show the server message and keep the person on the login screen"
    violation: the server answer 401 is shown as its own message, for example Invalid email or password
    source: FR1
  - id: BR4.2
    statement: Every screen except login needs a signed-in person.
    category: authentication
    applies_to: shell, all screens except M1
    trigger: a screen opens, or any request answers 401 while a token was sent
    logic: "IF no saved session THEN open login; IF a request that carried a token answers 401 THEN remove the session and open login; a 401 for the login request itself only shows its message"
    violation: not applicable
    source: FR1
  - id: BR4.3
    statement: Only the owner sees the Users entry and the user list.
    category: authorization
    applies_to: shell menu, users screen M7
    trigger: the shell or the users screen renders
    logic: "IF role is OWNER THEN show Users in the menu and list name, email and role; ELSE hide the entry and, when the address is typed, show an access message and request no users"
    violation: the server also answers 403 for a salesperson; the screen is a convenience, the server is the rule
    source: FR2
  - id: BR4.4
    statement: The lead list can be narrowed by text, status and source.
    category: policy
    applies_to: leads screen M3
    trigger: the person types or picks a filter
    logic: "Send the text to the server as search; filter by status and source in the browser; show name, phone, source, status, amount and the Waiting mark; newest first as the server sends it"
    violation: not applicable
    source: FR9
  - id: BR4.5
    statement: A new lead is entered with the phone in any format and the server decides.
    category: validation
    applies_to: new lead screen M4
    trigger: the person saves the form
    logic: "Send the fields as typed; on 400 or 409 show the server message next to the form and stay on the form; on success open the lead; the owner must also choose a salesperson, a salesperson never chooses one"
    violation: duplicate phone shows the 409 message; an invalid phone shows the 400 message
    source: FR3
  - id: BR4.6
    statement: The details screen shows the lead, its Waiting mark and both histories, oldest first.
    category: policy
    applies_to: lead details screen M5
    trigger: the screen opens
    logic: "Read the lead, its status history and its edit history; show the dates with the Waiting mark as the server decided; a lead of another salesperson answers 404 and the screen shows the error state"
    violation: not applicable
    source: FR7
  - id: BR4.7
    statement: An open lead can be edited and a closed lead is read-only.
    category: policy
    applies_to: lead details screen M5
    trigger: the lead is open or closed
    logic: "IF status is NEW or PROPOSAL_SENT THEN show the edit form and the Move-to buttons; IF WON or LOST THEN show no edit form and no move button"
    violation: the server still answers 409 when a closed lead is edited
    source: FR6
  - id: BR4.8
    statement: A move offers only the next allowed status and Lost asks for a reason first.
    category: workflow
    applies_to: lead details screen M5, pipeline screen M6
    trigger: the person clicks a Move-to button
    logic: "NEW offers PROPOSAL_SENT; PROPOSAL_SENT offers WON and LOST; moving to LOST asks for a reason (the pipeline uses a browser prompt, the details screen an inline form; the pipeline trims the reason, the details screen does not) and sends nothing when the pipeline reason is empty; show the server message when it refuses"
    violation: not applicable
    source: FR4
  - id: BR4.9
    statement: The dashboard shows four count and total cards, a pipeline overview and the recent activity.
    category: policy
    applies_to: dashboard screen M2
    trigger: the screen opens
    logic: "Read stats and activity; show count and the server total for each status; list activity entries keyed by their id; also show a Recent leads table, which makes one more call for the lead list; a salesperson sees what the server returns for their own leads"
    violation: not applicable
    source: FR13
  - id: BR4.10
    statement: The pipeline shows four columns of leads.
    category: policy
    applies_to: pipeline screen M6
    trigger: the screen opens
    logic: "Group the leads by status into New, Proposal sent, Won and Lost columns; each open card has its Move-to button as in BR4.8"
    violation: not applicable
    source: FR12
  - id: BR4.11
    statement: Every data screen shows loading, empty and error states.
    category: usability
    applies_to: all data screens
    trigger: a request starts, returns nothing, or fails
    logic: "Show a loading message while waiting; an empty message when a list is empty; the error message when the request fails, including when the server cannot be reached; the dashboard, leads and pipeline errors have a Retry button"
    violation: "lead details and users show the error without Retry; the pipeline has no empty message of its own; the leads list can show Loading and the error together on a failed first load; a failed pipeline move replaces the board with the error"
    violation: see logic
    source: NFR9
  - id: BR4.12
    statement: Money is shown from the server string and never calculated in the browser.
    category: calculation
    applies_to: all screens with an amount
    trigger: an amount is shown
    logic: "Format the string for display with the taka sign and digit grouping; never add amounts together; the display helper and the edit comparison convert one amount with Number() only to format or compare it, never to total"
    violation: not applicable
    source: NFR10
  - id: BR4.13
    statement: The screens work from a phone width.
    category: usability
    applies_to: all screens
    trigger: the screen is 640 pixels wide or less
    logic: "Switch to the small-screen layout, replace the sidebar by a drawer, and let only tables scroll sideways"
    violation: the small-screen CSS and drawer exist but were not checked in a browser during this work
    source: NFR9
```
