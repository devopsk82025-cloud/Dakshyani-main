-- Deeksha Consultancy: Freelancer Stub dashboard migration
-- Keeps profiles.role = 'freelancer'. Additive changes only.
-- Confirm freelancer_profiles.user_id exists before running.

ALTER TABLE public.freelancer_profiles
  ADD COLUMN IF NOT EXISTS professional_title text,
  ADD COLUMN IF NOT EXISTS skills text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS portfolio_url text,
  ADD COLUMN IF NOT EXISTS github_url text,
  ADD COLUMN IF NOT EXISTS github_projects jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS experience_years numeric,
  ADD COLUMN IF NOT EXISTS hourly_rate numeric,
  ADD COLUMN IF NOT EXISTS rate_currency text DEFAULT 'INR';

ALTER TABLE public.freelancer_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS freelancer_profiles_owner_select ON public.freelancer_profiles;
CREATE POLICY freelancer_profiles_owner_select ON public.freelancer_profiles
  FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS freelancer_profiles_owner_insert ON public.freelancer_profiles;
CREATE POLICY freelancer_profiles_owner_insert ON public.freelancer_profiles
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS freelancer_profiles_owner_update ON public.freelancer_profiles;
CREATE POLICY freelancer_profiles_owner_update ON public.freelancer_profiles
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

GRANT SELECT, INSERT, UPDATE ON public.freelancer_profiles TO authenticated;

-- Existing engineer_projects, engineer_tasks and engineer_payments tables/policies
-- are preserved and are used by the Freelancer UI:
-- engineer_projects.assigned_engineer_id
-- engineer_tasks.assigned_to
-- engineer_payments.engineer_id
-- freelancer_profiles.user_id
