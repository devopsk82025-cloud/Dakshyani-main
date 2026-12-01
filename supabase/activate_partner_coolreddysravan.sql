-- Run AFTER partner_portal_upgrade.sql.
-- The Supabase Auth user must already exist and have a public.profiles row.
-- This does not change the user's password or create an Auth user.
DO $$
DECLARE
  v_partner_id uuid;
BEGIN
  SELECT id INTO v_partner_id
  FROM public.profiles
  WHERE lower(email) = lower('coolreddysravan@gmail.com')
  LIMIT 1;

  IF v_partner_id IS NULL THEN
    RAISE EXCEPTION 'No public.profiles row found for coolreddysravan@gmail.com. First create/register this user in Supabase Authentication, then run this script again.';
  END IF;

  UPDATE public.profiles
  SET role = 'partner', account_status = 'approved'
  WHERE id = v_partner_id;

  INSERT INTO public.partner_agency_profiles (partner_id, contact_email)
  VALUES (v_partner_id, 'coolreddysravan@gmail.com')
  ON CONFLICT (partner_id) DO UPDATE
  SET contact_email = EXCLUDED.contact_email,
      updated_at = now();
END $$;

SELECT id, full_name, email, role, account_status
FROM public.profiles
WHERE lower(email) = lower('coolreddysravan@gmail.com');
