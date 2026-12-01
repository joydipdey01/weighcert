-- Safe to run more than once.
create table if not exists public.reports(
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 manufacturer text not null, model text not null, class text not null check (class in ('I','II','III','IIII')),
 max_kg numeric not null check (max_kg>0), e_g numeric not null check (e_g>0),
 points jsonb not null, verdict text not null check (verdict in ('COMPLIANT','NON-COMPLIANT')),
 ai_feedback text, created_at timestamptz not null default now());
alter table public.reports add column if not exists status text not null default 'submitted' check (status in ('submitted','approved','rejected'));
alter table public.reports add column if not exists reviewer_note text;
alter table public.reports add column if not exists reviewed_by uuid references auth.users(id);
alter table public.reports enable row level security;
create table if not exists public.profiles(id uuid primary key references auth.users(id) on delete cascade, role text not null default 'operator' check (role in ('operator','approver','admin')));
alter table public.profiles add column if not exists phone text;
alter table public.profiles enable row level security;
create or replace function public.is_reviewer() returns boolean language sql security definer set search_path=public stable as $$ select exists(select 1 from public.profiles where id=auth.uid() and role in ('approver','admin')) $$;
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.profiles(id, phone) values(new.id, nullif(left(new.raw_user_meta_data->>'phone',20),'')) on conflict do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
insert into public.profiles(id) select id from auth.users on conflict do nothing;
-- Reports are created only by the server (service role) so verdicts cannot be forged from the browser.
drop policy if exists "own insert" on public.reports;
drop policy if exists "own profile" on public.profiles; create policy "own profile" on public.profiles for select using (id=auth.uid());
drop policy if exists "own select" on public.reports; create policy "own select" on public.reports for select using (auth.uid()=user_id);
drop policy if exists "own delete" on public.reports; create policy "own delete" on public.reports for delete using (auth.uid()=user_id);
drop policy if exists "reviewer select" on public.reports; create policy "reviewer select" on public.reports for select using (public.is_reviewer());
drop policy if exists "reviewer update" on public.reports; create policy "reviewer update" on public.reports for update using (public.is_reviewer() and user_id<>auth.uid()) with check (public.is_reviewer() and user_id<>auth.uid());
create or replace function public.reports_guard() returns trigger language plpgsql set search_path = '' as $$
begin
  if (new.user_id,new.manufacturer,new.model,new.class,new.max_kg,new.e_g,new.points,new.verdict,new.ai_feedback,new.created_at)
     is distinct from (old.user_id,old.manufacturer,old.model,old.class,old.max_kg,old.e_g,old.points,old.verdict,old.ai_feedback,old.created_at)
  then raise exception 'Report content is read-only'; end if;
  return new;
end $$;
drop trigger if exists reports_guard on public.reports;
create trigger reports_guard before update on public.reports for each row execute function public.reports_guard();
-- Table privileges. Remove anything a project grants by default, then give back only what the app needs.
-- (Also fixes "permission denied for table reports" on save.) Safe to re-run.
grant usage on schema public to anon, authenticated, service_role;
revoke all on table public.reports, public.profiles from anon, authenticated;
grant all on table public.reports, public.profiles to service_role;
grant select, delete on table public.reports to authenticated;
grant update (status, reviewer_note, reviewed_by) on table public.reports to authenticated;
grant select on table public.profiles to authenticated;
revoke all on function public.is_reviewer() from public, anon;
grant execute on function public.is_reviewer() to authenticated, service_role;
-- The reviewer id is stamped by the database, so it cannot be forged from the browser.
create or replace function public.reports_stamp() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status is distinct from old.status then new.reviewed_by := auth.uid(); end if;
  return new;
end $$;
drop trigger if exists reports_stamp on public.reports;
create trigger reports_stamp before update on public.reports for each row execute function public.reports_stamp();
