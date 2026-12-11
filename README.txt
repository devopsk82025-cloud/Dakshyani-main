Dakshyani Technologies — Company Management Recruitment Analytics

Files:
- index.html
- style.css
- script.js

Update:
- Adds a separate Recruitment Analytics section inside Admin > Company Management.
- Adds Company, Project, From date and To date filters plus Reset.
- Shows total projects, applications, shortlisted/interview, selected, in-progress and completed totals.
- Shows company-wise application status breakdown and selection/delivery progress.
- Uses existing Supabase tables: profiles, company_profiles, jobs and applications.
- Does not require SQL or database changes.
- Keeps Registered Companies, Assign Engineers to Company, Currently Assigned Engineers and Feedback Requests separate and intact.

Deployment:
1. Back up the current repository files.
2. Replace index.html, style.css and script.js with these files.
3. Commit/push to GitHub and wait for Vercel deployment to complete.
4. Hard refresh the Admin Portal (Ctrl + Shift + R).
5. Open Admin > Company Management and check Recruitment Analytics above Registered Companies.

No live Supabase account test was performed. The JavaScript syntax and package integrity were checked locally.
