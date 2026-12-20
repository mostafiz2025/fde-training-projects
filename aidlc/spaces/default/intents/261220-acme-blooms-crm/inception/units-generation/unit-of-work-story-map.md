# Unit to Story Map

## Sources

- Initial description: build the Acme Blooms Leads and Pipeline CRM. [desc]
- `unit-of-work.md`; `stories.md`. [scope]

Every story is built by the unit named; stories with a screen also name u4-web, which builds the screen (M1 to M8 of `mockups.md`).

| Story | Unit | Directory | Reached through |
|---|---|---|---|
| US1.1 | U1;U4 | u1-foundation;u4-web | |
| US1.2 | U1;U4 | u1-foundation;u4-web | |
| US1.3 | U2 | u2-leads | |
| US2.1 | U2;U4 | u2-leads;u4-web | |
| US2.2 | U2;U4 | u2-leads;u4-web | |
| US2.3 | U2;U4 | u2-leads;u4-web | |
| US2.4 | U2;U4 | u2-leads;u4-web | |
| US2.5 | U2;U4 | u2-leads;u4-web | |
| US3.1 | U2;U4 | u2-leads;u4-web | |
| US3.2 | U2;U4 | u2-leads;u4-web | |
| US3.3 | U2;U4 | u2-leads;u4-web | |
| US3.4 | U2;U4 | u2-leads;u4-web | |
| US3.5 | U2;U4 | u2-leads;u4-web | |
| US4.1 | U2;U4 | u2-leads;u4-web | |
| US4.2 | U2;U4 | u2-leads;u4-web | |
| US4.3 | U2;U4 | u2-leads;u4-web | |
| US4.4 | U2;U4 | u2-leads;u4-web | |
| US4.5 | U2;U4 | u2-leads;u4-web | |
| US4.6 | U2;U4 | u2-leads;u4-web | |
| US4.7 | U2;U4 | u2-leads;u4-web | |
| US5.1 | U2;U4 | u2-leads;u4-web | |
| US5.2 | U2;U4 | u2-leads;u4-web | |
| US6.1 | U3;U4 | u3-dashboard;u4-web | |
| US6.2 | U3;U4 | u3-dashboard;u4-web | |
| US7.1 | U5 | u5-platform | interface (a developer runs the command or reads the file) |
| US7.2 | U5 | u5-platform | interface (a developer runs the command or reads the file) |
| US7.3 | U5 | u5-platform | interface (a developer runs the command or reads the file) |
| US7.4 | U5 | u5-platform | interface (a developer runs the command or reads the file) |
| US7.5 | U1 | u1-foundation | |
| US7.6 | U4 | u4-web | |

## Coverage

All 30 stories (US1.1 to US7.6) have a row, and every unit appears on at least one row. Implementation order inside each unit follows its stories in numeric order.

## Assumptions & Open Questions

- Open questions: None.
- US1.3 is enforced where leads are read (u2-leads); the token and role come from u1-foundation. [assumption]
