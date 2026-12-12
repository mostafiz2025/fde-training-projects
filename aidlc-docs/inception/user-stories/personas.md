# Personas: Acme Textiles Leave Management

BMAD agent: Analyst

Status: Approved

Basis: `requirements.md`, `brd.md`, `prd.md` and `srs.md`, all approved. There is one persona for each of the three roles. The names are invented; the goals, problems and permissions come from the approved documents.

## 1. Persona summary

| ID | Name | Role | How many people | Main goal |
|---|---|---|---|---|
| P-1 | Rahima Begum (রহিমা বেগম) | Employee | Factory staff, within 120 employees | Get leave counted fairly and receive a proper letter |
| P-2 | Karim Uddin (করিম উদ্দিন) | Line manager | 8 | Decide the team's requests correctly and quickly |
| P-3 | Nasrin Akter (নাসরিন আক্তার) | HR officer | 1 | Trust every balance without retyping slips |

## 2. P-1: Rahima Begum, employee

| Aspect | Detail |
|---|---|
| Context | Works at the factory and writes their name in Bangla |
| Today | Fills in a paper slip and waits for the manager to sign it |
| Problems | A weekend was counted as leave and cost an employee extra days (I-1); a letter arrived beginning "Dear {{name}}" (I-4) |
| Needs | See the working days and balance left before sending; clear messages when a request is refused; a letter with their name printed correctly |
| Can | Apply, see own balances and requests, cancel own pending request, download own approval letter |
| Cannot | See anyone else's records, approve or reject, cancel after a decision |
| Success | They know what a request will cost before sending it, and their letter is complete |

## 3. P-2: Karim Uddin, line manager

| Aspect | Detail |
|---|---|
| Context | Leads one team. One line manager, the designated line manager, also decides the HR officer's requests |
| Today | Signs paper slips |
| Problems | Overlapping requests were approved (I-2); more days were approved than an employee had left (I-3) |
| Needs | Pending requests first; a decision in one step with the comment box beside it; the system stopping an overlap or a balance below zero |
| Can | See own team's records, approve or reject own team's requests with a comment, apply for own leave, see own records, download own letter |
| Cannot | Decide own request, see or decide another team's requests, cancel a request |
| Success | Nothing they approve breaks a balance or overlaps other leave |

## 4. P-3: Nasrin Akter, HR officer

| Aspect | Detail |
|---|---|
| Context | The only HR officer. A member of the designated line manager's team |
| Today | Types the paper slips into a balance spreadsheet every Friday |
| Problems | The spreadsheet counted a weekend as leave (I-1) and the balances could not be trusted (I-3) |
| Needs | Every employee's balances and requests, always current, searchable by name in Bangla or English |
| Can | See every balance and request, approve or reject line managers' requests with a comment, apply for own leave, download own letter |
| Cannot | Decide own request or any request that is not a line manager's, cancel a request, edit allowances or balances |
| Success | They never retype a slip, and every balance they read is correct |
