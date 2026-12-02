DAKSHYANI PORTAL - UPDATED FILE SET

FILES
- index.html: updated main website; Freelancer entry points open the dedicated auth page.
- script.js: existing Supabase portal script with repaired Stub Freelancer Profile page, verified task updates, profile uploads and performance analytics navigation.
- style.css: current dashboard styles plus profile upload styles.
- freelancer-login.html / freelancer-auth.js / freelancer-auth.css: dedicated Freelancer Login, Register and Forgot Password flow.
- supabase-config.js: your existing browser-safe project URL and publishable key; keep this file beside index.html.
- supabase-schema.sql: additive tables/columns, RLS and private Storage bucket setup.

DEPLOY
1. Make a backup of your current website folder.
2. Replace index.html, script.js and style.css with these updated files.
3. Add freelancer-login.html, freelancer-auth.js and freelancer-auth.css to the same folder.
4. Keep your existing supabase-config.js in that same folder. Do not use a service_role key in browser code.
5. Open Supabase Dashboard -> SQL Editor and run supabase-schema.sql. Review the SQL and confirm the table names/columns match your existing project before running it; it is designed to preserve existing rows and add the fields the UI uses.
6. In Supabase Dashboard -> Authentication -> URL Configuration, add your deployed URL plus /freelancer-login.html as an allowed Redirect URL. For local testing, add your local development URL plus /freelancer-login.html.
7. Deploy the files together to the same Vercel project.

AUTH BEHAVIOUR
- Freelancer registration creates an Auth user with role metadata freelancer. Your existing profiles creation trigger must create the matching public.profiles row and set account_status to pending (or your current default).
- Login checks profiles.role='freelancer' and account_status='approved' before redirecting to index.html.
- Password reset returns to freelancer-login.html?recovery=1.

FILES
- Resume: PDF only, maximum 10 MB.
- Profile photo: JPG/PNG/WebP, maximum 5 MB.
- Both are stored in a private Supabase Storage bucket under the authenticated user's UUID folder.

IMPORTANT
- Existing roles remain freelancer, partner, company and admin. The UI label Factory continues to use the existing partner role.
- Existing Freelancer dashboard styling/navigation is preserved, with Performance analytics added to the Stub navigation.
- The task update now checks that Supabase actually returned the updated task row. If it reports no row, check assigned_to and the RLS policy rather than assuming the update succeeded.
- The SQL adds/adjusts status constraints to support current and common legacy project/task statuses. If your database has a custom status value outside the included lists, send me that value before running the migration so we can add it safely.
