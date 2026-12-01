# Deeksha Consultancy — Recruitment Workflow Add-on

This add-on is designed for the uploaded static HTML/CSS/JavaScript + Supabase application. It adds the factory → Admin → partner sourcing → Admin submission → factory review workflow without rewriting the existing Student/Engineer (internal role `freelancer`) dashboard.

## What was preserved

- `script.js` was not edited.
- `style.css`, `engineer-dashboard-theme.css`, `supabase-config.js`, and all existing dashboard and engineer taskboard files were not edited.
- Existing tables such as `profiles`, `freelancer_profiles`, `jobs`, `applications`, `engineer_projects`, `engineer_tasks`, and existing student/engineer records are not altered by the new migration.
- `index.html` only adds links to the two isolated recruitment assets.

The uploaded source calls the Student/Engineer account `freelancer` in Supabase. This add-on leaves that role and its dashboard unchanged.

## New files

- `recruitment-module.js` — adds recruitment tabs only for `partner`, `factory`, and `admin` accounts.
- `recruitment-workflow.css` — isolated styles for the new recruitment tabs.
- `supabase/recruitment_workflow_upgrade.sql` — additive tables, RLS policies, audit history, interview table, and private resume bucket policies.

## Workflow

1. Factory users submit job requirements.
2. Admin reviews requirements and assigns approved requirements to partner agencies.
3. Partners see only requirements assigned to them and source candidates. Resume uploads go to a private bucket.
4. Admin reviews partner-sourced candidates and marks them approved/rejected/needs information.
5. Only Admin can create an official candidate submission against an approved factory requirement.
6. Factory users see only candidates officially submitted to their own requirements and update the candidate status.
7. Submission status changes are recorded in `recruitment_status_history`.

## Deployment steps

1. Download/backup the current GitHub repository and take a Supabase database backup.
2. In Supabase SQL Editor, confirm that `public.profiles`, `public.current_user_role()`, and `public.is_admin()` exist. The existing project uses those helpers.
3. Review and run `supabase/recruitment_workflow_upgrade.sql` once. It creates only `recruitment_*` tables/functions/policies and the `recruitment-resumes` private bucket. It does not run or replace the old schema or dashboard migrations.
4. Keep your existing `supabase-config.js` values. It must contain only the Supabase Project URL and publishable/anon key; never put a service-role key in browser code.
5. Deploy the updated `index.html` and the two new recruitment asset files (`recruitment-module.js`, `recruitment-workflow.css`) alongside the existing files. Keep all other existing project files.
6. Test with separate approved Factory, Partner, and Admin accounts. Test the Student/Engineer account separately and confirm its existing dashboard, projects, tasks, profile, and earnings still load.

## Security behavior

- Partner: can read assigned requirements, create/read their own sourced candidate records, and track Admin review/submission status. Cannot create official factory submissions or view another partner's candidates.
- Admin: can review requirements/candidates, assign requirements, and submit approved candidates to factories.
- Factory: can read its own requirements and candidates submitted against those requirements; can update only submission `status` and `factory_notes` columns.
- Resume files are stored in a private bucket. The browser requests a short-lived signed URL after Supabase authorizes the current user.

## Important production checks

- This code has passed JavaScript syntax checks, but the SQL has not been executed against your live Supabase project and cannot be considered deployed until you run it and verify the policies.
- Confirm the database role mapping is still `freelancer`, `partner`, `factory`, `admin` and that the profile approval state is `approved` for test accounts.
- The current project supports one `profiles.role` per account. This add-on does not migrate users to a multi-role model.
- Test RLS with real separate accounts. Do not test all portals while signed in as Admin.
- Candidate consent checkbox is an attestation; add your formal candidate privacy notice/consent process before production use.
- Interview table and status audit table are included in the schema; the current UI focuses on sourcing, review, official submission, and factory status changes.
