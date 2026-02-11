# Frontend Layout & Routing

App shell, navigation, route structure, middleware, and shared UI components.

## Behavior

### App Shell

- Root layout wraps all pages with `AuthProvider` and `Navbar`
- Global styles via Tailwind CSS (`globals.css`)
- Inter font loaded via `next/font/google`

### Navbar

- Displays the JobBoard logo/brand link
- Public links: "Browse Jobs" (always visible)
- Authenticated links: "Dashboard" and "Logout" button
- Unauthenticated links: "Login" and "Register"
- Responsive layout with Tailwind

### Route Groups

- `(public)/` — Publicly accessible pages (login, register, jobs)
- `(dashboard)/dashboard/` — Protected pages requiring authentication

### Middleware

- Protects `/dashboard/*` routes: redirects to `/login?redirect=<path>` if no token cookie
- Redirects `/login` and `/register` to `/dashboard` if token cookie exists
- Runs on matcher: `/dashboard/:path*`, `/login`, `/register`

### Home Page

- Hero section with tagline and call-to-action buttons
- Features section highlighting platform capabilities
- Links to browse jobs and register

### Login Page

- Email and password fields
- Form validation with error display
- Redirect to `?redirect` param or `/dashboard` on success
- Link to register page

### Register Page

- Email, password, first name, last name fields
- Role selection (Employer/Candidate) as buttons
- Conditional company name field (shown for Employer role)
- Redirect to dashboard on success
- Link to login page

### UI Components

Reusable components in `components/ui/`:

- **Button** — Variants: primary (default), secondary, danger, ghost. Sizes: sm, md, lg. Supports disabled and loading states.
- **Card** — Container with shadow and rounded corners. Includes `CardContent` subcomponent.
- **Input** — Form input with optional label, error state, and full-width layout.
- **Textarea** — Multi-line input with optional label and rows configuration.
- **Select** — Dropdown with optional label, error state, and children `<option>` elements.
- **Badge** — Inline label with variants: default, success, warning, danger, info.
- **Pagination** — Page navigation with previous/next buttons and page numbers. Handles edge cases (single page, ellipsis).

## Implementation Files

### Layout & Pages

- `apps/web/src/app/layout.tsx` — Root layout (AuthProvider, Navbar, global styles)
- `apps/web/src/app/page.tsx` — Home page (hero, features)
- `apps/web/src/app/globals.css` — Tailwind base styles
- `apps/web/src/app/(public)/login/page.tsx` — Login page
- `apps/web/src/app/(public)/register/page.tsx` — Registration page

### Components

- `apps/web/src/components/layout/navbar.tsx` — Navigation bar
- `apps/web/src/components/ui/button.tsx` — Button component
- `apps/web/src/components/ui/card.tsx` — Card component
- `apps/web/src/components/ui/input.tsx` — Input component
- `apps/web/src/components/ui/textarea.tsx` — Textarea component
- `apps/web/src/components/ui/select.tsx` — Select component
- `apps/web/src/components/ui/badge.tsx` — Badge component
- `apps/web/src/components/ui/pagination.tsx` — Pagination component

### Middleware & Utilities

- `apps/web/src/middleware.ts` — Route protection middleware
- `apps/web/src/lib/utils.ts` — Utility functions (formatSalary, formatDate, formatEnumLabel, cn)

## Status

Implemented
