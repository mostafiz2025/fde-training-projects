# Mockups: Acme Blooms CRM

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- Design specification `acme-blooms-crm-design.md`, sections 4 to 13 (the person's own design). [Q1]
- `stories.md` (US1 to US7) and `requirements.md`. Screens trace to stories as listed below.
- Mockup data is illustrative only; the built screens read everything from the API.

All screens use the shell below, except Login.

## Shell (US1.2, US1.3)

```
+-----------+--------------------------------------------------------------+
| ✿ Acme    |  [ Search by name or phone…            ]        (avatar) Name |
|   Blooms  +--------------------------------------------------------------+
|           |                                                              |
| Dashboard |                    page content                              |
| Leads     |                                                              |
| Pipeline  |                                                              |
| Users*    |                                                              |
|           |                                                              |
| (avatar)  |                                                              |
| Name/Role |                                                              |
| Log out   |                                                              |
+-----------+--------------------------------------------------------------+
 * Users is shown to the owner only.
```

Deep green sidebar `#123F2A`, active item lighter green rounded. Mobile: sidebar becomes a drawer opened by a menu button.

## M1 Login (US1.1)

Centered white card on the warm workspace background: brand mark, tagline "Flowers for Life", Email, Password, "Log in". Errors show under the form. No sign-up link.

## M2 Dashboard (US6.1, US6.2, US5.2)

```
Good day, <real name>            [blush floral banner]
Track your leads and grow your business with Acme Blooms
[ New   ]  [ Proposal Sent ]  [ Won ]  [ Lost ]     <- KPI cards: count + ৳ total
New  →  Proposal Sent  →  Won / Lost                 <- pipeline overview, count + ৳ per stage
Recent Leads: Customer | Phone | Source | ৳ Amount | Status (+Waiting) | Assigned | Created | View
```

Newest first, no pagination. Loading skeleton, empty ("No leads yet" with Add New Lead), error with Retry.

## M3 Leads list (US5.1, US2.1, US1.3)

Header "Leads" with description and "Add New Lead". Search input, status filter, source filter, and for the owner an assignee filter. Same table columns as the dashboard list. On mobile the rows become compact lead cards.

## M4 Add New Lead (US2.1 to US2.4)

One form, one column on small screens: Customer Name*, Phone Number*, Source (Phone, Facebook, Website), Note, Expected Amount (BDT), Assigned Salesperson (owner only). Field-level messages; the duplicate-phone message from the API shows on the phone field. The Save button is disabled while saving.

## M5 Lead details (US2.5, US3.x, US4.x)

```
< Leads      Rina Akter   [Proposal Sent] [Waiting]          [Edit] [Move to ▾]
Phone | Source | ৳ Amount | Assigned | Created | Last status change | Note
-- Edit details form (inline panel, owner also sees Assigned salesperson) --
-- Status history (table) --      -- Edit history (table) --
```

"Move to" offers only valid next steps (New: Proposal Sent; Proposal Sent: Won, Lost). Lost opens a dialog that requires a reason. For Won and Lost leads, Edit and Move to are not shown and the text "This lead is closed and cannot be changed." appears. Another salesperson's lead shows a "Lead not found" page.

## M6 Pipeline (US4.1 to US4.5, US5.2)

Four columns New, Proposal Sent, Won, Lost, each with count and ৳ total. Lead cards show name, phone, amount, source, assignee (owner only) and a Waiting badge beside the real status. Each open card has a "Move to ▾" menu; closed cards have none. No drag and drop.

## M7 Users (owner only, US1.2)

Table of name, email, role. A salesperson who opens the address sees "You do not have access".

## M8 States (US7.5)

Loading skeletons, empty states with a next action, error state with Retry, success toast after the API confirms, session-expired message and redirect to login.

## Assumptions & Open Questions

- Open questions: None.
- "Recent Activity" timeline of the design needs a new API endpoint; it is not in the requirements, so it is left out of the first build. [assumption]
- The floral banner is a CSS gradient with a simple flower mark, not a photograph. [assumption]
- The status and source filters of M3 run in the browser on the list the API already returns; they add no API parameter and no requirement beyond FR10. [assumption]
- The "Assigned" column and the owner's assignee filter are left out of the first build because the lead list returns only the assignee id; the owner sets the assignee in the lead edit form. [assumption]
- On tablet the Pipeline columns wrap two per row; on mobile they stack. [assumption]
