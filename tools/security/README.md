# Security Tooling

These entries are **Security Tools** (standalone CLIs and CI scanners), kept strictly separate from Antigravity Agent Skills.

> **Important**: Automated scanners detect known vulnerability classes, exposed secrets, and misconfigurations, but **do not guarantee security**. Never automatically suppress findings without manual verification and documented evidence.

## Verified Security Stack (As of 2026-12-20)

| Tool | Purpose | License | Latest Verified | macOS Install | Critical Operational Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Semgrep** | SAST code scanning | LGPL-2.1 (engine); Semgrep Rules License v1.0 (registry) | `v1.190.0` | `brew install semgrep` | `semgrep/semgrep-action` was archived Apr 2024; run `semgrep ci --metrics=off` via `semgrep/semgrep` container. |
| **OSV-Scanner** | Dependency (SCA) vulnerabilities | Apache-2.0 | `v2.8.0` (Action `v2.7.0`) | `brew install osv-scanner` | Sends package names/versions only (never source code) to `api.osv.dev`. Supports `--offline-vulnerabilities`. |
| **Betterleaks** | Secret detection (**Recommended Gitleaks successor**) | MIT | `v1.9.0` | `brew install betterleaks` | Created by Gitleaks author Zachary Rice. Omit `--validate` for offline scanning (avoids sending candidate secrets to providers). |
| **Gitleaks** | Secret detection (*Maintenance mode*) | MIT (CLI); Proprietary org license for Action `>=v2` | `v8.30.1` | `brew install gitleaks` | Upstream README declares Gitleaks feature-complete (security patches only) and points to Betterleaks. |
| **Trivy** | Filesystem, container, IaC & SBOM scanning | Apache-2.0 | `v0.77.0` (Action `v0.36.0`) | `brew install trivy` | **CVE-2026-33634 (Mar 19, 2026)**: Never use `trivy v0.69.4-0.69.6` or `trivy-action <v0.35.0`. Always use `>=v0.70.0` and pin Actions to full commit SHAs. |
| **CodeQL** | Semantic SAST | MIT (Action/queries); Proprietary CLI (free for public repos, paid GHAS for private repos) | CLI `v2.27.7` / Action `v4.39.6` | `brew install codeql` | Use `codeql-action` `v4` (`v3` deprecated Dec 2026) and CLI `>=v2.27.7` (fixes `CVE-2026-149184`). |

## Gitleaks Successor Evaluation

In 2026, Gitleaks author Zachary Rice placed `gitleaks/gitleaks` into **security-patches-only maintenance mode** and launched **Betterleaks** (`https://github.com/betterleaks/betterleaks`, MIT License) as its drop-in successor, featuring BPE tokenization (`cl100k_base`) filtering and optional CEL validation. Additionally, `gitleaks/gitleaks-action` v2/v3 requires a paid `GITLEAKS_LICENSE` for GitHub Organizations.

**Buildkre recommendation**: Adopt **Betterleaks** (MIT) as the primary secret scanner for local pre-commit and CI workflows, while keeping `gitleaks` CLI documented for legacy compatibility. **TruffleHog** (`trufflesecurity/trufflehog`, AGPL-3.0) is a strong alternative when live credential verification across 800+ detectors is needed on repositories you own.

## Usage

```bash
# Preview macOS Homebrew installation
./tools/security/install-security-tools.sh --dry-run

# Install local security tools on macOS
./tools/security/install-security-tools.sh

# Run a local security audit against a project directory
./tools/security/run-local-audit.sh /path/to/project
```
