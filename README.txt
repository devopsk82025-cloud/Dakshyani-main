Dakshyani Technologies - Read-only Bulk Reset Preview Package

This package is based on the latest supplied Dakshyani Admin Account Management ZIP.

Included files:
- index.html
- style.css
- script.js
- api/accounts.js

What changed:
- Added an Admin-only "Read-only Account Reset Preview" card to Admin > Accounts Management.
- Added the API action "preview-bulk-reset".
- The preview checks the exact five account IDs approved in the conversation against public.profiles and checks whether each corresponding Supabase Auth user can be found.
- The preview reports whether the stored email and role match the approved target list.

IMPORTANT SAFETY LIMITATIONS:
- This is a READ-ONLY preview. It does not delete or update profiles, Auth users, database records, Storage objects, or roles.
- This preview verifies account identities only. It does NOT yet enumerate all dependent database records or Storage objects. A successful identity preview is NOT approval to run a deletion.
- No bulk deletion action is included or enabled in this package.
- Admin accounts are not part of the hard-coded target list. The API still verifies the caller's Admin role before allowing the preview.

Approved identity targets:
- 4df3439e-60f0-4a8a-b083-2ec0b318650e | company01@gmail.com | company
- a4141d3a-9d89-44be-b26f-339f526b69a2 | kothapallideekshitha25@gmail.com | company
- 11e77ef2-e3b5-4111-8444-bf572fee8e66 | kothapallideekshitha6@gmail.com | freelancer
- e3067b3e-2c2c-4760-b8e6-24931adaee66 | factory01@gmail.com | partner (Factory UI)
- 4744a4c3-c811-450e-ab8e-10d0f7565100 | kothapallideekshitha24@gmail.com | partner (Factory UI)

Installation / testing:
1. Back up the current GitHub repository before replacing files.
2. Copy the included files into the matching repository paths. Keep api/accounts.js in the api folder.
3. Confirm Vercel has SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY), and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) configured.
4. Deploy to a preview environment first, if available.
5. Sign in with an Admin account and open Admin > Accounts Management.
6. Click "Preview Reset Targets" and inspect the returned JSON.
7. If any identity or role does not match, stop and do not proceed.

Existing API behavior and account creation/deletion code have otherwise been retained. Do not put the Supabase secret/service-role key in frontend files.

API URL reminder:
The existing script.js API URL configuration has been retained. Before final production deployment, confirm whether the absolute test URL should be changed back to the relative production path /api/accounts.
