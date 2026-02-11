# Job Management (Employer)

CRUD operations for job listings, available only to users with the EMPLOYER role.

## Behavior

### Create Job

- Employers fill out a form with: title, description, requirements, type, experience level, work mode, location, salary range, skills, benefits, application deadline, and status
- A URL-safe slug is generated from the title with a random suffix to ensure uniqueness
- Jobs can be saved as DRAFT or PUBLISHED
- Skills and benefits are entered as comma-separated values and stored as string arrays

### Edit Job

- Employers can edit any of their own jobs from the dashboard
- The job form is pre-populated with existing values
- Ownership is verified server-side — employers can only edit their own jobs

### Delete Job

- Employers can delete their own jobs
- Deleting a job cascades to delete all associated applications
- Ownership is verified server-side

### Status Lifecycle

- `DRAFT` — Not visible to candidates; can be edited and published
- `PUBLISHED` — Visible in public listings; candidates can apply
- `CLOSED` — No longer accepting applications; still visible to employer
- `ARCHIVED` — Hidden from all views; retained in database

### My Listings

- The employer dashboard shows all jobs owned by the current employer
- Each listing displays title, status, type, and application count
- Employers can edit, delete, or view applications for each job

## API Endpoints

| Method | Path | Auth | Body / Params | Response |
|--------|------|------|---------------|----------|
| POST | `/api/jobs` | JWT + EMPLOYER | `{ title, description, requirements?, type, experienceLevel, workMode, location?, salaryMin?, salaryMax?, skills?, benefits?, applicationDeadline?, status? }` | Job object |
| PUT | `/api/jobs/:id` | JWT + EMPLOYER | Partial job fields | Updated job object |
| DELETE | `/api/jobs/:id` | JWT + EMPLOYER | — | `{ message }` |
| GET | `/api/jobs/my/listings` | JWT + EMPLOYER | — | Job[] with `_count.applications` |

## Implementation Files

### Backend

- `apps/api/src/jobs/jobs.module.ts` — Jobs module registration
- `apps/api/src/jobs/jobs.controller.ts` — Job CRUD endpoints with auth guards
- `apps/api/src/jobs/jobs.service.ts` — Job creation, update, delete, slug generation, ownership checks
- `apps/api/src/jobs/dto/create-job.dto.ts` — Create job DTO with validation rules
- `apps/api/src/jobs/dto/update-job.dto.ts` — Update job DTO (partial, extends create)

### Frontend

- `apps/web/src/app/(dashboard)/dashboard/jobs/page.tsx` — My job listings page
- `apps/web/src/app/(dashboard)/dashboard/jobs/new/page.tsx` — Create/edit job page
- `apps/web/src/components/jobs/job-form.tsx` — Job form component (create and edit modes)
- `apps/web/src/hooks/use-jobs.ts` — `useMyJobs()` hook for employer job CRUD

## Status

Implemented
