# Infrastructure & Build

Monorepo configuration, build orchestration, deployment, and shared packages.

## Behavior

### pnpm Workspace

- Root `pnpm-workspace.yaml` defines workspace packages: `apps/*` and `packages/*`
- Dependencies between packages use workspace protocol (`workspace:*`)
- Single lockfile at root (`pnpm-lock.yaml`)

### Turborepo

- `turbo.json` defines task pipeline:
  - `build`: depends on `^build` (build dependencies first), caches `.next/**` and `dist/**`
  - `dev`: no cache, persistent (long-running)
  - `lint`: depends on `^build`
  - `generate`: no cache (Prisma client generation)
- Root scripts: `build`, `dev`, `lint`, `db:generate`, `db:push`, `db:seed`, `db:studio`

### Vercel Deployment

#### API (`apps/api/vercel.json`)

- Builds with `pnpm run vercel-build` (Prisma generate + NestJS build)
- Single serverless function at `api/index.ts`
- Function includes `dist/**` and database `generated/**`
- All routes rewrite to the serverless function
- CORS headers applied to all responses (Access-Control-Allow-Origin: *, methods, headers)
- `turbo-ignore` skips deploy if `@jobboard/api` unchanged

#### Web (`apps/web/vercel.json`)

- Standard Next.js deployment (framework auto-detected)
- `turbo-ignore` skips deploy if `@jobboard/web` unchanged

### Shared Packages

#### @jobboard/database

- Prisma schema at `prisma/schema.prisma`
- Exports PrismaClient, model types (User, Job, Application), and all enums
- Seed script creates sample data (employer, candidate, jobs, application)
- Compiled to `dist/` via TypeScript

#### @jobboard/shared-types

- TypeScript interfaces and enums shared between API and Web
- Enums: UserRole, JobStatus, JobType, ExperienceLevel, WorkMode, ApplicationStatus
- Interfaces: IUser, IJob, ICreateJob, IUpdateJob, IJobFilters, IApplication, ICreateApplication, IUpdateApplicationStatus, IRegister, ILogin, IAuthResponse, IPaginatedResponse, IApiError
- Compiled to `dist/` via TypeScript

#### @jobboard/eslint-config

- **base.js** — Base ESLint rules
- **nestjs.js** — NestJS-specific rules
- **nextjs.js** — Next.js-specific rules

#### @jobboard/tsconfig

- **base.json** — Strict TypeScript, ES module interop, skip lib check
- **nestjs.json** — CommonJS module, decorator metadata
- **nextjs.json** — ESNext module, JSX preserve, no emit

### Environment Variables

| Variable | Used By | Description |
|----------|---------|-------------|
| `DATABASE_URL` | API, Database | PostgreSQL connection string |
| `JWT_SECRET` | API | JWT signing secret |
| `API_PORT` | API | Local dev port (default: 3001) |
| `FRONTEND_URL` | API | Allowed CORS origins |
| `NEXT_PUBLIC_API_URL` | Web | API base URL for frontend |

## Implementation Files

### Root

- `package.json` — Root workspace scripts and devDependencies
- `pnpm-workspace.yaml` — Workspace package definitions
- `turbo.json` — Turborepo pipeline configuration
- `.npmrc` — pnpm configuration
- `.env.example` — Environment variable template
- `.gitignore` — Git ignore rules
- `.vercelignore` — Vercel deploy ignore rules

### API Config

- `apps/api/package.json` — API dependencies and scripts
- `apps/api/tsconfig.json` — API TypeScript config
- `apps/api/tsconfig.build.json` — API build TypeScript config
- `apps/api/nest-cli.json` — NestJS CLI config (SWC builder)
- `apps/api/vercel.json` — Vercel deployment config (serverless, CORS, rewrites)
- `apps/api/api/index.ts` — Serverless function entry point
- `apps/api/src/main.ts` — NestJS bootstrap (CORS, validation pipe, port)
- `apps/api/src/app.module.ts` — Root NestJS module
- `apps/api/src/common/http-exception.filter.ts` — Global exception filter

### Web Config

- `apps/web/package.json` — Web dependencies and scripts
- `apps/web/tsconfig.json` — Web TypeScript config
- `apps/web/next.config.ts` — Next.js configuration
- `apps/web/tailwind.config.ts` — Tailwind CSS configuration
- `apps/web/postcss.config.mjs` — PostCSS configuration
- `apps/web/vercel.json` — Vercel deployment config

### Shared Packages

- `packages/database/package.json` — Database package config
- `packages/database/tsconfig.json` — Database TypeScript config
- `packages/database/prisma/schema.prisma` — Prisma schema
- `packages/database/src/index.ts` — Database exports
- `packages/database/src/seed.ts` — Database seed script
- `packages/shared-types/package.json` — Shared types package config
- `packages/shared-types/tsconfig.json` — Shared types TypeScript config
- `packages/shared-types/src/index.ts` — Shared type definitions
- `packages/eslint-config/package.json` — ESLint config package
- `packages/eslint-config/base.js` — Base ESLint config
- `packages/eslint-config/nestjs.js` — NestJS ESLint config
- `packages/eslint-config/nextjs.js` — Next.js ESLint config
- `packages/tsconfig/package.json` — TSConfig package
- `packages/tsconfig/base.json` — Base TypeScript config
- `packages/tsconfig/nestjs.json` — NestJS TypeScript config
- `packages/tsconfig/nextjs.json` — Next.js TypeScript config

## Status

Implemented
