# MAHARA — Skills & Opportunities Platform

A bilingual Arabic/English Next.js MVP for service requests, professional accounts, job opportunities and learning paths.

## Included in this build

- Responsive Arabic RTL / English LTR experience.
- Local preview mode: create a profile, submit service requests, apply to sample listings, enrol in sample learning paths, publish sample jobs as a company profile and track activity. Preview data is stored in this browser only.
- Supabase-ready email/password authentication and shared records.
- Role-aware flows for customers, professionals, learners and approved companies.
- Service request queue for verified professionals, with an atomic database operation for accepting a request.
- Company job posting and review of received applications.
- User profile editing and dashboard history.
- Approximate browser location preview on OpenStreetMap after the user explicitly chooses to share location.
- Row Level Security policies and SQL schema in `supabase/schema.sql`.
- Draft Terms and Privacy pages (not legal advice; legal review is required before public launch).
- Health endpoint at `/api/health`.

## Preview mode vs. production mode

Without Supabase environment variables, the app uses local preview mode. It demonstrates the key workflows, but creates no real online accounts, does not share data between devices, does not dispatch requests to real providers and does not send applications to real employers. Data stays in the current browser.

To enable real online accounts and shared records:

1. Create a Supabase project.
2. Open the Supabase SQL Editor and run the complete `supabase/schema.sql` file.
3. In Supabase Auth settings, configure email confirmation and the Site URL / Redirect URLs after the site has a domain.
4. Copy `.env.example` to `.env.local` for local work, and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or your project's publishable/anon public key)
5. Add the same two public environment variables to the Vercel project and redeploy.

Never put a Supabase `service_role` or secret key in browser code or in a `NEXT_PUBLIC_` variable.

## Run locally

Requirements: Node.js 20.9 or later and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Check the app with:

```bash
npm run lint
npm run build
```

## Deploy

1. Import this repository into Vercel.
2. Configure the two public Supabase environment variables.
3. Deploy and visit `/api/health`.
4. Add the resulting domain to the Supabase Auth Site URL and Redirect URLs.
5. Test signup, confirmation, login and each role with separate test accounts.

## Roles and verification

Public signup can create customer, professional or learner profiles. Company and administrator roles must be granted manually by a trusted administrator after review. A professional account cannot accept real service requests until an administrator has verified it in the database. The profile owner cannot change their own role or verification flag.

Example administrative SQL, to be run only after actually reviewing the account:

```sql
-- Approve a company account:
update public.profiles set role = 'company' where id = 'REVIEWED-USER-UUID';

-- Verify an adult professional only after age (18+), identity, qualification,
-- licensing and safety checks have been completed:
update public.profiles set is_verified = true
where id = 'REVIEWED-USER-UUID' and role = 'professional';
```

Do not dispatch minors to hazardous, regulated or in-person trade work. In-person services require adult professionals, suitable supervision and compliance with local requirements. Users under 18 should involve a parent/guardian before arranging an in-person meeting and should not share an exact home address publicly.

## Still required before calling this a fully operational marketplace

The current build is a functional MVP foundation, not a fully launched business. The following require real partners, operational processes, further implementation and testing:

- A proper admin dashboard for company approval, identity/age checks, licensing and professional verification.
- A vetted provider directory, availability calendar, distance matching and dispatch workflow.
- In-app messaging, email/SMS notifications, customer support, cancellation, complaints and dispute handling.
- File/image uploads with private storage policies.
- Ratings and reviews with abuse prevention and moderation.
- Payment provider integration, receipts, refunds, fees and financial/legal review.
- Production-grade maps/geocoding/routing and location privacy review. The current map is only an approximate OpenStreetMap preview; it does not perform nearby-provider matching.
- Real employers, genuine job listings, signed training partners, course schedules and any accreditation claims.
- Arabic/English legal review, company details, privacy/data retention workflow, security review, backups and monitoring.

Demo job/course content is explicitly illustrative. It is not a real vacancy, a confirmed provider or an accredited course. Do not advertise sample listings as live opportunities.

## Validation note

Source syntax was checked locally. A full dependency install and production build could not be completed in the build environment because access to the npm registry timed out. Run `npm install`, `npm run lint` and `npm run build` on a connected machine or during Vercel deployment, and fix any reported issues before public use.
