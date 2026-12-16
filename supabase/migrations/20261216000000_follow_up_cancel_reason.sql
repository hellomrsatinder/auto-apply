-- Stage 4 of the auto-apply build (see the plan file): sending due
-- follow-up emails needs somewhere to record *why* a row got cancelled
-- (e.g. the seeker disconnected their email account after scheduling it)
-- instead of just flipping status with no explanation.

alter table public.follow_up_emails add column cancel_reason text;
