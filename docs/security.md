# Security Architecture & Policies

## Core Principles

1. **No False Guarantees**: Automated scanners (`Semgrep`, `OSV-Scanner`, `Betterleaks`, `Trivy`, `CodeQL`) and AI security audits (`security-audit`) reduce risk but **never guarantee security**.
2. **No Automatic Suppression**: Findings must be triaged and verified manually before remediation or documented exclusion.
3. **Supply-Chain Hygiene**:
   - **Trivy (`CVE-2026-33634`, Mar 19, 2026)**: Use only `trivy >= v0.70.0` and `aquasecurity/trivy-action >= v0.36.0`, and pin GitHub Actions to full 40-character commit SHAs in production repos.
   - **CodeQL (`CVE-2026-149184`, Dec 2026)**: Use CLI `>= v2.27.7` and `github/codeql-action@v4`. Note that CodeQL CLI is proprietary for private repositories without GitHub Code Security (GHAS).
   - **Semgrep**: Disable telemetry (`--metrics=off` / `SEMGREP_SEND_METRICS=off`). Do not use archived `semgrep/semgrep-action`.
   - **Secret Scanning**: Prefer **Betterleaks** (MIT successor to maintenance-mode Gitleaks). Run offline (omit `--validate`) unless you explicitly want candidate secrets checked against external provider APIs.
4. **Sandboxing Untrusted Audits**: When running `/security-audit` on untrusted repositories, use a disposable Docker container/VM with the target repo mounted read-only and start the agent outside the target directory.
5. **Browser MCP Isolation**: Never connect `chrome-devtools-mcp` or `@playwright/mcp` to a browser profile holding personal or production credentials.
