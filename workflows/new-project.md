# Workflow A: New Project

Use this workflow when starting a greenfield Buildkre project (typically Next.js + React + TypeScript + Supabase on Vercel) before writing application code.

## Recommended Skills
- `/grill-me` (requirement interrogation)
- `/brainstorming` (approach exploration and design gate)
- `/domain-modeling` (entities, ubiquitous language, ADRs)
- `/frontend-design` (initial visual direction)

## Step-by-Step Process

1. **Interrogate the Idea (`/grill-me`)**
   - Resolve every ambiguous branch of the product idea before opening an editor.
   - Distinguish facts (look up docs/constraints) from decisions (ask the stakeholder explicitly).
2. **Research Implementation Alternatives**
   - Evaluate candidate libraries, Supabase features (Auth, RLS, Edge Functions, Realtime), and hosting limits.
   - Verify license terms (check GSAP, React Bits, Aceternity UI, and Remotion terms if applicable).
3. **Define the Core Specification**
   Document the following sections in `docs/spec.md` (or `docs/superpowers/specs/`):
   - **Functional Requirements**: Core user journeys, edge cases, and explicit non-goals (out of scope for v1).
   - **Non-Functional Requirements**: Latency targets, Lighthouse budgets, accessibility (WCAG AA), security posture, and data retention.
   - **User Roles & Permissions**: Actor matrix mapped directly to Supabase Auth roles and Row-Level Security (RLS) policies.
   - **Data Models (`/domain-modeling`)**: Entities, relationships, invariants, and `GLOSSARY.md` definitions.
   - **Architecture**: System boundaries, server vs. client components, API routes/Server Actions, and ADRs in `docs/adr/`.
   - **Technology Choices**: Justified stack selections with pinned major versions.
   - **Design Direction (`/frontend-design`)**: Brand tone, typography pairing, 4-6 base color tokens, and layout structure.
4. **Produce & Approve the Implementation Plan**
   - Break work into vertical tracer-bullet milestones with clear acceptance criteria and test seams.
   - **Hard Gate**: Do not scaffold production code until the written specification and implementation plan are explicitly approved.
