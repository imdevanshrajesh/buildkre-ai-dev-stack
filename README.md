<div align="center">

# Buildkre AI Developer Stack

**Complete developer ecosystem: interactive CLI (`./buildkre`), verified skill & tool catalogue, Docker Sandboxes (`sbx`), MCP integrations, applications directory, and Vercel-ready companion website (`apps/web`).**

[![OS: macOS · Windows · Linux](https://img.shields.io/badge/OS-macOS%20%7C%20Windows%20%7C%20Linux-0078D4?style=flat-square)](#prerequisites--supported-agents)
[![Primary Agent: Antigravity](https://img.shields.io/badge/Agent-Antigravity%20%7C%20Codex%20%7C%20OpenCode%20%7C%20Claude%20Code-4285F4?style=flat-square)](#prerequisites--supported-agents)
[![Catalog Verified](https://img.shields.io/badge/Catalog%20Verified-2026--12--21-2ea44f?style=flat-square)](docs/research-report.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)

[Quick Start](#quick-start) · [Website (`apps/web`)](#public-website) · [Docker Sandboxes](#docker-sandboxes-sbx) · [Skills Catalog](#skills-catalog) · [Tools & MCP](#tools--mcp-servers) · [Applications](#applications-directory) · [Docs](#documentation)

</div>

---

## Why Buildkre AI Dev Stack?

Modern AI-assisted engineering mixes four different layers that are often conflated or copied unsafely. This repository keeps each layer strictly separated, preserves upstream licenses and attribution, and manages installations without touching unrelated local setups:

| Layer | What Lives Here | How It Is Managed | Where It Goes |
| :--- | :--- | :--- | :--- |
| **Third-Party Agent Skills** | Upstream `SKILL.md` bundles | Installed from official repos via `--copy` | Agent skills dir (`.agents/skills/`, etc.) |
| **Custom Buildkre Skills** | `buildkre-project-documentation`, `manim-development`, `blender-web-gpu`, `scroll-product-showcase` | Maintained locally under [`skills/`](skills) | Copied cleanly into target skills dir |
| **Dev & Security Tools** | Semgrep, OSV-Scanner, Betterleaks, Trivy, CodeQL, Playwright, UI/animation libs | Installed via Homebrew / npm (`tools/`) | System CLI or project `package.json` |
| **MCP Servers** | Chrome DevTools MCP, Playwright MCP, Official Blender MCP | Configured via [`mcp/`](mcp) templates | `.agents/mcp_config.json` or global config |
| **Applications Directory** | 27 curated desktop & web apps ([`catalog/applications.json`](catalog/applications.json)) | Link-only reference directory on [`apps/web`](apps/web) | Official vendor download pages |

> [!IMPORTANT]
> **Safety Guarantees Built Into Every Run**
> - **Zero silent overwrites**: Unmanaged skills already in your directory are never overwritten or removed.
> - **State tracking**: Managed installs are recorded in `.buildkre-manifest.json` for clean updates and uninstalls.
> - **Symlink protection**: Always passes `--copy` so Antigravity IDE discovers skills reliably.
> - **Unverified guard**: Unconfirmed upstream entries (such as `research`) are skipped automatically until verified.

---

## How It Works

Run `./buildkre` from the repository root to launch the interactive setup wizard across global or project scope, pick your target AI agent and skills, install cleanly, and verify compatibility in one pass.

```mermaid
flowchart TD
    Start(["BUILDKRE AI DEV STACK"]) --> CLI["./buildkre"]
    CLI --> Op{"Select Operation"}

    Op -->|Global| G1["Global Install"]
    Op -->|Project| P1["Project Install"]

    G1 --> G2["Select Agent<br/>(Antigravity · Claude Code · Codex)"]
    G2 --> G3["Select Skills<br/>(All · Category · Specific)"]
    G3 --> G4["Install Skills"]

    P1 --> P2["Select Project<br/>(Target Repo Directory)"]
    P2 --> P3["Select Agent<br/>(Antigravity · Claude Code · Codex)"]
    P3 --> P4["Select Skills<br/>(All · Category · Specific)"]
    P4 --> P5["Install Skills"]

    G4 --> Install["Installation<br/>(--copy + .buildkre-manifest.json)"]
    P5 --> Install
    Install --> Verify["Verify Compatibility<br/>(./scripts/verify.sh)"]
    Verify --> Ready(["Ready to Use"])
```

<details>
<summary>Terminal / ASCII Flow View</summary>

```text
             BUILDKRE AI DEV STACK
                       |
                  ./buildkre
                       |
                Select Operation
                       |
          ┌────────────┴────────────┐
          |                         |
     Global Install           Project Install
          |                         |
     Select Agent             Select Project
          |                         |
     Select Skills            Select Agent
          |                         |
     Install Skills           Select Skills
          |                         |
          └────────────┬────────────┘
                       |
                 Installation
                       |
              Verify Compatibility
                       |
                 Ready to Use
```

</details>

---

## Quick Start

### 1. Install `buildkre` Globally (Recommended — Excludes Website Code)

Install only the CLI, catalogs, shared packages, and custom skills into `~/.buildkre/` (without downloading `apps/web/`):

**macOS / Linux:**
```bash
curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash

# Then run from any folder:
buildkre
buildkre install --all --agent antigravity --scope global
```

**Or install and run in one command:**
```bash
curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash -s -- install --all --agent antigravity --scope global
```

**Windows (PowerShell):**
```powershell
irm https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.ps1 | iex
buildkre install --all --agent antigravity --scope global
```

<details>
<summary>Alternative: Sparse Git Clone (CLI only) or Full Clone (for Website Contributors)</summary>

```bash
# Sparse clone (CLI + catalogs + custom skills only — skips apps/web)
git clone --depth 1 --filter=blob:none --sparse https://github.com/imdevanshrajesh/buildkre-ai-dev-stack.git
cd buildkre-ai-dev-stack
git sparse-checkout set --cone catalog packages scripts skills
./buildkre

# Full clone (includes apps/web website source)
git clone https://github.com/imdevanshrajesh/buildkre-ai-dev-stack.git
cd buildkre-ai-dev-stack
./buildkre --dry-run
```

</details>

### 2. Direct CLI Commands (Scriptable / Automation)

Once installed (`buildkre` globally, or `./buildkre` inside a clone):

```bash
# Verify local dependencies, catalogs, and installed skills
buildkre verify

# Preview a full project installation (writes nothing)
buildkre install --all --dry-run

# Install all verified skills into a project (or filter by --category / --skill)
buildkre install --all --project-dir /path/to/project
buildkre install --skill grill-me
buildkre install --skill buildkre-project-documentation

# Install globally for Google Antigravity, Codex, OpenCode, or Claude Code
buildkre install --all --agent antigravity --scope global
buildkre install --skill manim-development --agent antigravity --scope global
buildkre install --skill tdd --agent opencode --scope project
buildkre install --skill tdd --agent claude-code --scope project

# Check or install Docker Sandboxes (sbx CLI)
buildkre docker-sandbox status
buildkre docker-sandbox install
buildkre docker-sandbox verify

# Update or uninstall Buildkre-managed skills (or the global CLI itself)
buildkre update
buildkre uninstall --skill manim-development
buildkre self-update
```

### Prerequisites & Supported Agents

- **OS & Shell**: **macOS**, **Windows** (PowerShell [`buildkre.ps1`](buildkre.ps1) / CMD [`buildkre.cmd`](buildkre.cmd) / Git Bash), and **Linux** via [`scripts/buildkre.mjs`](scripts/buildkre.mjs) (plus Bash `>= 3.2` fallback in [`scripts/`](scripts))
- **Required**: `node >= 20` (`>= 22.20` for Vercel Skills CLI `v1.11.0`), `npx`, `git`
- **Optional**: `python3` (`>= 3.10` for `ui-ux-pro-max` and `manim-development`), `homebrew` (macOS security scanners and Manim system dependencies)

| Agent Harness | Tier | Project Skills Path | Global Skills Path | CLI Flag |
| :--- | :--- | :--- | :--- | :--- |
| **Google Antigravity** (App, IDE, CLI) | **Primary** | `.agents/skills/` | `~/.gemini/config/skills/` | `--agent antigravity` |
| **OpenAI Codex** | Secondary | `.agents/skills/` | `~/.agents/skills/` | `--agent codex` |
| **OpenCode** | Secondary | `.opencode/skills/` | `~/.config/opencode/skills/` | `--agent opencode` |
| **Claude Code** | Secondary | `.claude/skills/` | `~/.claude/skills/` | `--agent claude-code` |

Full details: [docs/installation.md](docs/installation.md) and [docs/compatibility.md](docs/compatibility.md).

---

## Public Website

A polished, Vercel-ready Next.js App Router companion site lives in [`apps/web`](apps/web), consuming the same validated JSON registries from [`packages/catalogue`](packages/catalogue):

- **Home** (`/`), **Development Stack** (`/stack`), **Skills** (`/skills` + `/skills/[id]`), **Integrations** (`/integrations` incl. Blender MCP), **Applications Directory** (`/applications`), and **Documentation** (`/docs`).
- Run locally:

```bash
npm install
npm run validate:catalogue
npm run dev
```

- Build & deploy: `npm run build` (ready for Vercel via root [`vercel.json`](vercel.json) or `apps/web` Root Directory). See [docs/website.md](docs/website.md).

---

## Docker Sandboxes (`sbx`)

Buildkre integrates the official **Docker Sandboxes CLI (`sbx`)** (distinct from Docker Desktop) for running coding agents in isolated microVMs:

- **macOS**: macOS Sonoma 14+, Apple Silicon (`arm64`), Homebrew (`brew trust docker/tap && brew install docker/tap/sbx`)
- **Windows**: Windows 11 (`x64`), Windows Hypervisor Platform, WinGet (`winget install Docker.sbx`)
- **Ubuntu / Linux**: Ubuntu 24.04+, KVM (`/dev/kvm`), `curl -fsSL https://get.docker.com | sudo SBX=1 sh`
- After installing, sign in manually via `sbx login` (Buildkre never signs in automatically). See [docs/docker-sandboxes.md](docs/docker-sandboxes.md).

---

## Skills Catalog

Catalog source of truth: [`catalog/skills.json`](catalog/skills.json) (28 verified skills, audited `2026-12-24`).

<details open>
<summary><strong>28 Cataloged Agent Skills</strong> — Planning, Design, Engineering, Security, Documentation & Animation / 3D</summary>

| Skill | Category | Source / License | Compatibility & Notes | Quick Install |
| :--- | :--- | :--- | :--- | :--- |
| **Grill Me** (`grill-me`) | Planning | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | Open Standard (`--copy`) | `buildkre install --skill grill-me` |
| **Brainstorming** (`brainstorming`) | Planning | [obra/superpowers](https://github.com/obra/superpowers) · `MIT` | Open Standard (`--copy`) | `buildkre install --skill brainstorming` |
| **Domain Modeling** (`domain-modeling`) | Planning | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | Writes `GLOSSARY.md` & `docs/adr/` | `buildkre install --skill domain-modeling` |
| **Research** (`research`) | Planning | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | Open Standard (`--copy`) | `buildkre install --skill research` |
| **Frontend Design** (`frontend-design`) | Design | [anthropics/skills](https://github.com/anthropics/skills) · `Apache-2.0` | Open Standard (`--copy`) | `buildkre install --skill frontend-design` |
| **UI UX Pro Max** (`ui-ux-pro-max`) | Design | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) · `MIT` | `uipro` CLI + Python 3 (`antigravity` / `claude-code` / `codex`) | `buildkre install --skill ui-ux-pro-max` |
| **Impeccable** (`impeccable`) | Design | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) · `Apache-2.0` | Non-interactive `-y` (`project` or `global` scope) | `buildkre install --skill impeccable` |
| **Scroll Product Showcase** (`scroll-product-showcase`) | Design | [Local Custom Skill](skills/design/scroll-product-showcase) · `MIT` | Native; Apple-style 3D scrollytelling product previews & stage prompts | `buildkre install --skill scroll-product-showcase` |
| **TDD** (`tdd`) | Engineering | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | Red-green-refactor workflow | `buildkre install --skill tdd` |
| **Code Review** (`code-review`) | Engineering | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | Two-axis diff review | `buildkre install --skill code-review` |
| **Diagnosing Bugs** (`diagnosing-bugs`) | Engineering | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | 6-phase deterministic debugging | `buildkre install --skill diagnosing-bugs` |
| **Improve Codebase Architecture** (`improve-codebase-architecture`) | Engineering | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | Module deepening & seam proposals | `buildkre install --skill improve-codebase-architecture` |
| **Cloudflare Security Audit** (`security-audit`) | Security | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) · `MIT` | Antigravity `agy` (untested by upstream) | `buildkre install --skill security-audit` |
| **Buildkre Project Documentation** (`buildkre-project-documentation`) | Documentation | [Local Custom Skill](skills/documentation/buildkre-project-documentation) · `MIT` | Native Antigravity & multi-agent | `buildkre install --skill buildkre-project-documentation` |
| **Remotion Best Practices** (`remotion-best-practices`) | Animation | [remotion-dev/skills](https://github.com/remotion-dev/skills) · `Unverified` | Check Remotion commercial terms | `buildkre install --skill remotion-best-practices` |
| **Manim Development** (`manim-development`) | Animation | [Local Custom Skill](skills/animation/manim-development) · `MIT` | Native; targets Manim CE `v0.22.1+` | `buildkre install --skill manim-development` |
| **Procedural Blender Animation (Pilot)** (`procedural-blender-animation`) | Animation | [remi-kailli/blender-procedural-animation-skill](https://github.com/remi-kailli/blender-procedural-animation-skill) · `MIT` | Pilot skill + 9 `three-d-*` craft skills (`--copy`) | `buildkre install --skill procedural-blender-animation` |
| **3D Craft Suite** (`three-d-modeling`, `three-d-rigging`, `three-d-body-animation`, `three-d-hands-contacts`, `three-d-staging`, `three-d-mise-en-scene`, `three-d-lookdev`, `three-d-quality-review`, `three-d-finishing`) | Animation | [remi-kailli/blender-procedural-animation-skill](https://github.com/remi-kailli/blender-procedural-animation-skill) · `MIT` | 9 specialist Blender Python production skills | `buildkre install --category animation` |
| **GPT 3D Skill** (`gpt-3d-skill`) | Animation | [grapeot/gpt_3d_skill](https://github.com/grapeot/gpt_3d_skill) · `UNSPECIFIED` | Cloned + wrapped with `SKILL.md` router (`skills/skill_gpt_3d.md`) | `buildkre install --skill gpt-3d-skill` |
| **Blender Web GPU** (`blender-web-gpu`) | Animation | [Local Custom Skill](skills/animation/blender-web-gpu) · `MIT` | Native; headless Blender 5.3.1+ & NVIDIA L4 Web GPU prep | `buildkre install --skill blender-web-gpu` |

</details>

---

## Tools & MCP Servers

Development tools, security scanners, UI registries, and MCP servers live in [`catalog/tools.json`](catalog/tools.json) and [`catalog/mcp-servers.json`](catalog/mcp-servers.json) and are intentionally rejected if passed to `install --skill`.

<details>
<summary><strong>Security, Testing, Code Quality & Performance Tools</strong> (10 entries)</summary>

| Tool | Category | Source & Version | License | Install / Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Semgrep** | Security | [semgrep/semgrep](https://github.com/semgrep/semgrep) (`v1.190.0`) | `LGPL-2.1` / Rules `v1.0` | `brew install semgrep` (`--metrics=off`) |
| **OSV-Scanner** | Security | [google/osv-scanner](https://github.com/google/osv-scanner) (`v2.8.0`) | `Apache-2.0` | `brew install osv-scanner` |
| **Betterleaks** | Security | [betterleaks/betterleaks](https://github.com/betterleaks/betterleaks) (`v1.9.0`) | `MIT` | `brew install betterleaks` (Gitleaks successor) |
| **Gitleaks** | Security | [gitleaks/gitleaks](https://github.com/gitleaks/gitleaks) (`v8.30.1`) | `MIT` CLI | `brew install gitleaks` (*maintenance mode*) |
| **Trivy** | Security | [aquasecurity/trivy](https://github.com/aquasecurity/trivy) (`v0.77.0`) | `Apache-2.0` | `brew install trivy` (`>= v0.70.0` required) |
| **CodeQL** | Security | [github/codeql](https://github.com/github/codeql) (CLI `v2.27.7`) | `MIT` / GH Terms | `brew install codeql` (free for public repos) |
| **Playwright** | Testing | [microsoft/playwright](https://github.com/microsoft/playwright) (`v1.66.0`) | `Apache-2.0` | `npm init playwright@latest` |
| **ESLint** | Code Quality | [eslint/eslint](https://github.com/eslint/eslint) (`v10.17.0`) | `MIT` | `npm install --save-dev eslint` |
| **Prettier** | Code Quality | [prettier/prettier](https://github.com/prettier/prettier) (`3.10.3`) | `MIT` | `npm install --save-dev --save-exact prettier` |
| **Lighthouse** | Performance | [GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse) (`v13.9.0`) | `Apache-2.0` | `npm install -g lighthouse` |

</details>

<details>
<summary><strong>UI Components, Animation Libraries & Infrastructure</strong> (11 entries)</summary>

| Entry | Category | Source / License | Notes & Install |
| :--- | :--- | :--- | :--- |
| **shadcn/ui** | UI Components | [shadcn-ui/ui](https://github.com/shadcn-ui/ui) (`shadcn@4.24.1`) · `MIT` | `npx shadcn@latest init -t next` |
| **Magic UI** | UI Components | [magicuidesign/magicui](https://github.com/magicuidesign/magicui) · `MIT` (OSS) | `npx shadcn@latest add @magicui/<component>` |
| **Aceternity UI** | UI Components | [ui.aceternity.com](https://ui.aceternity.com/) · Custom License | Configure `@aceternity` in `components.json` |
| **React Bits** | UI Components | [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) (`2.0`) · `MIT + Commons Clause` | `npx jsrepo@latest add https://reactbits.dev/r/<Component>-TS-TW` |
| **GSAP** | Animation | [greensock/gsap](https://github.com/greensock/gsap) (`3.15.1`) · GSAP Standard | `npm install gsap @gsap/react` (`useGSAP()` in `"use client"`) |
| **Three.js** | Animation | [mrdoob/three.js](https://github.com/mrdoob/three.js) (`r187`) · `MIT` | `npm install three && npm install -D @types/three` |
| **Rive** | Animation | [rive-app/rive-runtime](https://github.com/rive-app/rive-runtime) (`4.43.0`) · `MIT` | `npm install @rive-app/react-canvas` |
| **Lottie** | Animation | [airbnb/lottie-web](https://github.com/airbnb/lottie-web) (`5.13.0`) · `MIT` | `npm install lottie-web` (*maintenance mode*) |
| **GitHub Actions** | Infrastructure | [GitHub Actions](https://github.com/features/actions) · SaaS | Pin third-party actions to full 40-char SHAs |
| **Vercel** | Infrastructure | [vercel/vercel](https://github.com/vercel/vercel) (`58.4.4`) · `Apache-2.0` CLI | `curl -fsSL https://vercel.com/setup.sh | bash` |
| **Docker** | Infrastructure | [docker](https://github.com/docker) (`4.103.0+`) · `Apache-2.0` / Desktop Terms | `brew install --cask docker-desktop` |

</details>

<details>
<summary><strong>MCP Servers</strong> — Browser Inspection & 3D Control (3 entries)</summary>

| Server | Source & Version | License | Configuration |
| :--- | :--- | :--- | :--- |
| **Chrome DevTools MCP** | [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) (`v1.17.0`) | `BSD-3-Clause` | Pre-bundled in Antigravity 2.0 (`/browser`); template in [`mcp/browser/mcp_config.example.json`](mcp/browser/mcp_config.example.json) |
| **Playwright MCP** | [microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp) (`0.0.87`) | `Apache-2.0` | `npx -y @playwright/mcp@latest` (see [`catalog/mcp-servers.json`](catalog/mcp-servers.json)) |
| **Official Blender MCP** | [lab/blender_mcp](https://projects.blender.org/lab/blender_mcp) (`v1.0.2` / Blender `>=5.1.0`) | `GPL-3.0-or-later` | `uvx --from git+https://projects.blender.org/lab/blender_mcp.git#subdirectory=mcp blender-mcp` (template in [`mcp/3d-animation/mcp_config.example.json`](mcp/3d-animation/mcp_config.example.json)) |

> Never attach browser MCP servers to a personal browser profile with active authenticated sessions.

</details>

---

## Applications Directory

[`catalog/applications.json`](catalog/applications.json) curates **27 verified desktop & web applications** across 8 categories (*Browsing & Life*, *Coding & AI*, *Tools & Utilities*, *Research*, *Drawing & Animation*, *Recording & Editing*, *Music*, *Notes & Productivity*). Buildkre serves this purely as a link-only discovery directory on `/applications`—it never installs, updates, or hosts third-party desktop apps.

---

## Development Workflows

| Workflow | Focus | Guide |
| :--- | :--- | :--- |
| **Workflow A** | Greenfield project bootstrap & design gates | [workflows/new-project.md](workflows/new-project.md) |
| **Planning** | Feature / refactor architecture deep-dive | [workflows/planning.md](workflows/planning.md) |
| **Workflow B** | Marketing sites, landing pages & UI polish | [workflows/website-development.md](workflows/website-development.md) |
| **Workflow C** | Full-stack Next.js + React + TypeScript + Supabase apps | [workflows/application-development.md](workflows/application-development.md) |
| **Workflow D** | Pre-merge two-axis code review & quality checks | [workflows/code-review.md](workflows/code-review.md) |
| **Workflow E** | Local scanners & sandboxed AI security audits | [workflows/security-audit.md](workflows/security-audit.md) |
| **Workflow F** | Codebase-grounded documentation generation | [workflows/documentation.md](workflows/documentation.md) |
| **Workflow G** | Staging/production pre-flight & human approval gate | [workflows/deployment.md](workflows/deployment.md) |

---

## Security

Local security scanning scripts live under [`tools/security/`](tools/security) and never auto-suppress findings or claim guaranteed security:

```bash
# Preview macOS Homebrew security tool installation
./tools/security/install-security-tools.sh --dry-run

# Install Semgrep, OSV-Scanner, Betterleaks, Trivy, and CodeQL
./tools/security/install-security-tools.sh

# Run a local security audit against any repository
./tools/security/run-local-audit.sh /path/to/project
```

See [docs/security.md](docs/security.md) for supply-chain CVE mitigations (`CVE-2026-33634`, `CVE-2026-149184`), Betterleaks adoption over maintenance-mode Gitleaks, telemetry opt-outs, and untrusted-repo sandboxing rules.

---

## Repository Structure

```text
buildkre-ai-dev-stack/
├── install.sh                       # Zero-clone macOS/Linux CLI installer (excludes apps/web)
├── install.ps1                      # Zero-clone Windows PowerShell CLI installer (excludes apps/web)
├── buildkre                         # Interactive CLI launcher (macOS / Linux / Git Bash)
├── buildkre.cmd / buildkre.ps1      # Windows Command Prompt & PowerShell launchers
├── apps/web/                        # Vercel-ready Next.js public website
├── packages/
│   ├── catalogue/                   # Shared JSON loader + strict schema validator
│   ├── adapters/                    # Agent adapters (Antigravity, Codex, OpenCode, Claude Code)
│   └── core/                        # Manifest helpers + Docker Sandboxes (sbx) integration
├── catalog/                         # Single source of truth (skills, tools, mcp, compatibility, applications)
├── skills/                          # Category references + custom Buildkre SKILL.md bundles
├── tools/                           # Security, testing, code-quality, performance & animation docs/scripts
├── mcp/                             # Antigravity mcp_config.json templates (browser & 3d-animation)
├── workflows/                       # 8 reusable engineering workflows (A-G + planning)
├── templates/                       # README, ARCHITECTURE, and SECURITY project templates
├── scripts/                         # buildkre.mjs + install.sh, update.sh, uninstall.sh, verify.sh + lib/common.sh
├── tests/                           # Isolated temporary-environment automated test suite
├── docs/                            # Architecture, CLI, Docker Sandboxes, website & security docs
└── vercel.json                      # Vercel deployment configuration
```

---

## Documentation

- [Project Architecture](docs/architecture.md) — Shared catalogue, packages, and system boundaries
- [Installation Guide](docs/installation.md) — Prerequisites, scopes, symlink rules, and CLI usage
- [Docker Sandboxes Guide](docs/docker-sandboxes.md) — `sbx` CLI setup across macOS, Windows, and Ubuntu
- [Website & Vercel Guide](docs/website.md) — Running, building, and deploying `apps/web`
- [Compatibility Report](docs/compatibility.md) — Agent harness matrix and skill-specific caveats
- [Security Architecture & Policies](docs/security.md) — Supply-chain hygiene, telemetry, and sandboxing
- [Phase 1 Research Report](docs/research-report.md) — Upstream audit of core entries
- [Contributing Guide](CONTRIBUTING.md) & [docs/contributing.md](docs/contributing.md) — Catalog rules and PR checklist
- [Changelog](CHANGELOG.md) — Release history

---

## Testing & Contributing

Run the isolated automated test suite (runs strictly in a temporary directory and never modifies `~/.gemini`):

```bash
./tests/run_tests.sh
```

See [CONTRIBUTING.md](CONTRIBUTING.md) before submitting changes.

## Licensing & Attribution

All third-party skills, tools, MCP servers, and applications in this catalogue are developed, owned, and licensed by their respective upstream creators and represent BuildKRE's curated selection of tools; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Buildkre's own installer scripts, templates, workflows, and custom skills (`buildkre-project-documentation`, `manim-development`, `blender-web-gpu`, `scroll-product-showcase`) are released under the [MIT License](LICENSE).
