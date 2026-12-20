# Changelog

All notable changes to `buildkre-ai-dev-stack` are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-20

### Added
- Verified JSON catalogs (`catalog/skills.json`, `catalog/tools.json`, `catalog/mcp-servers.json`, `catalog/compatibility.json`).
- Phase 1 repository verification report (`docs/research-report.md`) auditing all 20 core entries and supporting stack tools.
- Custom Buildkre Agent Skills:
  - `skills/documentation/buildkre-project-documentation/SKILL.md`
  - `skills/animation/manim-development/SKILL.md` (targeting Manim Community Edition `v0.22.1+`).
- macOS-compatible installation manager (`scripts/install.sh`, `scripts/update.sh`, `scripts/uninstall.sh`, `scripts/verify.sh`) with `.buildkre-manifest.json` state tracking, `--dry-run`, Antigravity `--copy` safety, and strict separation of skills vs. tools/MCP servers.
- Independent security tooling scripts (`tools/security/install-security-tools.sh`, `tools/security/run-local-audit.sh`) and GitHub Actions workflow (`.github/workflows/security.yml`) integrating Semgrep, OSV-Scanner, Betterleaks (Gitleaks successor), Trivy (`>=v0.36.0` / `>=v0.70.0`), and CodeQL (`v4`).
- Eight reusable development workflows (`workflows/*.md`) and three project documentation templates (`templates/*.md`).
- Isolated temporary-environment test suite (`tests/run_tests.sh`).
