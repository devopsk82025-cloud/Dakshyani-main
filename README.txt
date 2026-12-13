Dakshyani Technologies — Permanent Non-Admin Account Reset

PACKAGE CONTENTS
- index.html — Accounts Management panel with a permanent bulk-delete control.
- style.css — Existing project styles, preserved.
- script.js — Admin-only bulk reset UI and typed DELETE confirmation.
- api/accounts.js — Admin-authenticated Vercel API with an exact five-account allowlist.
- sql/purge_non_admin_account_data.sql — Dependency-aware database cleanup function.

EXACT DELETION SCOPE
- Company: 4df3439e-60f0-4a8a-b083-2ec0b318650e (company01@gmail.com)
- Company: a4141d3a-9d89-44be-b26f-339f526b69a2 (kothapallideekshitha25@gmail.com)
- Freelancer: 11e77ef2-e3b5-4111-8444-bf572fee8e66 (kothapallideekshitha6@gmail.com)
- Factory / database role partner: e3067b3e-2c2c-4760-b8e6-24931adaee66 (factory01@gmail.com)
- Factory / database role partner: 4744a4c3-c811-450e-ab8e-10d0f7565100 (kothapallideekshitha24@gmail.com)

Admin accounts are not in the allowlist. No role changes are performed. The SQL function validates the exact five IDs and expected profile roles, discovers dependent rows through the live public-schema foreign-key graph, and deletes dependent rows from deepest child to parent. It intentionally leaves profiles in place until the API deletes each Auth user; the profiles-to-auth cascade then removes the profile. The function is callable only by service_role.

IMPORTANT DEPLOYMENT ORDER
1. In Supabase SQL Editor, review and run sql/purge_non_admin_account_data.sql. This creates a restricted function; it does not delete data until called by the API.
2. Replace the matching project files in GitHub with this package. Keep api/accounts.js at this exact path.
3. Confirm Vercel environment variables: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY), and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY). Never put the secret key in frontend files.
4. In script.js, confirm the API URL is relative for the deployed site (/api/accounts). The existing local-development branch may use https://dakshyani.vercel.app/api/accounts to reach the deployed API from Live Server.
5. Deploy to Vercel. Sign in as Admin, open Accounts Management, and use “Permanently Delete All Five Accounts”. Type DELETE in the confirmation dialog.

WHAT THE API DOES
- Re-verifies the logged-in caller is an Admin.
- Re-verifies each exact target UUID, email, and expected role before mutation. A missing profile is accepted only if its Auth user is already absent (safe retry).
- Lists and removes target-owned Company documents, Factory logos, Freelancer-owned files, target-UUID folders in known document buckets, and all files in the manpower-candidate-photos bucket (including orphaned photos) through the Supabase Storage API.
- Calls the SQL function to remove all dependent public database rows in FK dependency order.
- Deletes the five Supabase Auth users through the Auth Admin API. The profiles rows are removed by the existing Auth FK cascade.
- Verifies each Auth user and profile is gone.

SAFETY / RECOVERY
- Do not use the old individual Delete Account buttons for this reset. Use the bulk reset action only.
- Storage and Auth APIs are not part of the same PostgreSQL transaction. If Storage cleanup fails, the API stops before database/Auth deletion. If the SQL function fails, Storage may already have been removed but Auth users are retained. If Auth deletion fails partway through, rerun the same bulk action only after reviewing the returned error; the SQL cleanup and missing Auth users are designed to be retryable.
- The SQL function uses the current public-schema FK graph, so new FK relationships added later are included automatically. It deletes rows reachable through public foreign keys from the five target profile rows. Review this behavior against the live data before execution because rows referencing target-owned jobs/projects/requests are treated as dependent records and are deleted too.
- Storage bucket listing and deletion are performed via Supabase Storage API, never direct SQL against storage.objects.
- No Supabase data has been deleted merely by applying the SQL file or deploying this package. Deletion occurs only when an authenticated Admin presses the bulk-delete button and types DELETE.

VALIDATION
- Run Node syntax checks for script.js and api/accounts.js before deployment.
- After deployment, inspect Vercel function logs and the API JSON result. The result must show success=true and all five finalChecks entries with profileGone=true and authGone=true.
- Confirm Admin sign-in remains available and Admin profiles remain present.
