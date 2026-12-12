-- Rules that the Prisma schema language cannot express (data-model.md, sections 5 and 6).
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE app_user
  ADD CONSTRAINT user_manager_by_role CHECK ((role = 'LINE_MANAGER') = (manager_id IS NULL));

ALTER TABLE leave_balance
  ADD CONSTRAINT balance_not_negative CHECK (days_left >= 0);

ALTER TABLE leave_request
  ADD CONSTRAINT request_dates_ordered CHECK (end_date >= start_date),
  ADD CONSTRAINT request_one_year CHECK (EXTRACT(YEAR FROM start_date) = EXTRACT(YEAR FROM end_date)),
  ADD CONSTRAINT request_working_days CHECK (working_days >= 0),
  ADD CONSTRAINT request_no_overlap
    EXCLUDE USING gist (
      requester_id WITH =,
      daterange(start_date, end_date, '[]') WITH &&
    )
    WHERE (status IN ('PENDING', 'APPROVED'));

ALTER TABLE decision
  ADD CONSTRAINT decision_comment_present CHECK (length(btrim(comment)) > 0);
