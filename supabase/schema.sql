-- Vapiria Helper applications: run in Supabase SQL Editor after creating a project.
create table if not exists public.questions(id uuid primary key default gen_random_uuid(), prompt text not null, options jsonb not null, correct_index int not null, active boolean not null default true, sort_order int not null default 0);
create table if not exists public.applications(id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, minecraft_username text not null, discord_username text not null, email text not null, answers jsonb not null, correct_count int not null, incorrect_count int not null, score_percent int not null, status text not null default 'pending' check(status in ('pending','approved','rejected')), admin_note text, flagged boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.questions enable row level security; alter table public.applications enable row level security;
-- Admins must be granted app_metadata.role='admin' server-side; never trust user_metadata.
create policy "active questions readable" on public.questions for select to authenticated using(active or (auth.jwt()->'app_metadata'->>'role')='admin');
create policy "candidate reads own application" on public.applications for select to authenticated using(user_id=auth.uid() or (auth.jwt()->'app_metadata'->>'role')='admin');
create policy "candidate submits own application" on public.applications for insert to authenticated with check(user_id=auth.uid());
create policy "admins manage questions" on public.questions for all to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "admins update applications" on public.applications for update to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin') with check((auth.jwt()->'app_metadata'->>'role')='admin');
create policy "admins delete applications" on public.applications for delete to authenticated using((auth.jwt()->'app_metadata'->>'role')='admin');
