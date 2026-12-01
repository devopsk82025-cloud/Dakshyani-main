# Agency Partner Portal — deployment and setup

This update extends the existing Deeksha Consultancy portal. It keeps the existing `freelancer`, `factory`, and `admin` role paths and adds a full agency-only partner workflow.

## Included partner features

- Agency profile: agency identity, contact, registration number, service locations, specialties and payout contact email.
- Company referrals: submit company leads, lead type, contact details and estimated opportunity value; view status and Admin notes.
- Candidate submissions: candidate details, opportunity association, skills, experience, location, LinkedIn/resume URL, availability and an explicit consent confirmation.
- Candidate and company-lead pipelines with Admin-managed statuses.
- Published opportunities for agency candidate matching.
- Commission ledger supporting fixed and percentage commissions, currency, source and approval/paid states.
- Payout requests. These are requests for Admin review and do not initiate a transfer.
- Performance metrics and recent activity.
- Admin Partner Management, partner account activation/deactivation using the existing profile account status, submission review, commission rules, commission creation/status and payout review.

## Deployment steps

1. Back up the current GitHub repository and Supabase database.
2. Deploy the updated `index.html`, `script.js`, and `style.css` from this package. Keep your current `supabase-config.js` URL and publishable/anon key; do not replace them with the example values.
3. In Supabase SQL Editor, run `supabase/partner_portal_upgrade.sql` once. It is additive and creates the three partner-specific tables while adding partner workflow fields to the existing `referrals`, `candidate_submissions`, and `commissions` tables. Review any SQL error before proceeding.
4. Ensure `coolreddysravan@gmail.com` already exists in Supabase Authentication and has a corresponding `public.profiles` row. If it does not exist, create/register the user first and complete any required email confirmation.
5. Run `supabase/activate_partner_coolreddysravan.sql`. It sets that profile to role `partner` and account status `approved`, and creates the agency profile row. It does not create an Auth user or change a password.
6. Sign in through the normal portal login and choose **Partner / Recruitment Agency**. Complete the Agency Profile section.
7. Sign in separately as Admin. Use Partner management to review the agency, Partner pipeline to review candidate/company submissions, and Partner commissions to set commission rules, create commissions and process payout requests.

## Commission behavior

- Fixed rule: `rate_value` is the fixed commission amount in the rule currency.
- Percentage rule: the Admin supplies a base amount and percentage when creating an individual commission; the browser calculates `base_amount * rate_value / 100` for display/submission. The database stores the resulting amount, base amount and rate for audit context.
- Commission records start as `pending`. Admin must approve and later mark them paid.
- Payout requests are tracked separately from commissions and must be handled by an authorized finance/admin process outside this static portal. No bank transfer or payment provider integration is performed by this code.

## Security and privacy notes

- RLS policies restrict agency profiles, referrals, candidate submissions, commission visibility and payout requests to the owning partner and Admin.
- Admin policies use the existing `public.is_admin()` helper expected by this project.
- Candidate submission requires the partner to confirm candidate permission. This is an attestation checkbox, not an electronic signature or legal consent-management system.
- Resume URLs should point to private, access-controlled storage. Do not paste public links to sensitive documents. A private Supabase Storage bucket and signed-URL workflow should be added before production use.
- The commission rules and records are commercial data. Validate RLS with a separate partner account and an Admin account before launch.
- The migration assumes the existing `profiles`, `jobs`, `referrals`, `candidate_submissions`, and `commissions` tables described/used by the current portal already exist, and that `public.is_admin()` is available.

## Existing portals preserved

The Engineer dashboard logic, Company dashboard logic, existing Admin user/engineer/jobs/manpower sections, and existing authentication/configuration files are retained. This package does not contain or expose a Supabase service-role key.

## Factory requirement assignment to Partner / Agency Workspace

Run `supabase/partner_requirement_assignment_upgrade.sql` after the existing partner portal migration. Admin opens **Partner pipeline**, selects a factory manpower requirement and a partner agency, and assigns it. The requirement then appears under **Assigned job requirements** in that partner's workspace. The partner can update sourcing status, candidate count and progress notes. Those updates appear in the Admin Portal under the same Partner pipeline assignment list. Partners can read only requirements assigned to their own account; they cannot edit the factory's original requirement details. The migration is additive and does not modify the Student/Engineer dashboard tables or role.
