# MAHARA — Skills & Opportunities Platform

Initial competition-ready foundation for a bilingual (Arabic/English) employment, services and vocational-learning platform.

## Included in this milestone
- Responsive landing page with modern navy/blue visual identity.
- Arabic RTL and English LTR language switching.
- Search interaction across starter service categories.
- Starter sections for services, jobs, academy and platform workflow.
- Demo job cards are clearly labeled as illustrative, not real vacancies.
- Health-check API route at `/api/health`.

## Requirements
- Node.js 18.17+
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000

## Important implementation status
This is Milestone 1 (frontend foundation). Login, database persistence, real professional listings, job applications, payments, training-provider onboarding and live map search are not yet connected. They are planned for subsequent milestones and must be implemented and tested before real customer use.

## Planned production architecture
- Next.js + TypeScript frontend
- PostgreSQL database
- Auth with role-based access (client, professional, trainee, company, admin)
- API validation and authorization on the server
- Map provider integration with user-controlled location selection
- Audit trail for verification and moderation actions
- Privacy-by-design: precise addresses visible only when needed for an accepted service request