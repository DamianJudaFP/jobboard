# Application Review & Management (Employer)

Employers review applications for their job listings and manage application status.

## Behavior

### View Applications

- Employers view applications for a specific job by navigating from the dashboard job listings
- Each application shows: candidate name, email, cover letter, resume URL, submission date, and current status
- Ownership verification: employers can only view applications for their own jobs

### Update Status

- Employers can update an application's status through the pipeline
- Status options: PENDING → REVIEWING → SHORTLISTED → INTERVIEW → OFFERED / REJECTED
- Employers can add notes when updating status (e.g., interview feedback, rejection reason)

### Candidate Info

- Application details include the candidate's first name, last name, and email
- Resume URL links externally if provided

## API Endpoints

| Method | Path | Auth | Body / Params | Response |
|--------|------|------|---------------|----------|
| GET | `/api/applications/job/:jobId` | JWT + EMPLOYER | — | Application[] with candidate info |
| PATCH | `/api/applications/:id/status` | JWT + EMPLOYER | `{ status, notes? }` | Updated application object |

## Implementation Files

### Backend

- `apps/api/src/applications/applications.controller.ts` — Job applications and status update endpoints
- `apps/api/src/applications/applications.service.ts` — Application queries with ownership verification, status updates
- `apps/api/src/applications/dto/update-status.dto.ts` — Update status DTO with validation

### Frontend

- `apps/web/src/app/(dashboard)/dashboard/applications/page.tsx` — Applications management page (employer view)
- `apps/web/src/hooks/use-applications.ts` — `useJobApplications(jobId)` hook for fetching job applications

## Status

Implemented
