-- Practice table: every click on a quiz answer in the LOCAL preview.
-- Runs only in each member's local Supabase (Docker). There is no cloud project.
-- Order follows the lab rule: table, then grants, then row-level security, then policies.

create table public.quiz_attempts (
  id bigint generated always as identity primary key,
  question_author text not null check (question_author ~ '^[a-z0-9-]{1,39}$'),
  choice smallint not null check (choice between 0 and 3),
  is_correct boolean not null,
  created_at timestamptz not null default now()
);

comment on table public.quiz_attempts is 'Local practice data only: quiz answers clicked in the preview.';

-- Grants: the page (anon) may only read and add rows. Nobody can change or delete through the API.
revoke all on public.quiz_attempts from anon, authenticated;
grant select, insert on public.quiz_attempts to anon;

-- Row-level security on, so only the policies below allow anything.
alter table public.quiz_attempts enable row level security;

create policy quiz_attempts_read on public.quiz_attempts
  for select to anon using (true);

create policy quiz_attempts_add on public.quiz_attempts
  for insert to anon with check (true);
