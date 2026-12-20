---
name: buildkre-project-documentation
description: Generates and maintains complete, codebase-grounded project documentation (README.md, ARCHITECTURE.md, API.md, CONTRIBUTING.md, CHANGELOG.md, SECURITY.md, installation, deployment, and environment variable guides). Use when bootstrapping documentation for a new Buildkre repository, auditing docs for drift after major changes, or preparing a project for handover or release.
---

# Buildkre Project Documentation

Generate and maintain accurate, maintainable engineering documentation directly grounded in the actual repository state. Never invent endpoints, scripts, environment variables, or architecture layers that do not exist in the codebase.

## Activation Conditions

Use this skill when the user asks to:
- Create or refresh project documentation for a repository.
- Generate `README.md`, `ARCHITECTURE.md`, `API.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `SECURITY.md`, or deployment/environment docs.
- Audit existing documentation against the current codebase before a release or deployment.

Do **not** use this skill for inline code comments only, marketing copy, or external user help-center articles unrelated to the repository.

## Required Outputs

Ensure the following documentation artifacts exist and stay consistent with the repository (omit `API.md` only if the project exposes zero HTTP/RPC/CLI/library interfaces, and state why):

1. **`README.md`** — Project overview, core features, prerequisites, quick-start installation, local development commands, project structure, testing, and license.
2. **`ARCHITECTURE.md`** — System boundaries, component/module map, data flow, database/schema overview (e.g., Supabase tables & RLS boundaries), key architectural decisions (ADRs), and external integrations.
3. **`API.md`** — All HTTP routes, server actions, RPC functions, or exported library APIs: method/signature, auth requirement, request/response schemas, error codes, and concrete examples.
4. **`CONTRIBUTING.md`** — Branching/PR workflow, local setup, lint/format/test commands, commit conventions, and code review expectations.
5. **`CHANGELOG.md`** — Keep a Changelog format (`Unreleased`, versioned releases with `Added`, `Changed`, `Fixed`, `Security`, `Deprecated`, `Removed`).
6. **`SECURITY.md`** — Supported versions, private vulnerability reporting instructions, security scanning expectations, and disclosure timeline.
7. **Installation Instructions** — Exact OS prerequisites (macOS primary), package manager commands, database/migration setup, and verification command.
8. **Deployment Documentation** — Target platform (e.g., Vercel + Supabase), build/output settings, migration order, rollback steps, and explicit production approval gate.
9. **Environment Variable Documentation** — Complete `.env.example` plus a table in `README.md` or `docs/environment.md` listing variable name, required/optional status, scope (client `NEXT_PUBLIC_*` vs server-only), purpose, and safe placeholder format.

## Detailed Workflow

### Step 1 — Codebase Discovery (Read Before Writing)
Inspect the repository directly before drafting any text:
- Read `package.json`, `pyproject.toml`, `Dockerfile`, `docker-compose.yml`, and `.github/workflows/*`.
- Enumerate actual routes (`app/api/**`, `pages/api/**`, `supabase/functions/**`), schemas (`supabase/migrations/**`, `prisma/schema.prisma`), and scripts.
- Grep for environment variable references (`process.env.`, `os.environ`, `import.meta.env`) to build the exact variable inventory.
- Check existing docs and git log (`git log -n 20 --oneline`) to preserve accurate history in `CHANGELOG.md`.

### Step 2 — Gap & Drift Analysis
Compare existing documentation against Step 1 findings:
- Flag outdated commands, removed scripts, undocumented env vars, or mismatched API routes.
- Identify missing required documents from the 9 required outputs.

### Step 3 — Draft & Update Documents
Write or update each document cleanly:
- Use concrete, copy-pasteable commands verified against `package.json` or actual scripts.
- Clearly separate **client-exposed** variables (e.g., `NEXT_PUBLIC_*`) from **server-only secrets** (e.g., `SUPABASE_SERVICE_ROLE_KEY`).
- **Never** copy real `.env` values, API keys, tokens, or private URLs into any doc or `.env.example`.
- Cross-link documents consistently (`README.md` -> `ARCHITECTURE.md`, `API.md`, `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`).

### Step 4 — Verification Pass
Before finishing:
1. Verify every relative markdown link points to an existing file.
2. Verify every documented command exists in `package.json`, `Makefile`, or `scripts/`.
3. Verify every env var referenced in code appears in `.env.example` and the env var table.
4. Run a quick secret check to ensure zero real credentials leaked into docs.

## Quality Requirements

- **Grounded**: Every file path, command, route, and env var must match the current repository.
- **Concise & Scannable**: Use clear headings, tables for structured parameters, and copy-pasteable code blocks. Avoid promotional fluff.
- **Honest about Gaps**: If deployment credentials, contact emails, or hosting details are unknown, insert explicit placeholders (e.g., `[security@example.com]`) and list them for the user.
- **Safe**: Never fabricate security guarantees or auto-publish changes.

## References

- Keep a Changelog: https://keepachangelog.com/
- Semantic Versioning: https://semver.org/
- Buildkre templates in this repository: `templates/README-template.md`, `templates/ARCHITECTURE-template.md`, `templates/SECURITY-template.md`
