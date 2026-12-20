# Security Policy — [Project Name]

## Supported Versions

| Version | Supported |
| :--- | :---: |
| `main` / latest release | Yes |
| Older releases | No |

## Reporting a Vulnerability

Please do **not** open a public GitHub issue for security vulnerabilities.

Report vulnerabilities privately via:
- **GitHub Security Advisories** (preferred): `https://github.com/[org]/[repo]/security/advisories/new`
- **Email**: `[security@example.com]`

Include:
1. Affected component, file path, or endpoint.
2. Minimal steps to reproduce or proof-of-concept (redact any real credentials).
3. Potential impact assessment.

We aim to acknowledge reports within 48 hours and provide a remediation timeline within 7 days.

## Security Practices

- Static analysis (`Semgrep`), dependency scanning (`OSV-Scanner`), secret scanning (`Betterleaks`), and container/IaC scanning (`Trivy`) run in CI.
- Automated scans do not guarantee the absence of vulnerabilities; high-risk changes require manual security review.
- Secrets must never be committed to version control or `.env.example`.
