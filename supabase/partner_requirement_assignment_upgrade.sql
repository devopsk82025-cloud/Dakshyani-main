-- Deekistha Consultancy: factory manpower requirement assignment to partner agencies.
-- Additive migration: does not alter student/freelancer, engineer, company, or admin records.
-- Run in Supabase SQL Editor after taking a database backup.

CREATE TABLE IF NOT EXISTS public.partner_requirement_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  manpower_request_id uuid NOT NULL REFERENCES public.manpower_requests(id) ON DELETE CASCADE,
  partner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  admin_instructions text,
  status text NOT NULL DEFAULT 'assigned'
    CHECK (status IN ('assigned','reviewing','sourcing','candidates_submitted','on_hold','completed')),
  partner_notes text,
  candidate_count integer NOT NULL DEFAULT 0 CHECK (candidate_count >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (manpower_request_id, partner_id)
);

CREATE INDEX IF NOT EXISTS idx_partner_requirement_assignments_partner
  ON public.partner_requirement_assignments(partner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_partner_requirement_assignments_request
  ON public.partner_requirement_assignments(manpower_request_id);

ALTER TABLE public.partner_requirement_assignments ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.partner_requirement_assignments TO authenticated;

-- Admin can assign requirements and see every partner's progress.
DROP POLICY IF EXISTS partner_requirement_assignments_admin_all ON public.partner_requirement_assignments;
CREATE POLICY partner_requirement_assignments_admin_all
  ON public.partner_requirement_assignments
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- A partner can only see and update assignments addressed to their own account.
DROP POLICY IF EXISTS partner_requirement_assignments_partner_select ON public.partner_requirement_assignments;
CREATE POLICY partner_requirement_assignments_partner_select
  ON public.partner_requirement_assignments
  FOR SELECT TO authenticated
  USING (partner_id = auth.uid() AND public.current_user_role() = 'partner');

DROP POLICY IF EXISTS partner_requirement_assignments_partner_update ON public.partner_requirement_assignments;
CREATE POLICY partner_requirement_assignments_partner_update
  ON public.partner_requirement_assignments
  FOR UPDATE TO authenticated
  USING (partner_id = auth.uid() AND public.current_user_role() = 'partner')
  WITH CHECK (partner_id = auth.uid() AND public.current_user_role() = 'partner');

-- Let partners read the factory requirement details only when Admin assigned them.
DROP POLICY IF EXISTS manpower_requests_assigned_partner_read ON public.manpower_requests;
CREATE POLICY manpower_requests_assigned_partner_read
  ON public.manpower_requests
  FOR SELECT TO authenticated
  USING (
    public.current_user_role() = 'partner'
    AND EXISTS (
      SELECT 1
      FROM public.partner_requirement_assignments pra
      WHERE pra.manpower_request_id = manpower_requests.id
        AND pra.partner_id = auth.uid()
    )
  );

COMMENT ON TABLE public.partner_requirement_assignments IS
  'Admin-to-partner assignment of factory manpower requirements with partner sourcing progress visible to Admin.';
