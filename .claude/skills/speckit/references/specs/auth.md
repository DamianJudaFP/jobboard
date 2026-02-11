# Authentication & Authorization

User registration, login, session management, and route protection for the JobBoard platform.

## Behavior

### Registration

- Users register with email, password, first name, last name, and role (EMPLOYER or CANDIDATE)
- Employers may optionally provide a company name
- Password must be at least 6 characters
- Email must be unique — duplicate registration returns an error
- On success, returns a JWT token and user object

### Login

- Users log in with email and password
- Returns a JWT token and user object on success
- Invalid credentials return a 401 error

### Session Management

- JWT tokens expire after 7 days
- Tokens are stored in `localStorage` (for API requests) and as a cookie (for middleware)
- On app load, the AuthProvider calls `/api/auth/me` to validate the token and load the user
- Logout clears the token from both storage locations

### Route Protection

- **Backend**: `JwtAuthGuard` validates the Bearer token; `RolesGuard` checks the user's role against `@Roles()` metadata
- **Frontend**: Next.js middleware redirects unauthenticated users from `/dashboard/*` to `/login`; redirects authenticated users away from `/login` and `/register`

## API Endpoints

| Method | Path | Auth | Body | Response |
|--------|------|------|------|----------|
| POST | `/api/auth/register` | No | `{ email, password, firstName, lastName, role, company? }` | `{ token, user }` |
| POST | `/api/auth/login` | No | `{ email, password }` | `{ token, user }` |
| GET | `/api/auth/me` | JWT | — | `{ id, email, firstName, lastName, role, company?, ... }` |

## Implementation Files

### Backend

- `apps/api/src/auth/auth.module.ts` — Auth module registration (Passport, JWT)
- `apps/api/src/auth/auth.controller.ts` — Register, login, and me endpoints
- `apps/api/src/auth/auth.service.ts` — Password hashing (bcryptjs), JWT generation, user lookup
- `apps/api/src/auth/strategies/jwt.strategy.ts` — Passport JWT strategy (Bearer token extraction)
- `apps/api/src/auth/guards/jwt-auth.guard.ts` — JWT authentication guard
- `apps/api/src/auth/guards/roles.guard.ts` — Role-based authorization guard
- `apps/api/src/auth/decorators/current-user.decorator.ts` — `@CurrentUser()` request decorator
- `apps/api/src/auth/decorators/roles.decorator.ts` — `@Roles()` metadata decorator
- `apps/api/src/auth/dto/register.dto.ts` — Registration DTO with validation
- `apps/api/src/auth/dto/login.dto.ts` — Login DTO with validation

### Frontend

- `apps/web/src/providers/auth-provider.tsx` — AuthContext with login, register, logout, token management
- `apps/web/src/middleware.ts` — Route protection middleware (cookie-based token check)
- `apps/web/src/app/(public)/login/page.tsx` — Login page with redirect support
- `apps/web/src/app/(public)/register/page.tsx` — Registration page with role selection
- `apps/web/src/lib/api.ts` — API client with Bearer token injection

## Status

Implemented
