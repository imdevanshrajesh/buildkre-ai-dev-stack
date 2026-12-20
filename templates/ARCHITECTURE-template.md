# Architecture — [Project Name]

Last updated: [YYYY-MM-DD]

## System Overview

[Describe the high-level purpose, user actors, and system boundaries.]

## Directory Structure

```text
.
├── app/                # Next.js App Router pages, layouts, and API routes
├── components/         # Reusable UI components (components/ui/ for shadcn/ui)
├── lib/                # Domain logic, Supabase clients, validation schemas
├── supabase/           # SQL migrations and Edge Functions
└── tests/              # Unit, integration, and Playwright E2E tests
```

## Data Flow & Boundaries

1. **Client Layer**: React Server Components render initial HTML; Client Components handle interactive state.
2. **Application Layer**: Next.js Route Handlers and Server Actions validate input schemas and enforce auth checks.
3. **Data Layer**: Supabase PostgreSQL with Row-Level Security (RLS) enabled on all user-accessible tables.

## Authentication & Authorization

- **Authentication**: [Describe Supabase Auth flow, SSR cookie middleware, session refresh.]
- **Authorization**: [List roles and summarize RLS policy guarantees per table.]

## External Integrations

| Service | Purpose | Failure Behavior |
| :--- | :--- | :--- |
| [Service Name] | [Role] | [Timeout / retry / fallback] |

## Architectural Decision Records (ADRs)

| ID | Decision | Status | Date |
| :--- | :--- | :--- | :--- |
| ADR-001 | [Summary of decision] | Accepted | [YYYY-MM-DD] |
