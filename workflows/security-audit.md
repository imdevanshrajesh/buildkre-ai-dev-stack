# Workflow E: Security Audit

Use this workflow before production releases, after auth/payment changes, or during periodic security reviews.

> **Important**: Automated scanners and AI-assisted reviews catch known patterns and lead to real bugs, but **never guarantee security**. Every finding must be verified manually before remediation or sign-off, and findings must **never** be automatically suppressed.

## Recommended Skills & Tools
- Skill: `/security-audit` (`cloudflare/security-audit-skill`)
- Tools: `Semgrep`, `OSV-Scanner`, `Betterleaks` (or `Gitleaks`), `Trivy`, `CodeQL`

## Steps

1. **Run Automated Scanners**
   Execute the local audit script (`./tools/security/run-local-audit.sh <target-dir>`) or GitHub Actions `.github/workflows/security.yml`:
   - **SAST**: `semgrep scan --config auto --metrics=off`
   - **Dependencies (SCA)**: `osv-scanner scan source -r .`
   - **Secrets**: `betterleaks dir .` / `betterleaks git .` (omit `--validate` for offline scanning)
   - **Containers / IaC**: `trivy fs .` and `trivy config .` (ensure `trivy >= v0.70.0`)
   - **Semantic SAST (public repos / licensed GHAS)**: CodeQL (`v4` action / CLI `>= v2.27.7`)
2. **AI-Assisted Review (`/security-audit`)**
   - For untrusted or third-party repositories, run the agent inside a **disposable Docker container/VM** with the repo mounted read-only.
   - Start the agent outside the target repo so repo-controlled config files are not auto-loaded.
   - Focus review on authentication, authorization (Supabase RLS), multi-tenant isolation, server actions, webhooks, and file uploads.
3. **Verify Every Finding**
   - Confirm exploitability or concrete reachability (eliminate false positives only with documented evidence; never blindly ignore alerts).
4. **Document the Audit Report**
   Record every confirmed or pending finding with all 7 required fields:
   - **Vulnerability** (title + CWE/OWASP category if known)
   - **Severity** (Critical / High / Medium / Low / Informational)
   - **Affected Files** (exact file paths and line ranges)
   - **Evidence** (scanner rule ID, code snippet, or reproduction trace — redact all secrets!)
   - **Impact** (what an attacker can read, modify, or disrupt)
   - **Recommended Remediation** (exact code/config change)
   - **Verification Status** (`Open`, `Verified Vulnerable`, `Remediated & Re-tested`, or `Verified False Positive` with rationale)
