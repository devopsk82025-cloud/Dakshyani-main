-- Dakshyani Freelancer workspace: additive schema + private file storage
-- Run in Supabase SQL Editor. This does not change profiles.role values.

create extension if not exists pgcrypto;

-- Freelancer professional profile (keeps the existing user_id relationship).
create table if not exists public.freelancer_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  professional_title text,
  skills jsonb not null default '[]'::jsonb,
  bio text,
  portfolio_url text,
  github_url text,
  github_projects jsonb not null default '[]'::jsonb,
  experience_years numeric(5,2),
  hourly_rate numeric(12,2),
  rate_currency text not null default 'INR',
  rank_level integer not null default 0,
  resume_path text,
  profile_photo_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.freelancer_profiles add column if not exists professional_title text;
alter table public.freelancer_profiles add column if not exists skills jsonb not null default '[]'::jsonb;
alter table public.freelancer_profiles add column if not exists bio text;
alter table public.freelancer_profiles add column if not exists portfolio_url text;
alter table public.freelancer_profiles add column if not exists github_url text;
alter table public.freelancer_profiles add column if not exists github_projects jsonb not null default '[]'::jsonb;
alter table public.freelancer_profiles add column if not exists experience_years numeric(5,2);
alter table public.freelancer_profiles add column if not exists hourly_rate numeric(12,2);
alter table public.freelancer_profiles add column if not exists rate_currency text not null default 'INR';
alter table public.freelancer_profiles add column if not exists rank_level integer not null default 0;
alter table public.freelancer_profiles add column if not exists resume_path text;
alter table public.freelancer_profiles add column if not exists profile_photo_path text;
alter table public.freelancer_profiles add column if not exists created_at timestamptz not null default now();
alter table public.freelancer_profiles add column if not exists updated_at timestamptz not null default now();
create unique index if not exists freelancer_profiles_user_id_uidx on public.freelancer_profiles(user_id);

-- Project assignments. Existing rows and columns are retained.
create table if not exists public.engineer_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null default 'assigned',
  start_date date,
  due_date date,
  budget_hours numeric,
  assigned_engineer_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.engineer_projects add column if not exists title text;
alter table public.engineer_projects add column if not exists description text;
alter table public.engineer_projects add column if not exists status text not null default 'assigned';
alter table public.engineer_projects add column if not exists start_date date;
alter table public.engineer_projects add column if not exists due_date date;
alter table public.engineer_projects add column if not exists budget_hours numeric;
alter table public.engineer_projects add column if not exists assigned_engineer_id uuid references public.profiles(id) on delete set null;
alter table public.engineer_projects add column if not exists created_by uuid references public.profiles(id) on delete set null;
alter table public.engineer_projects add column if not exists created_at timestamptz not null default now();
alter table public.engineer_projects add column if not exists updated_at timestamptz not null default now();

-- Task workflow: assigned = To Do, in_progress = In Progress, completed = Complete.
-- blocked is retained for legacy Checking tasks already in the database.
create table if not exists public.engineer_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.engineer_projects(id) on delete cascade,
  assigned_to uuid references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'assigned',
  priority text not null default 'normal',
  due_date date,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.engineer_tasks add column if not exists project_id uuid references public.engineer_projects(id) on delete cascade;
alter table public.engineer_tasks add column if not exists assigned_to uuid references public.profiles(id) on delete cascade;
alter table public.engineer_tasks add column if not exists title text;
alter table public.engineer_tasks add column if not exists description text;
alter table public.engineer_tasks add column if not exists status text not null default 'assigned';
alter table public.engineer_tasks add column if not exists priority text not null default 'normal';
alter table public.engineer_tasks add column if not exists due_date date;
alter table public.engineer_tasks add column if not exists created_by uuid references public.profiles(id) on delete set null;
alter table public.engineer_tasks add column if not exists created_at timestamptz not null default now();
alter table public.engineer_tasks add column if not exists updated_at timestamptz not null default now();

-- Permit legacy project labels and current portal labels. Replace only status check constraints.
do $$ declare c record; begin
  for c in select conname from pg_constraint where conrelid='public.engineer_projects'::regclass and contype='c' and pg_get_constraintdef(oid) ilike '%status%' loop
    execute format('alter table public.engineer_projects drop constraint %I',c.conname);
  end loop;
end $$;
alter table public.engineer_projects add constraint engineer_projects_status_dakshyani_check
  check (status in ('assigned','planned','active','in_progress','on_hold','completed','pending','draft','paused','closed','cancelled','canceled')) not valid;
alter table public.engineer_projects validate constraint engineer_projects_status_dakshyani_check;

do $$ declare c record; begin
  for c in select conname from pg_constraint where conrelid='public.engineer_tasks'::regclass and contype='c' and pg_get_constraintdef(oid) ilike '%status%' loop
    execute format('alter table public.engineer_tasks drop constraint %I',c.conname);
  end loop;
end $$;
alter table public.engineer_tasks add constraint engineer_tasks_status_dakshyani_check
  check (status in ('assigned','todo','to_do','in_progress','blocked','checking','completed','complete','done','pending','on_hold','cancelled','canceled')) not valid;
alter table public.engineer_tasks validate constraint engineer_tasks_status_dakshyani_check;

-- Payment table used by the Freelancer earnings panel and Admin portal.
create table if not exists public.engineer_payments (
  id uuid primary key default gen_random_uuid(),
  engineer_id uuid references public.profiles(id) on delete cascade,
  project_id uuid references public.engineer_projects(id) on delete set null,
  amount numeric(12,2) not null default 0,
  currency text not null default 'INR',
  status text not null default 'pending',
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.engineer_payments add column if not exists engineer_id uuid references public.profiles(id) on delete cascade;
alter table public.engineer_payments add column if not exists project_id uuid references public.engineer_projects(id) on delete set null;
alter table public.engineer_payments add column if not exists amount numeric(12,2) not null default 0;
alter table public.engineer_payments add column if not exists currency text not null default 'INR';
alter table public.engineer_payments add column if not exists status text not null default 'pending';
alter table public.engineer_payments add column if not exists notes text;
alter table public.engineer_payments add column if not exists created_by uuid references public.profiles(id) on delete set null;
alter table public.engineer_payments add column if not exists created_at timestamptz not null default now();

-- Indexes used by the workspace queries.
create index if not exists engineer_projects_assigned_engineer_idx on public.engineer_projects(assigned_engineer_id);
create index if not exists engineer_tasks_assigned_to_idx on public.engineer_tasks(assigned_to);
create index if not exists engineer_tasks_project_id_idx on public.engineer_tasks(project_id);
create index if not exists engineer_payments_engineer_id_idx on public.engineer_payments(engineer_id);

-- RLS: freelancers see only their own assigned work; admins manage it.
alter table public.freelancer_profiles enable row level security;
alter table public.engineer_projects enable row level security;
alter table public.engineer_tasks enable row level security;
alter table public.engineer_payments enable row level security;

grant select, insert, update on public.freelancer_profiles to authenticated;
grant select on public.engineer_projects to authenticated;
grant select, update on public.engineer_tasks to authenticated;
grant select on public.engineer_payments to authenticated;
grant insert, update, delete on public.engineer_projects to authenticated;
grant insert, update, delete on public.engineer_tasks to authenticated;
grant insert, update, delete on public.engineer_payments to authenticated;

drop policy if exists freelancer_profiles_owner_select_dakshyani on public.freelancer_profiles;
create policy freelancer_profiles_owner_select_dakshyani on public.freelancer_profiles for select to authenticated
  using (user_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists freelancer_profiles_owner_insert_dakshyani on public.freelancer_profiles;
create policy freelancer_profiles_owner_insert_dakshyani on public.freelancer_profiles for insert to authenticated
  with check (user_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists freelancer_profiles_owner_update_dakshyani on public.freelancer_profiles;
create policy freelancer_profiles_owner_update_dakshyani on public.freelancer_profiles for update to authenticated
  using (user_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'))
  with check (user_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists engineer_projects_freelancer_select_dakshyani on public.engineer_projects;
create policy engineer_projects_freelancer_select_dakshyani on public.engineer_projects for select to authenticated
  using (assigned_engineer_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists engineer_projects_admin_all_dakshyani on public.engineer_projects;
create policy engineer_projects_admin_all_dakshyani on public.engineer_projects for all to authenticated
  using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'))
  with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists engineer_tasks_freelancer_select_dakshyani on public.engineer_tasks;
create policy engineer_tasks_freelancer_select_dakshyani on public.engineer_tasks for select to authenticated
  using (assigned_to=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists engineer_tasks_freelancer_update_dakshyani on public.engineer_tasks;
create policy engineer_tasks_freelancer_update_dakshyani on public.engineer_tasks for update to authenticated
  using (assigned_to=auth.uid()) with check (assigned_to=auth.uid());
drop policy if exists engineer_tasks_admin_all_dakshyani on public.engineer_tasks;
create policy engineer_tasks_admin_all_dakshyani on public.engineer_tasks for all to authenticated
  using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'))
  with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists engineer_payments_owner_select_dakshyani on public.engineer_payments;
create policy engineer_payments_owner_select_dakshyani on public.engineer_payments for select to authenticated
  using (engineer_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists engineer_payments_admin_all_dakshyani on public.engineer_payments;
create policy engineer_payments_admin_all_dakshyani on public.engineer_payments for all to authenticated
  using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'))
  with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

-- Private Storage bucket: users can access only files inside their own UUID folder.
insert into storage.buckets(id,name,public)
values('freelancer-private-files','freelancer-private-files',false)
on conflict(id) do update set public=false;

drop policy if exists freelancer_files_owner_select on storage.objects;
create policy freelancer_files_owner_select on storage.objects for select to authenticated
  using (bucket_id='freelancer-private-files' and ((storage.foldername(name))[1]=auth.uid()::text or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')));
drop policy if exists freelancer_files_owner_insert on storage.objects;
create policy freelancer_files_owner_insert on storage.objects for insert to authenticated
  with check (bucket_id='freelancer-private-files' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists freelancer_files_owner_update on storage.objects;
create policy freelancer_files_owner_update on storage.objects for update to authenticated
  using (bucket_id='freelancer-private-files' and (storage.foldername(name))[1]=auth.uid()::text)
  with check (bucket_id='freelancer-private-files' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists freelancer_files_owner_delete on storage.objects;
create policy freelancer_files_owner_delete on storage.objects for delete to authenticated
  using (bucket_id='freelancer-private-files' and (storage.foldername(name))[1]=auth.uid()::text);

-- Note: keep the existing profiles/Auth trigger and current_user_role()/is_admin() helpers.
-- Do not expose the service_role key in browser files.
