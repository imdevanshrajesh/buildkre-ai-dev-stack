# Workflow F: Documentation

Use this workflow after completing a feature milestone, before open-sourcing a repo, or prior to deployment.

## Recommended Skill
- `/buildkre-project-documentation` (custom Buildkre skill)

## Steps

1. **Inspect Source of Truth**: Read `package.json`, routes, migrations, workflows, and `process.env` usage directly in the repo.
2. **Sync Core Docs**:
   - `README.md` (overview, prerequisites, setup, commands, structure, license)
   - `ARCHITECTURE.md` (system diagram/boundaries, data flow, schema/RLS, ADRs)
   - `API.md` (actual endpoints, Server Actions, auth rules, schemas, status codes)
   - `CONTRIBUTING.md`, `CHANGELOG.md`, `SECURITY.md`
   - Installation, deployment, and `.env.example` + environment variable table
3. **Drift & Secret Audit**:
   - Confirm every documented command actually works.
   - Confirm every relative link resolves.
   - Confirm zero real API keys, tokens, or private secrets appear in docs or `.env.example`.
