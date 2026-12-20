# Workflow G: Deployment

Use this workflow before deploying any Buildkre application to staging or production.

> **Hard Safety Rule**: **Never deploy to production without explicit human approval.**

## Pre-Deployment Checklist

1. **Tests**: Unit, integration, and Playwright E2E suites pass cleanly on the target commit.
2. **Build & Typecheck**: `npm run lint`, `npx tsc --noEmit`, and `npm run build` succeed with zero errors.
3. **Security**:
   - Automated scans (`Semgrep`, `OSV-Scanner`, `Betterleaks`, `Trivy`) show zero unresolved Critical/High findings.
   - Supabase RLS policies verified on all tables; `SUPABASE_SERVICE_ROLE_KEY` is never exposed to the client bundle.
4. **Environment Configuration**:
   - Every variable in `.env.example` is provisioned in the target environment (e.g., Vercel project settings) with environment-appropriate values (no dev/staging keys in prod).
   - Database migrations are tested against a staging/preview branch first and are backward-compatible where zero-downtime rollout is required.
5. **Documentation**:
   - `CHANGELOG.md` updated for the release.
   - `README.md`, `ARCHITECTURE.md`, and `API.md` match the deployed version.
6. **Deployment Readiness & Rollback Plan**:
   - Preview deployment verified via browser inspection (`chrome-devtools-mcp` / `/browser`) and Lighthouse check.
   - Rollback procedure documented (Vercel instant rollback + DB migration revert strategy).
7. **Explicit Approval Gate**:
   - Present the readiness summary to the project owner and wait for explicit approval before triggering production deployment.
