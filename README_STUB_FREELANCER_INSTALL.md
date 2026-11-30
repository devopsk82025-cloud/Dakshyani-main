# Deeksha Consultancy — Stub Freelancer Dashboard

This package integrates the exact visual style of your uploaded Stub freelancer invoicing dashboard into the existing Deeksha Consultancy portal.

## Visible role change
- Website login text now says **Freelancer** instead of Engineer/Student.
- The Supabase role stays `freelancer`; no auth role values are changed.
- Admin, Partner and Company accounts keep their existing dashboard rendering.

## Stub-style features connected to your current Supabase schema
- Overview: monthly paid amount, pending payments, completed projects, completed tasks, income chart, project progress and recent task activity.
- Projects: project cards from `engineer_projects`.
- Tasks: To do / In progress / Checking / Done task board; task status updates are saved to `engineer_tasks`.
- Performance analytics: project completion graph calculated from task status.
- Payment tracker and income report: data from `engineer_payments`.
- Schedule: project and task due dates.
- Profile: title, skills, bio, portfolio, GitHub profile/projects, experience and hourly rate.
- Light/dark theme and responsive mobile navigation.
- The other Stub menu entries are present but show a truthful “not connected yet” empty state because the current Deeksha database does not have invoice/client/expense/message/reminder/activity tables. No fake data is displayed.

## Replace these website files
- `index.html`
- `script.js`
- `stub-freelancer.js`
- `stub-freelancer-overrides.css`
- `assets/css/stub-app.css`

Keep your existing `style.css` and `supabase-config.js`. Do not replace your real Supabase URL/anon key with the example file.

## Supabase
1. Back up the database.
2. Confirm `freelancer_profiles.user_id` is the UUID that matches `auth.uid()`.
3. Run `SUPABASE_FREELANCER_STUB_MIGRATION.sql` in Supabase SQL Editor.
4. Keep your existing engineer_projects, engineer_tasks and engineer_payments tables and RLS policies.

## Deploy
Commit and push the changed files to GitHub; Vercel will deploy the update. Sign in with an approved account whose `profiles.role` is `freelancer`.

## Note
This is an integration into your existing portal, not a standalone replacement website. The invoice/client/time-entry/expense modules are visual navigation placeholders until their database tables and admin workflows are added.
