-- Deeksha Consultancy: Agency Partner Portal upgrade
-- Additive migration: preserves existing Engineer, Company and Admin records.
-- Run once in Supabase SQL Editor after taking a database backup.

-- Extend existing partner submission tables with the fields used by the agency portal.
ALTER TABLE IF EXISTS public.referrals
  ADD COLUMN IF NOT EXISTS lead_type text,
  ADD COLUMN IF NOT EXISTS estimated_value numeric(14,2),
  ADD COLUMN IF NOT EXISTS currency text DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS admin_notes text,
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'submitted',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE IF EXISTS public.candidate_submissions
  ADD COLUMN IF NOT EXISTS candidate_title text,
  ADD COLUMN IF NOT EXISTS location text,
  ADD COLUMN IF NOT EXISTS linkedin_url text,
  ADD COLUMN IF NOT EXISTS resume_url text,
  ADD COLUMN IF NOT EXISTS availability text,
  ADD COLUMN IF NOT EXISTS consent_confirmed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS admin_notes text,
  ADD COLUMN IF NOT EXISTS job_id uuid REFERENCES public.jobs(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'submitted',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE IF EXISTS public.commissions
  ADD COLUMN IF NOT EXISTS commission_type text DEFAULT 'fixed',
  ADD COLUMN IF NOT EXISTS rate_value numeric(14,4),
  ADD COLUMN IF NOT EXISTS base_amount numeric(14,2),
  ADD COLUMN IF NOT EXISTS source_type text,
  ADD COLUMN IF NOT EXISTS source_id uuid,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS payout_reference text,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

-- Dedicated agency profile: one profile per approved partner login.
CREATE TABLE IF NOT EXISTS public.partner_agency_profiles (
  partner_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  agency_name text,
  contact_person text,
  contact_email text,
  phone text,
  website text,
  registration_number text,
  country text,
  city text,
  address text,
  specialties text[] NOT NULL DEFAULT '{}',
  service_regions text[] NOT NULL DEFAULT '{}',
  about text,
  payout_contact_email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Partner-specific commercial terms. Admin owns rule creation and activation.
CREATE TABLE IF NOT EXISTS public.partner_commission_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  commission_type text NOT NULL CHECK (commission_type IN ('fixed','percentage')),
  rate_value numeric(14,4) NOT NULL CHECK (rate_value > 0),
  currency text NOT NULL DEFAULT 'USD',
  applies_to text NOT NULL DEFAULT 'candidate_placement' CHECK (applies_to IN ('candidate_placement','company_referral','both')),
  notes text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Payout requests are requests only; they do not initiate a bank transfer.
CREATE TABLE IF NOT EXISTS public.partner_payout_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requested_amount numeric(14,2) NOT NULL CHECK (requested_amount > 0),
  currency text NOT NULL DEFAULT 'USD',
  payment_method text NOT NULL DEFAULT 'bank_transfer',
  payment_email text NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','approved','processing','paid','rejected')),
  admin_notes text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_referrals_partner_created ON public.referrals(partner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_candidates_partner_created ON public.candidate_submissions(partner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_commissions_partner_created ON public.commissions(partner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partner_payouts_partner_created ON public.partner_payout_requests(partner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partner_rules_partner_active ON public.partner_commission_rules(partner_id, is_active);

-- RLS: partners can read their own agency data and submit their own records.
-- Admin policies rely on the existing public.is_admin() helper used by this project.
ALTER TABLE public.partner_agency_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_commission_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_payout_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commissions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.partner_agency_profiles TO authenticated;
GRANT SELECT ON public.partner_commission_rules TO authenticated;
GRANT SELECT, INSERT ON public.partner_payout_requests TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.referrals TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.candidate_submissions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.commissions TO authenticated;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='partner_agency_profiles' AND policyname='partner_agency_profiles_owner_select') THEN
    CREATE POLICY partner_agency_profiles_owner_select ON public.partner_agency_profiles FOR SELECT TO authenticated USING (partner_id = auth.uid() AND public.current_user_role() = 'partner');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='partner_agency_profiles' AND policyname='partner_agency_profiles_owner_insert') THEN
    CREATE POLICY partner_agency_profiles_owner_insert ON public.partner_agency_profiles FOR INSERT TO authenticated WITH CHECK (partner_id = auth.uid() AND public.current_user_role() = 'partner');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='partner_agency_profiles' AND policyname='partner_agency_profiles_owner_update') THEN
    CREATE POLICY partner_agency_profiles_owner_update ON public.partner_agency_profiles FOR UPDATE TO authenticated USING (partner_id = auth.uid() AND public.current_user_role() = 'partner') WITH CHECK (partner_id = auth.uid() AND public.current_user_role() = 'partner');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='partner_agency_profiles' AND policyname='partner_agency_profiles_admin_all') THEN
    CREATE POLICY partner_agency_profiles_admin_all ON public.partner_agency_profiles FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='partner_commission_rules' AND policyname='partner_commission_rules_owner_select') THEN
    CREATE POLICY partner_commission_rules_owner_select ON public.partner_commission_rules FOR SELECT TO authenticated USING (partner_id = auth.uid() AND public.current_user_role() = 'partner');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='partner_commission_rules' AND policyname='partner_commission_rules_admin_all') THEN
    CREATE POLICY partner_commission_rules_admin_all ON public.partner_commission_rules FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='partner_payout_requests' AND policyname='partner_payout_requests_owner_select') THEN
    CREATE POLICY partner_payout_requests_owner_select ON public.partner_payout_requests FOR SELECT TO authenticated USING (partner_id = auth.uid() AND public.current_user_role() = 'partner');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='partner_payout_requests' AND policyname='partner_payout_requests_owner_insert') THEN
    CREATE POLICY partner_payout_requests_owner_insert ON public.partner_payout_requests FOR INSERT TO authenticated WITH CHECK (partner_id = auth.uid() AND public.current_user_role() = 'partner');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='partner_payout_requests' AND policyname='partner_payout_requests_admin_all') THEN
    CREATE POLICY partner_payout_requests_admin_all ON public.partner_payout_requests FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='referrals' AND policyname='partner_portal_referrals_owner_select') THEN
    CREATE POLICY partner_portal_referrals_owner_select ON public.referrals FOR SELECT TO authenticated USING ((partner_id = auth.uid() AND public.current_user_role() = 'partner') OR public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='referrals' AND policyname='partner_portal_referrals_owner_insert') THEN
    CREATE POLICY partner_portal_referrals_owner_insert ON public.referrals FOR INSERT TO authenticated WITH CHECK (partner_id = auth.uid() AND public.current_user_role() = 'partner');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='referrals' AND policyname='partner_portal_referrals_admin_update') THEN
    CREATE POLICY partner_portal_referrals_admin_update ON public.referrals FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='candidate_submissions' AND policyname='partner_portal_candidates_owner_select') THEN
    CREATE POLICY partner_portal_candidates_owner_select ON public.candidate_submissions FOR SELECT TO authenticated USING ((partner_id = auth.uid() AND public.current_user_role() = 'partner') OR public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='candidate_submissions' AND policyname='partner_portal_candidates_owner_insert') THEN
    CREATE POLICY partner_portal_candidates_owner_insert ON public.candidate_submissions FOR INSERT TO authenticated WITH CHECK (partner_id = auth.uid() AND public.current_user_role() = 'partner' AND consent_confirmed = true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='candidate_submissions' AND policyname='partner_portal_candidates_admin_update') THEN
    CREATE POLICY partner_portal_candidates_admin_update ON public.candidate_submissions FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='commissions' AND policyname='partner_portal_commissions_owner_select') THEN
    CREATE POLICY partner_portal_commissions_owner_select ON public.commissions FOR SELECT TO authenticated USING ((partner_id = auth.uid() AND public.current_user_role() = 'partner') OR public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='commissions' AND policyname='partner_portal_commissions_admin_insert') THEN
    CREATE POLICY partner_portal_commissions_admin_insert ON public.commissions FOR INSERT TO authenticated WITH CHECK (public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='commissions' AND policyname='partner_portal_commissions_admin_update') THEN
    CREATE POLICY partner_portal_commissions_admin_update ON public.commissions FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  -- Restrictive guardrails also constrain any older permissive policies on these sensitive tables.
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='referrals' AND policyname='partner_portal_referrals_restrict_select') THEN
    CREATE POLICY partner_portal_referrals_restrict_select ON public.referrals AS RESTRICTIVE FOR SELECT TO authenticated USING ((partner_id = auth.uid() AND public.current_user_role() = 'partner') OR public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='referrals' AND policyname='partner_portal_referrals_restrict_insert') THEN
    CREATE POLICY partner_portal_referrals_restrict_insert ON public.referrals AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((partner_id = auth.uid() AND public.current_user_role() = 'partner') OR public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='referrals' AND policyname='partner_portal_referrals_restrict_update') THEN
    CREATE POLICY partner_portal_referrals_restrict_update ON public.referrals AS RESTRICTIVE FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='candidate_submissions' AND policyname='partner_portal_candidates_restrict_select') THEN
    CREATE POLICY partner_portal_candidates_restrict_select ON public.candidate_submissions AS RESTRICTIVE FOR SELECT TO authenticated USING ((partner_id = auth.uid() AND public.current_user_role() = 'partner') OR public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='candidate_submissions' AND policyname='partner_portal_candidates_restrict_insert') THEN
    CREATE POLICY partner_portal_candidates_restrict_insert ON public.candidate_submissions AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK ((partner_id = auth.uid() AND public.current_user_role() = 'partner' AND consent_confirmed = true) OR public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='candidate_submissions' AND policyname='partner_portal_candidates_restrict_update') THEN
    CREATE POLICY partner_portal_candidates_restrict_update ON public.candidate_submissions AS RESTRICTIVE FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='commissions' AND policyname='partner_portal_commissions_restrict_select') THEN
    CREATE POLICY partner_portal_commissions_restrict_select ON public.commissions AS RESTRICTIVE FOR SELECT TO authenticated USING ((partner_id = auth.uid() AND public.current_user_role() = 'partner') OR public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='commissions' AND policyname='partner_portal_commissions_restrict_insert') THEN
    CREATE POLICY partner_portal_commissions_restrict_insert ON public.commissions AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK (public.is_admin());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='commissions' AND policyname='partner_portal_commissions_restrict_update') THEN
    CREATE POLICY partner_portal_commissions_restrict_update ON public.commissions AS RESTRICTIVE FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
  END IF;
END $$;

-- Verify that the migration created the required partner-specific tables.
SELECT table_name
FROM information_schema.tables
WHERE table_schema='public'
  AND table_name IN ('partner_agency_profiles','partner_commission_rules','partner_payout_requests')
ORDER BY table_name;
