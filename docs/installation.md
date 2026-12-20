# Installation Guide

## Standalone CLI Install (Recommended — No Website Code Cloned)

Install only the Buildkre CLI, shared catalogs, and custom skills into `~/.buildkre/` (skipping `apps/web/`):

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash

# Or install and run a command immediately
curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash -s -- install --category design --agent antigravity --scope global
```

```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.ps1 | iex
```

Once installed, run `buildkre` from any project directory (`buildkre self-update` refreshes it later).

## Interactive Launcher (`buildkre` / `./buildkre`)

Use `./buildkre` (macOS / Linux / Git Bash / PowerShell) or `buildkre` (Windows CMD) for the guided developer environment menu, or pass subcommands directly:

```bash
./buildkre
./buildkre --dry-run
./buildkre install --category design --agent antigravity --scope project
./buildkre docker-sandbox status
./buildkre verify
```

## Prerequisites (macOS, Windows, Linux)

- **macOS** (Apple Silicon or Intel) with Bash 3.2+
- **Python 3** (`python3`, used for catalog parsing and UI UX Pro Max / Manim)
- **Git** (`git`)
- **Node.js >= 22.20** + `npx` (required by Vercel Skills CLI `v1.11.0`; Node `>= 20` for Playwright and Chrome DevTools MCP)
- **Homebrew** (for local security scanners and Manim system libraries)

Verify your environment first:
```bash
./scripts/verify.sh
```

## Antigravity Skill Directories

| Scope | Path | Behavior |
| :--- | :--- | :--- |
| **Project (Default)** | `<project>/.agents/skills/<skill>/SKILL.md` | Scoped to one repository; shareable via Git. |
| **Global** | `~/.gemini/config/skills/<skill>/SKILL.md` | Shared across Antigravity App, IDE, and CLI; takes precedence over `~/.agents/skills/`. |

> **Symlink Rule**: Always install skills as real file copies (`--copy`), never symlinks, to avoid Antigravity IDE discovery issues (`vercel-labs/skills#633`) and Cloudflare Security Audit mid-run drift.

## Installing Agent Skills

```bash
# Preview everything without modifying disk
./scripts/install.sh --all --dry-run

# Install all verified skills into the current project (.agents/skills/)
./scripts/install.sh --all

# Install by category
./scripts/install.sh --category design
./scripts/install.sh --category security
./scripts/install.sh --category documentation

# Install an individual skill
./scripts/install.sh --skill grill-me
./scripts/install.sh --skill frontend-design
./scripts/install.sh --skill buildkre-project-documentation

# Install globally for Antigravity (~/.gemini/config/skills/)
./scripts/install.sh --skill manim-development --scope global
```

## Updating, Verifying & Uninstalling

```bash
# Update all Buildkre-managed skills in the current project
./scripts/update.sh

# Verify installed skills, frontmatter, and dependencies
./scripts/verify.sh

# Uninstall a single Buildkre-managed skill (never touches unrelated skills)
./scripts/uninstall.sh --skill manim-development

# Uninstall all Buildkre-managed skills in project scope
./scripts/uninstall.sh --all
```

## Installing Non-Skill Tools & MCP Servers

Security tools, testing tools, and MCP servers are intentionally **excluded** from `scripts/install.sh`:
- **Security Tools**: `./tools/security/install-security-tools.sh`
- **Playwright**: `npm init playwright@latest` (see `tools/testing/README.md`)
- **Chrome DevTools MCP**: Copy `mcp/browser/mcp_config.example.json` into `.agents/mcp_config.json` (see `mcp/browser/README.md`)
