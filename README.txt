Dakshyani Technologies - Admin Account Management Fix

Included files:
- index.html (current uploaded HTML; retained without unrelated edits)
- style.css (current uploaded CSS plus Admin delete-button and Factory badge spacing styles)
- script.js (Factory Directory rendering fix, Delete Account controls for all three account types, and the new shared confirmation modal)
- api/accounts.js (existing secure Vercel API extended with Company/Factory deletion)

Installation:
1. Replace the matching files in the GitHub repository with these files.
2. Keep api/accounts.js at exactly this path in the repository.
3. Confirm the Vercel environment variables are configured:
   - SUPABASE_URL
   - SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY)
   - SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)
4. Deploy to Vercel, then test in Admin > Account Management.

Deletion safety:
- Every delete action for Freelancer, Company and Factory uses the same compact in-page confirmation modal and requires typing DELETE.
- Freelancer deletion continues to use the existing Freelancer-specific cleanup and verification workflow.
- Company deletion is blocked if company engineer assignments or company feedback requests exist.
- Factory deletion is blocked if manpower requests, Factory jobs, or Factory feedback requests exist.
- These checks deliberately preserve recruitment/assignment/feedback history. Delete or reassign those records through the appropriate Admin workflows before deleting the account.
- Company-owned files in company-documents and Factory-owned logo files in factory-company-logos are removed from the account's user-ID folder before the Auth account is deleted.
- Server-side role verification prevents a non-Admin caller from invoking deletion.

Factory Directory fix:
- The computed factoryUnitName is now returned from the directory mapping and destructured in the card renderer, avoiding accidental browser named-element resolution ([object HTMLInputElement]).
- Address values equal to the organization or unit name are filtered from the card location.
- Factory status and request badges receive explicit flex spacing and no-wrap styling.

Validation performed:
- Node syntax check passed for script.js and api/accounts.js.
- Confirmed the old native prompt was removed from the Admin account deletion handler.

Important:
- Do not put the Supabase secret/service-role key in frontend files.
- The API endpoint URL in script.js is retained as supplied: local Live Server uses https://dakshyani.vercel.app/api/accounts; deployed site uses /api/accounts.
- Company/Factory deletion is intentionally fail-closed if a history query or Storage listing cannot be verified.
