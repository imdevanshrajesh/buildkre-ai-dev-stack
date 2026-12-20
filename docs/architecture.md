# Buildkre Ecosystem Architecture

## Overview

Buildkre separates **declarative metadata** (`catalog/*.json`), **shared runtime modules** (`packages/*`), **local execution CLIs** (`buildkre`, `scripts/*`), and the **public companion website** (`apps/web`).

## Directory Map

```text
buildkre-ai-dev-stack/
├── apps/
│   └── web/                 # Vercel-ready Next.js App Router website
├── packages/
│   ├── catalogue/           # Single-source-of-truth JSON loader & schema validator
│   ├── adapters/            # Agent path & CLI adapters (Antigravity, Codex, OpenCode, Claude Code)
│   └── core/                # Shared manifest helpers + Docker Sandboxes (sbx) module
├── catalog/                 # Validated JSON registries (skills, tools, mcp, compatibility, applications)
├── skills/                  # Category references + custom Buildkre SKILL.md bundles
├── tools/                   # Security, testing, code-quality, performance & animation docs/scripts
├── mcp/                     # MCP configuration templates
├── workflows/               # Reusable engineering workflows
├── templates/               # Project documentation templates
├── scripts/                 # buildkre.mjs + Bash 3.2+ fallback scripts
├── tests/                   # Isolated automated test suite
└── docs/                    # Architecture, CLI, Docker Sandboxes, website & security guides
```

## Shared Catalogue & Separation of Concerns

- **Website vs. CLI boundary**: `apps/web` pre-renders every skill, tool, integration, and application statically from `catalog/*.json` via `packages/catalogue`. The website never executes installations; `./buildkre` handles all local mutations.
- **Strict entity types**: Agent Skills, MCP Servers, CLI Tools, Frameworks/Libraries, and Desktop Applications are modeled separately. Passing a tool or MCP server ID to `./buildkre install --skill` is explicitly rejected.
- **Validation**: `packages/catalogue/validate.mjs` verifies required fields, unique IDs, HTTP/HTTPS URLs, and verified application platforms (`macOS`, `Windows`, `Linux`, `Web`).
