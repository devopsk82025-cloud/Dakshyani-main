-- Deeksha Consultancy recruitment workflow (additive migration)
-- Does not alter profiles, freelancer_profiles, jobs, applications, engineer_projects,
-- engineer_tasks, or any existing Student/Engineer dashboard tables.
-- Run only after confirming public.profiles, public.is_admin(), and public.current_user_role() exist.

create extension if not exists pgcrypto;

create table if not exists public.recruitment_requirements (
  id uuid primary key default gen_random_uuid(),
  factory_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  vacancies integer not null default 1 check (vacancies > 0),
  skills text[] not null default '{}',
  experience_min numeric(4,1),
  salary_min numeric(12,2),
  salary_max numeric(12,2),
  location text not null,
  description text not null default '',
  joining_date date,
  status text not null default 'submitted'
    check (status in ('submitted','under_review','approved','rejected','in_progress','on_hold','filled','closed')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists recruitment_requirements_factory_idx on public.recruitment_requirements(factory_id, created_at desc);
create index if not exists recruitment_requirements_status_idx on public.recruitment_requirements(status);

create table if not exists public.recruitment_requirement_assignments (
  id uuid primary key default gen_random_uuid(),
  requirement_id uuid not null references public.recruitment_requirements(id) on delete cascade,
  partner_id uuid not null references public.profiles(id) on delete cascade,
  assigned_by uuid not null references public.profiles(id),
  notes text,
  created_at timestamptz not null default now(),
  unique(requirement_id, partner_id)
);
create index if not exists recruitment_assignments_partner_idx on public.recruitment_requirement_assignments(partner_id, created_at desc);

create table if not exists public.recruitment_candidates (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.profiles(id) on delete restrict,
  requirement_id uuid references public.recruitment_requirements(id) on delete set null,
  candidate_name text not null,
  candidate_email text,
  candidate_phone text,
  candidate_title text,
  skills text[] not null default '{}',
  experience_years numeric(4,1),
  location text,
  linkedin_url text,
  resume_path text,
  availability text not null default 'not_sure',
  notes text,
  consent_confirmed boolean not null default false check (consent_confirmed = true),
  review_status text not null default 'submitted_to_admin'
    check (review_status in ('submitted_to_admin','under_review','approved','rejected','needs_information')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists recruitment_candidates_partner_idx on public.recruitment_candidates(partner_id, created_at desc);
create index if not exists recruitment_candidates_review_idx on public.recruitment_candidates(review_status);

create table if not exists public.recruitment_submissions (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.recruitment_candidates(id) on delete restrict,
  requirement_id uuid not null references public.recruitment_requirements(id) on delete restrict,
  submitted_by uuid not null references public.profiles(id),
  status text not null default 'submitted'
    check (status in ('submitted','shortlisted','rejected','on_hold','interview_scheduled','selected','offer_released','joined')),
  factory_notes text,
  admin_notes text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(candidate_id, requirement_id)
);
create index if not exists recruitment_submissions_requirement_idx on public.recruitment_submissions(requirement_id, submitted_at desc);
create index if not exists recruitment_submissions_candidate_idx on public.recruitment_submissions(candidate_id);

create or replace function public.recruitment_validate_official_submission()
returns trigger language plpgsql security definer set search_path = public as $$
declare candidate_review text; requirement_status text;
begin
  select review_status into candidate_review from public.recruitment_candidates where id=new.candidate_id;
  select status into requirement_status from public.recruitment_requirements where id=new.requirement_id;
  if candidate_review is distinct from 'approved' then
    raise exception 'Only Admin-approved candidates can be submitted to a factory.';
  end if;
  if requirement_status not in ('approved','in_progress') then
    raise exception 'The factory requirement must be approved before candidate submission.';
  end if;
  return new;
end; $$;
drop trigger if exists recruitment_validate_submission on public.recruitment_submissions;
create trigger recruitment_validate_submission before insert on public.recruitment_submissions for each row execute function public.recruitment_validate_official_submission();

create table if not exists public.recruitment_status_history (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.recruitment_submissions(id) on delete cascade,
  changed_by uuid not null references public.profiles(id),
  old_status text,
  new_status text not null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.recruitment_interviews (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.recruitment_submissions(id) on delete cascade,
  scheduled_at timestamptz not null,
  interview_type text not null default 'online',
  meeting_details text,
  interviewer_name text,
  outcome text not null default 'scheduled'
    check (outcome in ('scheduled','completed','passed','failed','rescheduled','cancelled')),
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

-- updated_at helper is scoped to these new recruitment tables only.
create or replace function public.recruitment_set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists recruitment_requirements_updated_at on public.recruitment_requirements;
create trigger recruitment_requirements_updated_at before update on public.recruitment_requirements for each row execute function public.recruitment_set_updated_at();
drop trigger if exists recruitment_candidates_updated_at on public.recruitment_candidates;
create trigger recruitment_candidates_updated_at before update on public.recruitment_candidates for each row execute function public.recruitment_set_updated_at();
drop trigger if exists recruitment_submissions_updated_at on public.recruitment_submissions;
create trigger recruitment_submissions_updated_at before update on public.recruitment_submissions for each row execute function public.recruitment_set_updated_at();

-- Audit every submission status change.
create or replace function public.recruitment_log_submission_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if TG_OP = 'INSERT' then
    insert into public.recruitment_status_history(submission_id, changed_by, old_status, new_status)
    values (new.id, coalesce(auth.uid(), new.submitted_by), null, new.status);
  elsif new.status is distinct from old.status then
    insert into public.recruitment_status_history(submission_id, changed_by, old_status, new_status)
    values (new.id, coalesce(auth.uid(), new.submitted_by), old.status, new.status);
  end if;
  return new;
end; $$;
drop trigger if exists recruitment_submission_status_audit on public.recruitment_submissions;
create trigger recruitment_submission_status_audit after insert or update of status on public.recruitment_submissions for each row execute function public.recruitment_log_submission_status();

alter table public.recruitment_requirements enable row level security;
alter table public.recruitment_requirement_assignments enable row level security;
alter table public.recruitment_candidates enable row level security;
alter table public.recruitment_submissions enable row level security;
alter table public.recruitment_status_history enable row level security;
alter table public.recruitment_interviews enable row level security;

grant select, insert, update on public.recruitment_requirements to authenticated;
grant select, insert, update, delete on public.recruitment_requirement_assignments to authenticated;
grant select, insert, update on public.recruitment_candidates to authenticated;
grant select, insert on public.recruitment_submissions to authenticated;
grant select on public.recruitment_status_history to authenticated;
grant select, insert, update on public.recruitment_interviews to authenticated;
-- Factories may change only the status and factory_notes on their own submissions.
revoke update on public.recruitment_submissions from authenticated;
grant update(status, factory_notes) on public.recruitment_submissions to authenticated;

-- Requirements: owning factory creates/views its own; Admin manages all; assigned partner reads approved/in-review briefs.
drop policy if exists recruitment_requirements_factory_select on public.recruitment_requirements;
create policy recruitment_requirements_factory_select on public.recruitment_requirements for select to authenticated using (factory_id = auth.uid() or public.is_admin() or (public.current_user_role() = 'partner' and exists (select 1 from public.recruitment_requirement_assignments a where a.requirement_id=id and a.partner_id=auth.uid())));
drop policy if exists recruitment_requirements_factory_insert on public.recruitment_requirements;
create policy recruitment_requirements_factory_insert on public.recruitment_requirements for insert to authenticated with check (factory_id = auth.uid() and public.current_user_role() = 'factory');
drop policy if exists recruitment_requirements_factory_update on public.recruitment_requirements;
create policy recruitment_requirements_admin_update on public.recruitment_requirements for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Assignments: Admin manages; partners can see only their own assignments.
drop policy if exists recruitment_assignments_select on public.recruitment_requirement_assignments;
create policy recruitment_assignments_select on public.recruitment_requirement_assignments for select to authenticated using (partner_id=auth.uid() or public.is_admin());
drop policy if exists recruitment_assignments_admin_insert on public.recruitment_requirement_assignments;
create policy recruitment_assignments_admin_insert on public.recruitment_requirement_assignments for insert to authenticated with check (public.is_admin());
drop policy if exists recruitment_assignments_admin_update on public.recruitment_requirement_assignments;
create policy recruitment_assignments_admin_update on public.recruitment_requirement_assignments for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists recruitment_assignments_admin_delete on public.recruitment_requirement_assignments;
create policy recruitment_assignments_admin_delete on public.recruitment_requirement_assignments for delete to authenticated using (public.is_admin());

-- Candidate sourcing: partner owns and submits; Admin reviews. Factories cannot see this pool.
create or replace function public.recruitment_factory_can_view_candidate(candidate_uuid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.recruitment_submissions s
    join public.recruitment_requirements r on r.id=s.requirement_id
    where s.candidate_id=candidate_uuid and r.factory_id=auth.uid()
  );
$$;

drop policy if exists recruitment_candidates_select on public.recruitment_candidates;
create policy recruitment_candidates_select on public.recruitment_candidates for select to authenticated using (partner_id=auth.uid() or public.is_admin() or public.recruitment_factory_can_view_candidate(id));
drop policy if exists recruitment_candidates_partner_insert on public.recruitment_candidates;
create policy recruitment_candidates_partner_insert on public.recruitment_candidates for insert to authenticated with check (
  partner_id=auth.uid() and public.current_user_role()='partner' and consent_confirmed=true
  and (requirement_id is null or exists(select 1 from public.recruitment_requirement_assignments a where a.requirement_id=recruitment_candidates.requirement_id and a.partner_id=auth.uid()))
);
drop policy if exists recruitment_candidates_admin_update on public.recruitment_candidates;
create policy recruitment_candidates_admin_update on public.recruitment_candidates for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Official factory submission: only Admin inserts. Partner can track own candidates' submission status.
drop policy if exists recruitment_submissions_select on public.recruitment_submissions;
create policy recruitment_submissions_select on public.recruitment_submissions for select to authenticated using (
  public.is_admin()
  or exists(select 1 from public.recruitment_requirements r where r.id=requirement_id and r.factory_id=auth.uid())
  or exists(select 1 from public.recruitment_candidates c where c.id=candidate_id and c.partner_id=auth.uid())
);
drop policy if exists recruitment_submissions_admin_insert on public.recruitment_submissions;
create policy recruitment_submissions_admin_insert on public.recruitment_submissions for insert to authenticated with check (public.is_admin() and submitted_by=auth.uid());
drop policy if exists recruitment_submissions_factory_update on public.recruitment_submissions;
create policy recruitment_submissions_factory_update on public.recruitment_submissions for update to authenticated using (exists(select 1 from public.recruitment_requirements r where r.id=requirement_id and r.factory_id=auth.uid())) with check (exists(select 1 from public.recruitment_requirements r where r.id=requirement_id and r.factory_id=auth.uid()));

-- History is visible to Admin, owning factory, and sourcing partner; writes happen only via trigger.
drop policy if exists recruitment_history_select on public.recruitment_status_history;
create policy recruitment_history_select on public.recruitment_status_history for select to authenticated using (
 public.is_admin()
 or exists(select 1 from public.recruitment_submissions s join public.recruitment_requirements r on r.id=s.requirement_id where s.id=submission_id and r.factory_id=auth.uid())
 or exists(select 1 from public.recruitment_submissions s join public.recruitment_candidates c on c.id=s.candidate_id where s.id=submission_id and c.partner_id=auth.uid())
);

-- Interview scheduling and updates are Admin-only; factory and sourcing partner can read relevant interviews.
drop policy if exists recruitment_interviews_select on public.recruitment_interviews;
create policy recruitment_interviews_select on public.recruitment_interviews for select to authenticated using (
 public.is_admin()
 or exists(select 1 from public.recruitment_submissions s join public.recruitment_requirements r on r.id=s.requirement_id where s.id=submission_id and r.factory_id=auth.uid())
 or exists(select 1 from public.recruitment_submissions s join public.recruitment_candidates c on c.id=s.candidate_id where s.id=submission_id and c.partner_id=auth.uid())
);
drop policy if exists recruitment_interviews_admin_write on public.recruitment_interviews;
create policy recruitment_interviews_admin_write on public.recruitment_interviews for all to authenticated using (public.is_admin()) with check (public.is_admin() and created_by=auth.uid());

-- Private resume bucket. Object path: partner-user-uuid/candidate-uuid/filename
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('recruitment-resumes','recruitment-resumes',false,10485760,array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do update set public=false, file_size_limit=10485760;

drop policy if exists recruitment_resume_partner_upload on storage.objects;
create policy recruitment_resume_partner_upload on storage.objects for insert to authenticated with check (
 bucket_id='recruitment-resumes' and (storage.foldername(name))[1]=auth.uid()::text and public.current_user_role()='partner'
);
drop policy if exists recruitment_resume_scoped_read on storage.objects;
create policy recruitment_resume_scoped_read on storage.objects for select to authenticated using (
 bucket_id='recruitment-resumes' and (
  public.is_admin()
  or ((storage.foldername(name))[1]=auth.uid()::text and exists(select 1 from public.recruitment_candidates c where c.id=((storage.foldername(name))[2])::uuid and c.partner_id=auth.uid()))
  or exists(select 1 from public.recruitment_candidates c join public.recruitment_submissions s on s.candidate_id=c.id join public.recruitment_requirements r on r.id=s.requirement_id where c.id=((storage.foldername(name))[2])::uuid and r.factory_id=auth.uid())
 )
);
drop policy if exists recruitment_resume_partner_delete on storage.objects;
create policy recruitment_resume_partner_delete on storage.objects for delete to authenticated using (
 bucket_id='recruitment-resumes' and (storage.foldername(name))[1]=auth.uid()::text and public.current_user_role()='partner'
);

select table_name from information_schema.tables where table_schema='public' and table_name like 'recruitment_%' order by table_name;
