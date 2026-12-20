# QA Checkpoints: Acme Blooms Leads & Pipeline CRM

BMAD agent: Sofia (Product Owner)

Each checkpoint says what must pass (P) and what must fail (F). Test names match the cases in `stories.md`. Traces use FR ids from `srs.md`.

| ID | Checkpoint | Pass case | Fail case | Story | FR |
| --- | --- | --- | --- | --- | --- |
| QA1 | Login | `login_valid` returns a token and role | `login_wrong_password` returns 401 | S1.1 | FR1 |
| QA2 | Owner-only user list | `users_owner_ok` | `users_salesperson_forbidden` returns 403 | S1.2 | FR14 |
| QA3 | Own leads only | `owner_sees_all`, `salesperson_list_only_own` | `salesperson_cannot_open_other_lead` returns 404 | S1.3 | FR11 |
| QA4 | Create a lead | `create_lead_ok` | `create_lead_invalid_source` returns 400 | S2.1 | FR2 |
| QA5 | Assignment | `owner_assigns_lead` | `salesperson_cannot_assign_other` keeps own | S2.2 | FR2 |
| QA6 | Phone formats | `normalize_dashed`, `normalize_plain`, `normalize_international` all give `+8801711000000` | `normalize_invalid` returns 400 | S2.3 | FR3 |
| QA7 | Duplicate phone | first lead saved | `duplicate_phone_refused` returns 409; `duplicate_phone_database_unique` rejected by database | S2.4 | FR4 |
| QA8 | Allowed moves | `new_to_proposal_ok`, `proposal_to_won_ok`, `lost_with_reason_ok` | `new_to_won_refused`, `new_to_lost_refused`, `proposal_to_new_refused` return 400 | S3.1 to S3.4 | FR5 |
| QA9 | Lost needs a reason | Lost with reason is stored | `lost_without_reason_refused` returns 400 | S3.3 | FR6 |
| QA10 | Closed leads frozen | none | `won_lead_immutable`, `lost_lead_immutable` return 409 | S3.5 | FR7 |
| QA11 | History | `history_row_per_change`, `history_visible_to_assignee_and_owner` | `history_rolls_back_with_change`, `refused_change_writes_no_history` | S3.6, S3.7 | FR8, FR9 |
| QA12 | Search and order | `search_by_name`, `search_by_phone_part`, `search_sorted_newest_first` | other salesperson's leads never appear | S4.1, S4.2 | FR10 |
| QA13 | Waiting after 7 days | `waiting_after_seven_days` is true at exactly 7 days | `not_waiting_after_six_days`, `closed_lead_never_waiting` are false | S4.3 | FR12 |
| QA14 | Dashboard numbers | `dashboard_counts_and_totals`, `dashboard_money_is_exact` (0.10 + 0.20 = 0.30) | `dashboard_scoped_to_salesperson` hides others | S4.4, S4.5 | FR13 |
| QA15 | One-command start | `compose_starts_all` | stack stops if the database is unhealthy | S5.1 | NFR7 |
| QA16 | Fresh clone | `make_install_test_fresh_clone` passes with coverage | no database or `.env` needed for tests | S5.2 | NFR6 |
| QA17 | Edit a lead | `edit_own_lead_ok`, `edit_phone_normalized`, `owner_reassigns_lead`, `edit_unchanged_values_writes_nothing` | `status_not_editable` returns 400, `edit_invalid_phone_refused` 400, `edit_duplicate_phone_refused` 409, `edit_other_salesperson_lead_404`, `salesperson_cannot_reassign` 403 | S2.6, S2.7 | FR16 |
| QA18 | Closed leads cannot be edited | none | `edit_won_lead_refused`, `edit_lost_lead_refused` return 409 | S2.8 | FR7, FR16 |
| QA19 | Edit history | `edit_rows_one_per_changed_field`, `edits_visible_to_assignee` | `edit_rolls_back_with_history` leaves the lead unchanged | S2.9 | FR17 |
| QA20 | Editing does not reset Waiting | `status_change_resets_waiting` | `editing_does_not_reset_waiting` keeps `isWaiting` true | S4.3 | FR12 |
