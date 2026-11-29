# Owner Hub (demo)

One place to run several businesses: companies, staff, hiring, rosters, timesheets, pay, money and documents.

**This is a demo.** All businesses, people and numbers are made up, and data is saved only in the visitor's own browser (localStorage). Use **Reset demo data** at the top to start again.

## Try it
- Switch **Viewing as** between Owner, Manager and Staff member to see what each person sees.
- Owner/Manager: Dashboard, Companies, Staff, Hiring, Roster, Timesheets, Pay, Money, Documents.
- Staff: My shifts, Clock in/out, Leave requests, Policies.
- Public careers page: `#careers`. Applications appear on the Hiring board.

## Before using with real staff
This version has no real login or shared database, so don't enter real staff data. The real version needs:
- Proper logins and roles (owner / manager / staff)
- A secure database (e.g. Supabase with row-level security)
- Payroll tax and Single Touch Payroll through ATO-approved software (e.g. Xero)
- Real award rates from fairwork.gov.au

Files: `index.html`, `style.css`, `app.js`.
