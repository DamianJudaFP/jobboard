# Database Schema

Data models, relations, constraints, and configuration for the PostgreSQL database via Prisma ORM.

## Behavior

The database stores all persistent state: users, job listings, and applications. Prisma handles schema management, migrations, and query building. The schema enforces referential integrity and business rules at the database level.

## Models

### User

| Field | Type | Constraints |
|-------|------|------------|
| id | String | CUID, primary key |
| email | String | Unique |
| passwordHash | String | — |
| firstName | String | — |
| lastName | String | — |
| role | UserRole | EMPLOYER or CANDIDATE |
| company | String? | Optional |
| bio | String? | Optional |
| resumeUrl | String? | Optional |
| location | String? | Optional |
| createdAt | DateTime | Auto-set |
| updatedAt | DateTime | Auto-updated |

Relations: `jobs Job[]`, `applications Application[]`

### Job

| Field | Type | Constraints |
|-------|------|------------|
| id | String | CUID, primary key |
| title | String | — |
| slug | String | Unique |
| description | String | — |
| requirements | String? | Optional |
| status | JobStatus | DRAFT, PUBLISHED, CLOSED, ARCHIVED |
| type | JobType | FULL_TIME, PART_TIME, CONTRACT, FREELANCE, INTERNSHIP |
| experienceLevel | ExperienceLevel | ENTRY, MID, SENIOR, LEAD, EXECUTIVE |
| workMode | WorkMode | ONSITE, REMOTE, HYBRID |
| location | String? | Optional |
| salaryMin | Int? | Optional |
| salaryMax | Int? | Optional |
| skills | String[] | PostgreSQL array |
| benefits | String[] | PostgreSQL array |
| applicationDeadline | DateTime? | Optional |
| createdAt | DateTime | Auto-set |
| updatedAt | DateTime | Auto-updated |
| employerId | String | Foreign key → User |

Relations: `employer User`, `applications Application[]`
Table mapping: `jobs`

### Application

| Field | Type | Constraints |
|-------|------|------------|
| id | String | CUID, primary key |
| coverLetter | String? | Optional |
| resumeUrl | String? | Optional |
| status | ApplicationStatus | PENDING, REVIEWING, SHORTLISTED, INTERVIEW, OFFERED, REJECTED, WITHDRAWN |
| notes | String? | Optional (employer notes) |
| createdAt | DateTime | Auto-set |
| updatedAt | DateTime | Auto-updated |
| jobId | String | Foreign key → Job, cascade delete |
| candidateId | String | Foreign key → User, cascade delete |

Unique constraint: `[jobId, candidateId]` — one application per candidate per job
Relations: `job Job`, `candidate User`
Table mapping: `applications`

## Enums

- **UserRole**: EMPLOYER, CANDIDATE
- **JobStatus**: DRAFT, PUBLISHED, CLOSED, ARCHIVED
- **JobType**: FULL_TIME, PART_TIME, CONTRACT, FREELANCE, INTERNSHIP
- **ExperienceLevel**: ENTRY, MID, SENIOR, LEAD, EXECUTIVE
- **WorkMode**: ONSITE, REMOTE, HYBRID
- **ApplicationStatus**: PENDING, REVIEWING, SHORTLISTED, INTERVIEW, OFFERED, REJECTED, WITHDRAWN

## Prisma Configuration

- Provider: `postgresql`
- Generator: `prisma-client-js` with output to `../generated/client`
- Datasource URL from `DATABASE_URL` environment variable

## Implementation Files

- `packages/database/prisma/schema.prisma` — Full schema definition (models, enums, relations)
- `packages/database/src/index.ts` — PrismaClient export, type re-exports, enum re-exports
- `packages/database/src/seed.ts` — Seed script (sample employer, candidate, jobs, application)
- `apps/api/src/prisma/prisma.module.ts` — Global Prisma module for NestJS
- `apps/api/src/prisma/prisma.service.ts` — PrismaClient lifecycle management (connect/disconnect)

## Status

Implemented
