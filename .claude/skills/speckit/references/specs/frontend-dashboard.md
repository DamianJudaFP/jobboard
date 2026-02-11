# Dashboard Views

Role-based dashboard pages for employers and candidates.

## Behavior

### Main Dashboard

- Single dashboard page at `/dashboard` that renders different content based on the user's role
- Loads user data from AuthProvider context

### Employer Dashboard

- **Stats**: Total jobs posted, published jobs count, total applications received
- **Recent Jobs**: List of recently posted jobs with status badges and application counts
- **Actions**: "Post a New Job" button linking to the job creation form, "View All Listings" link
- Data fetched via `useMyJobs()` hook

### Candidate Dashboard

- **Stats**: Total applications submitted, pending applications, interview invitations
- **Recent Applications**: List of recent applications with job title, company, status badge, and date
- **Actions**: "Browse Jobs" button linking to the public jobs page
- Data fetched via `useMyApplications()` hook

### Dashboard Sub-Pages

- `/dashboard/jobs` — Employer's job listings management (see jobs-management spec)
- `/dashboard/jobs/new` — Create/edit job form (see jobs-management spec)
- `/dashboard/applications` — Application views (candidate: my applications; employer: job applications with status management)

## Implementation Files

- `apps/web/src/app/(dashboard)/dashboard/page.tsx` — Main dashboard with role-based rendering
- `apps/web/src/app/(dashboard)/dashboard/jobs/page.tsx` — Employer job listings
- `apps/web/src/app/(dashboard)/dashboard/jobs/new/page.tsx` — Create/edit job page
- `apps/web/src/app/(dashboard)/dashboard/applications/page.tsx` — Applications view (both roles)
- `apps/web/src/hooks/use-jobs.ts` — Job data hooks
- `apps/web/src/hooks/use-applications.ts` — Application data hooks

## Status

Implemented
