# Workflow C: Application Development

Use this workflow for full-stack web applications using Next.js (App Router), React, TypeScript, and Supabase.

## Recommended Skills & Tools
- Skills: `/grill-me`, `/domain-modeling`, `/tdd`, `/diagnosing-bugs`, `/code-review`, `/buildkre-project-documentation`
- Tools: `Playwright`, `ESLint`, `Prettier`, `Semgrep`, `OSV-Scanner`, `Betterleaks`

## Steps

1. **Database Design (Supabase / PostgreSQL)**
   - Model entities and constraints from `GLOSSARY.md` via versioned SQL migrations (`supabase/migrations/`).
   - Generate strict TypeScript types from the database schema.
   - Enable Row-Level Security (RLS) on **every** user-facing table before exposing any query.
2. **Authentication & Authorisation**
   - Configure Supabase Auth (SSR cookie handling in Next.js middleware/proxy).
   - Enforce authorization at **both** the database layer (RLS policies) and server boundary (Server Actions / Route Handlers). Never rely on client-side checks alone.
3. **Backend & API Layer**
   - Validate all external inputs at the boundary with a schema validator (e.g., Zod).
   - Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side; never expose it in `NEXT_PUBLIC_*` variables.
   - Implement structured error handling with safe client messages (no stack traces or SQL errors leaked to users).
4. **Frontend Implementation**
   - Build Server Components for initial data loading and Client Components for interactive mutations/optimistic UI.
   - Handle loading, empty, and error states explicitly on every view.
5. **Test-Driven Implementation (`/tdd`)**
   - Write failing unit/integration tests at meaningful seams first (business logic, RLS policies, API validation).
   - Add Playwright E2E tests for critical user journeys (auth, core CRUD, billing/checkout if applicable).
   - For hard bugs or regressions, switch to `/diagnosing-bugs` to establish a deterministic red/green repro loop before patching.
6. **Review & Document**
   - Run ESLint, Prettier, TypeScript (`tsc --noEmit`), and tests.
   - Run Workflow D (`workflows/code-review.md`) and update docs via `/buildkre-project-documentation`.
