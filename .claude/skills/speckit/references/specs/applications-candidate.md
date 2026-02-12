# Application Submission & Tracking (Candidate)

Candidates apply to published jobs and track their application status.

## Behavior

### Apply to Job

- Candidates click "Apply" on a job detail page, opening a dialog
- The dialog accepts an optional cover letter and optional resume URL
- The application is submitted to the API and associated with the candidate and job
- Duplicate prevention: a candidate cannot apply to the same job twice (enforced by unique constraint on `[jobId, candidateId]`)
- Validation: the job must be in PUBLISHED status to accept applications

### My Applications

- Candidates view all their submitted applications on the dashboard
- Each application shows: job title, company, application date, and current status
- Applications are sorted by most recent first

### Status Tracking

- Application statuses: PENDING, REVIEWING, SHORTLISTED, INTERVIEW, OFFERED, REJECTED, WITHDRAWN
- Candidates can see their current status but cannot change it (status updates are employer-only)

## API Endpoints

| Method | Path | Auth | Body | Response |
|--------|------|------|------|----------|
| POST | `/api/applications` | JWT + CANDIDATE | `{ jobId, coverLetter?, resumeUrl? }` | Application object |
| GET | `/api/applications/my` | JWT + CANDIDATE | — | Application[] with job and employer info |

## Implementation Files

### Backend

- `apps/api/src/applications/applications.module.ts` — Applications module registration
- `apps/api/src/applications/applications.controller.ts` — Apply and my-applications endpoints
- `apps/api/src/applications/applications.service.ts` — Application creation with duplicate/status checks
- `apps/api/src/applications/dto/create-application.dto.ts` — Create application DTO

### Frontend

- `apps/web/src/app/(dashboard)/dashboard/applications/page.tsx` — My applications page (candidate view)
- `apps/web/src/components/applications/apply-dialog.tsx` — Apply dialog modal
- `apps/web/src/hooks/use-applications.ts` — `useMyApplications()` and `applyToJob()` hooks

## Status

Implemented
