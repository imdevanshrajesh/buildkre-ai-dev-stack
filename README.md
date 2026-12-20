# Buildkre AI Developer Stack (`buildkre-ai-dev-stack`)

A central, modular, and maintainable GitHub repository functioning as a **verified catalogue**, **Antigravity installation manager**, **security tooling configuration**, and **development workflow library** for Buildkre's macOS + Google Antigravity + Gemini 4 Hydrogen + Next.js / React / TypeScript / Supabase stack.

## Purpose

Modern AI-assisted engineering mixes four distinct kinds of tooling that are frequently conflated:
1. **Third-Party Agent Skills** (`SKILL.md` bundles installed from official upstreams)
2. **Custom Buildkre Agent Skills** (maintained directly in this repository)
3. **Development & Security Tools** (standalone CLIs, scanners, linters, UI/animation libraries)
4. **MCP Servers** (Model Context Protocol servers configured in `mcp_config.json`)

This repository keeps all four cleanly separated, preserves third-party licenses and attribution, and manages Antigravity skill installations safely without overwriting unrelated local setups.

## Features

- **Verified Machine-Readable Catalogs** (`catalog/*.json`) audited against upstream repositories as of `2026-12-20`.
- **Safe macOS Installation Manager** (`scripts/install.sh`, `update.sh`, `uninstall.sh`, `verify.sh`) with `--dry-run`, project and global Antigravity scopes, `--copy` symlink protection, `.buildkre-manifest.json` state tracking, and preservation of unmanaged skills.
- **Two Custom Buildkre Agent Skills**: `buildkre-project-documentation` and `manim-development` (Manim Community Edition `v0.22.1+`).
- **Independent Security Pipeline**: Local macOS Homebrew installer, local scan runner, and GitHub Actions workflow (`.github/workflows/security.yml`) using Semgrep, OSV-Scanner, Betterleaks (Gitleaks successor), Trivy, and CodeQL.
- **Reusable Engineering Workflows** (`workflows/*.md`) covering New Project, Planning, Website Development, Application Development, Code Review, Security Audit, Documentation, and Deployment.

## Architecture

```text
buildkre-ai-dev-stack/
├── .github/workflows/security.yml   # Independent CI security pipeline
├── catalog/                         # Verified JSON registries (skills, tools, mcp, compatibility)
├── skills/                          # Category references + custom Buildkre SKILL.md bundles
├── tools/                           # Security, testing, code-quality, performance & animation docs/scripts
├── mcp/browser/                     # Antigravity mcp_config.json templates (Chrome DevTools MCP)
├── workflows/                       # 8 reusable engineering workflows (A-G + planning)
├── templates/                       # README, ARCHITECTURE, and SECURITY templates
├── scripts/                         # install.sh, update.sh, uninstall.sh, verify.sh + lib/common.sh
├── tests/                           # Isolated temporary-environment test suite
└── docs/                            # Phase 1 research report, install, compatibility & security docs
```

## Skills Catalogue

| Name | Category | Type | Source | Compatibility | Installation |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Grill Me** (`grill-me`) | Planning | Third-Party Agent Skill | [mattpocock/skills](https://github.com/mattpocock/skills) (MIT) | Antigravity (Open Standard) | `./scripts/install.sh --skill grill-me` |
| **Brainstorming** (`brainstorming`) | Planning | Third-Party Agent Skill | [obra/superpowers](https://github.com/obra/superpowers) (MIT) | Antigravity (Open Standard) | `./scripts/install.sh --skill brainstorming` |
| **Domain Modeling** (`domain-modeling`) | Planning | Third-Party Agent Skill | [mattpocock/skills](https://github.com/mattpocock/skills) (MIT) | Antigravity (Open Standard) | `./scripts/install.sh --skill domain-modeling` |
| **Research** (`research`) | Planning | Third-Party Agent Skill | [mattpocock/skills](https://github.com/mattpocock/skills) (MIT) | **Unverified** (slug unconfirmed) | Skipped until verified upstream |
| **Frontend Design** (`frontend-design`) | Design | Third-Party Agent Skill | [anthropics/skills](https://github.com/anthropics/skills) (Apache-2.0) | Antigravity (Open Standard) | `./scripts/install.sh --skill frontend-design` |
| **UI UX Pro Max** (`ui-ux-pro-max`) | Design | Third-Party Agent Skill | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (MIT) | Antigravity (Explicitly Documented; Python 3) | `./scripts/install.sh --skill ui-ux-pro-max` |
| **Impeccable** (`impeccable`) | Design | Third-Party Agent Skill Suite | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0) | Antigravity (Explicitly Documented; Project Scope) | `./scripts/install.sh --skill impeccable` |
| **TDD** (`tdd`) | Engineering | Third-Party Agent Skill | [mattpocock/skills](https://github.com/mattpocock/skills) (MIT) | Antigravity (Open Standard) | `./scripts/install.sh --skill tdd` |
| **Code Review** (`code-review`) | Engineering | Third-Party Agent Skill | [mattpocock/skills](https://github.com/mattpocock/skills) (MIT) | Antigravity (Open Standard) | `./scripts/install.sh --skill code-review` |
| **Diagnosing Bugs** (`diagnosing-bugs`) | Engineering | Third-Party Agent Skill | [mattpocock/skills](https://github.com/mattpocock/skills) (MIT) | Antigravity (Open Standard) | `./scripts/install.sh --skill diagnosing-bugs` |
| **Improve Codebase Architecture** (`improve-codebase-architecture`) | Engineering | Third-Party Agent Skill | [mattpocock/skills](https://github.com/mattpocock/skills) (MIT) | Antigravity (Open Standard) | `./scripts/install.sh --skill improve-codebase-architecture` |
| **Cloudflare Security Audit** (`security-audit`) | Security | Third-Party Agent Skill | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) (MIT) | Antigravity (`agy`, untested by maintainers) | `./scripts/install.sh --skill security-audit` |
| **Buildkre Project Documentation** (`buildkre-project-documentation`) | Documentation | Custom Agent Skill | `skills/documentation/buildkre-project-documentation` (MIT) | Antigravity (Native) | `./scripts/install.sh --skill buildkre-project-documentation` |
| **Remotion Best Practices** (`remotion-best-practices`) | Animation | Third-Party Agent Skill | [remotion-dev/skills](https://github.com/remotion-dev/skills) (Repo license unverified) | Antigravity (Open Standard) | `./scripts/install.sh --skill remotion-best-practices` |
| **Manim Development** (`manim-development`) | Animation | Custom Agent Skill | `skills/animation/manim-development` (MIT) | Antigravity (Native; Manim CE `v0.22+`) | `./scripts/install.sh --skill manim-development` |

## Tools & MCP Servers Catalogue

| Name | Category | Type | Source | Compatibility | Installation |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Semgrep** | Security | Security Tool | [semgrep/semgrep](https://github.com/semgrep/semgrep) (`v1.190.0`, LGPL-2.1 / Rules v1.0) | macOS CLI & GitHub Actions | `brew install semgrep` |
| **OSV-Scanner** | Security | Security Tool | [google/osv-scanner](https://github.com/google/osv-scanner) (`v2.8.0`, Apache-2.0) | macOS CLI & GitHub Actions | `brew install osv-scanner` |
| **Betterleaks** | Security | Security Tool (Gitleaks Successor) | [betterleaks/betterleaks](https://github.com/betterleaks/betterleaks) (`v1.9.0`, MIT) | macOS CLI & GitHub Actions | `brew install betterleaks` |
| **Gitleaks** | Security | Security Tool (*Maintenance Mode*) | [gitleaks/gitleaks](https://github.com/gitleaks/gitleaks) (`v8.30.1`, MIT CLI) | macOS CLI | `brew install gitleaks` |
| **Trivy** | Security | Security Tool | [aquasecurity/trivy](https://github.com/aquasecurity/trivy) (`v0.77.0`, Apache-2.0) | macOS CLI & GitHub Actions (`>=v0.36.0`) | `brew install trivy` |
| **CodeQL** | Security | Security Tool | [github/codeql](https://github.com/github/codeql) (CLI `v2.27.7` / Action `v4.39.6`) | Public Repos (Free) / Private (GHAS) | `brew install codeql` |
| **Playwright** | Testing | Development Tool | [microsoft/playwright](https://github.com/microsoft/playwright) (`v1.66.0`, Apache-2.0) | Node.js `>=20`, CI, optional MCP | `npm init playwright@latest` |
| **Chrome DevTools MCP** | Browser | MCP Server | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) (`v1.17.0`, BSD-3-Clause) | Antigravity 2.0 (`/browser`) & `mcp_config.json` | Copy `mcp/browser/mcp_config.example.json` |
| **ESLint & Prettier** | Code Quality | Development Tools | [eslint](https://github.com/eslint/eslint) (`v10.17.0`), [prettier](https://github.com/prettier/prettier) (`3.10.3`) | Next.js / TypeScript | `npm i -D eslint prettier` |
| **Lighthouse** | Performance | Development Tool | [GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse) (`v13.9.0`, Apache-2.0) | Chrome CLI / DevTools | `npm i -g lighthouse` |
| **shadcn/ui, Magic UI, React Bits, Aceternity UI** | UI Components | Component Registries | See `catalog/tools.json` (verify custom licenses) | Next.js + Tailwind CSS | `npx shadcn@latest init -t next` |
| **GSAP, Three.js, Rive, Lottie** | Animation | Animation Libraries | See `tools/animation/README.md` | Next.js (`"use client"`) | `npm install ...` |
| **GitHub Actions, Vercel, Docker** | Infrastructure | CI/CD & Runtime | See `catalog/tools.json` | macOS / Cloud | See `catalog/tools.json` |

## Installation & Usage Examples

```bash
# 1. Verify local dependencies and repository integrity
./scripts/verify.sh

# 2. Dry-run a full project installation (writes nothing)
./scripts/install.sh --all --dry-run

# 3. Install a category or individual skill into the current project (.agents/skills/)
./scripts/install.sh --category design
./scripts/install.sh --skill grill-me
./scripts/install.sh --skill buildkre-project-documentation

# 4. Install globally for Google Antigravity (~/.gemini/config/skills/)
./scripts/install.sh --skill manim-development --scope global

# 5. Update or uninstall only Buildkre-managed skills
./scripts/update.sh
./scripts/uninstall.sh --skill manim-development
```

Full details: [docs/installation.md](docs/installation.md).

## Compatibility

Primary target is **Google Antigravity** (App, IDE, and CLI) on **macOS** using `.agents/skills/` (project) and `~/.gemini/config/skills/` (global). All Vercel Skills CLI commands pass `--copy` to avoid Antigravity IDE symlink discovery issues. See [docs/compatibility.md](docs/compatibility.md) and [docs/research-report.md](docs/research-report.md).

## Development Workflows

- [Workflow A: New Project](workflows/new-project.md)
- [Planning & Architecture Deep-Dive](workflows/planning.md)
- [Workflow B: Website Development](workflows/website-development.md)
- [Workflow C: Application Development](workflows/application-development.md)
- [Workflow D: Code Review](workflows/code-review.md)
- [Workflow E: Security Audit](workflows/security-audit.md)
- [Workflow F: Documentation](workflows/documentation.md)
- [Workflow G: Deployment](workflows/deployment.md)

## Security

Security scanners live independently under `tools/security/` and `.github/workflows/security.yml`. See [docs/security.md](docs/security.md) for CVE mitigations (`CVE-2026-33634`, `CVE-2026-149184`), Betterleaks adoption, telemetry controls, and sandboxing guidance.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Run `./tests/run_tests.sh` in an isolated temporary directory before submitting changes.

## Licensing & Attribution

Buildkre's original scripts, templates, workflows, and custom skills are released under the [MIT License](LICENSE). All third-party skills, tools, and MCP servers retain their original upstream attribution and licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
