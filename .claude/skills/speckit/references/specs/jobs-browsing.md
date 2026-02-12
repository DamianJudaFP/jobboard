# Job Browsing (Public)

Public-facing job discovery — searching, filtering, and viewing job details.

## Behavior

### Browse Jobs

- The jobs page displays all PUBLISHED jobs in a paginated list
- Each job is shown as a card with title, company, location, type, experience level, work mode, salary range, and skills
- Default pagination: 10 jobs per page

### Search

- Free-text search across job title, description, and skills
- Search is case-insensitive and uses Prisma `contains` with `insensitive` mode

### Filters

- **Job Type**: FULL_TIME, PART_TIME, CONTRACT, FREELANCE, INTERNSHIP
- **Experience Level**: ENTRY, MID, SENIOR, LEAD, EXECUTIVE
- **Work Mode**: ONSITE, REMOTE, HYBRID
- Filters are applied as query parameters and combined with AND logic

### Pagination

- Page-based pagination with configurable page size
- API returns: `{ data, total, page, limit, totalPages }`
- Frontend displays page navigation controls

### Job Detail

- Each job has a detail page at `/jobs/:slug`
- Shows full job information: title, company, employer name, description, requirements, salary, skills, benefits, deadline, and posting date
- Includes an "Apply" button for authenticated candidates (opens ApplyDialog)

## API Endpoints

| Method | Path | Auth | Query Params | Response |
|--------|------|------|-------------|----------|
| GET | `/api/jobs` | No | `search?, type?, experienceLevel?, workMode?, page?, limit?` | `{ data: Job[], total, page, limit, totalPages }` |
| GET | `/api/jobs/:slug` | No | — | Job object with employer info |

## Implementation Files

### Backend

- `apps/api/src/jobs/jobs.controller.ts` — Public job listing and detail endpoints
- `apps/api/src/jobs/jobs.service.ts` — Query building with filters, search, pagination
- `apps/api/src/jobs/dto/job-filters.dto.ts` — Filter/pagination query DTO

### Frontend

- `apps/web/src/app/(public)/jobs/page.tsx` — Jobs listing page with filters and pagination
- `apps/web/src/app/(public)/jobs/[slug]/page.tsx` — Job detail page
- `apps/web/src/components/jobs/job-card.tsx` — Job card component
- `apps/web/src/components/jobs/job-filters.tsx` — Search and filter controls
- `apps/web/src/hooks/use-jobs.ts` — `usePublicJobs()` hook for fetching and filtering

## Status

Implemented
