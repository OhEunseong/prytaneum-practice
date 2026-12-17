-- TEST DATA ONLY. Loaded by `npx supabase db reset` into your local database.
-- Fake clicks on the two TEST DATA questions, so the preview shows answer counts
-- before anyone has played. Never put real names, survey answers or anything
-- from a real system here.
insert into public.quiz_attempts (question_author, choice, is_correct) values
  ('test-data-1', 1, true),
  ('test-data-1', 0, false),
  ('test-data-1', 1, true),
  ('test-data-2', 2, true),
  ('test-data-2', 0, false),
  ('test-data-2', 2, true);
