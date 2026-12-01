# Deeksha Consultancy — role-based portal update

## Included
- `index.html`, `style.css`, `script.js`: updated existing public site and shared role dashboards.
- `admin-login.html`: separate administrator sign-in page (`/admin-login.html`).
- `supabase-config.js`: browser-safe Supabase configuration placeholders. Keep your real existing values when deploying.
- `supabase/dashboard_upgrade.sql`: one-time migration for rank, rates, project status tracking and company freelancer-directory access.
- `supabase/schema.sql`: original base schema supplied with the project; do not rerun it if already applied.

## Account roles
- Student uses the existing `freelancer` role.
- Partner / Recruitment Agency uses `partner`.
- Company uses `factory`.
- Admin uses `admin` and signs in only at `admin-login.html`.

## Dashboard features
- Freelancer: completed and active project counts from applications, admin-assigned rank, editable hourly rate, profile, published projects and applications.
- Partner / Agency: agency profile, published opportunities, company referrals, consent-attested candidate submissions, referral pipeline, performance metrics, fixed/percentage commissions and payout requests.
- Company: publish jobs/projects, manage manpower requests, view suggested freelancer profiles, and mark applications In progress or Completed.
- Admin: approve accounts, manage agency partners, review candidate/company referral pipelines, configure fixed/percentage commission rules, create commission records and review payout requests, manage jobs/manpower requests, and assign freelancer rank from 0 to 100.

## Agency Partner Portal upgrade

See `PARTNER_PORTAL_DEPLOYMENT.md`. Run `supabase/partner_portal_upgrade.sql` once, then run `supabase/activate_partner_coolreddysravan.sql` after confirming that the email exists in Supabase Auth and `public.profiles`. The activation script sets the account role to `partner` and status to `approved`; it does not create a Supabase Auth user or change a password.

## Deployment sequence
1. Back up the GitHub repository currently connected to Vercel.
2. Your existing Engineer Dashboard is already deployed and working; do not rerun its previous migrations. For the new agency features, run `supabase/partner_portal_upgrade.sql` once as described in `PARTNER_PORTAL_DEPLOYMENT.md`.
3. Copy the contents of this `deeksha_work` folder into the root of the GitHub website repository. Keep the existing `supabase-config.js` values; do not replace them with placeholders.
4. Commit and push to GitHub; wait for Vercel deployment.
5. Visit `/admin-login.html` for Admin. Other roles use the homepage Login button and select the matching account type.
6. Test with separate approved test accounts. New registrations remain pending until an Admin approves them.

Never put a Supabase `service_role` or secret key in browser files. Only the Project URL and Publishable/anon key belong in `supabase-config.js`.

## Notes
- Project counts reflect actual application rows. A company can update an application to `in_progress` or `completed` from its Project applications section.
- Rank is controlled by Admin; freelancers can edit their rate and profile but cannot change their own rank.
- Suggested partner opportunities come from published jobs. Suggested company talent comes from freelancer profiles already created in the portal.
- This is a frontend/database integration starter. Before production, test all RLS policies with separate accounts and add any business-specific matching, commission calculation, candidate-consent and privacy workflows your agency requires.
