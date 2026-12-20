# Security Audit Agent Skills

Installed from official upstream (`cloudflare/security-audit-skill`, MIT) via `./scripts/install.sh --category security`.

| Skill | Upstream Repository | License | Notes |
| :--- | :--- | :--- | :--- |
| `security-audit` | https://github.com/cloudflare/security-audit-skill | MIT | Always copy (`--copy` / `cp -rL`), never symlink. Listed for Antigravity (`agy`) but marked untested by maintainers; run self-test first and use a disposable container for untrusted repos. |

> Automated security scanners (Semgrep, OSV-Scanner, Betterleaks/Gitleaks, Trivy, CodeQL) are **Security Tools**, not Agent Skills. See `../../tools/security/`.
