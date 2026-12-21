# Compatibility Report

Last verified: 2026-12-21.

## Agent Harnesses

| Harness | Support Tier | Project Skills Path | Global Skills Path | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Google Antigravity** (App, IDE, CLI) | **Primary** | `.agents/skills/` | `~/.gemini/config/skills/` | Always install with `--copy`. Chrome DevTools MCP pre-bundled in Antigravity 2.0 (`/browser`). Legacy `.agent/skills/` also recognized. |
| **OpenAI Codex** | Secondary | `.agents/skills/` | `~/.agents/skills/` | Compatible via `SKILL.md` standard, `npx skills add -a codex`, `uipro init --ai codex`, and `impeccable install --providers=codex`. |
| **OpenCode** | Secondary | `.opencode/skills/` | `~/.config/opencode/skills/` | Compatible via `SKILL.md` standard, `npx skills add -a opencode`, `uipro init --ai opencode`, and `impeccable install --providers=opencode`. |
| **Claude Code** | Secondary | `.claude/skills/` | `~/.claude/skills/` | Compatible via `SKILL.md` standard, `npx skills add -a claude-code`, `uipro init --ai claude`, and `impeccable install --providers=claude`. |

## Skill-Specific Compatibility Caveats

1. **`security-audit` (`cloudflare/security-audit-skill`)**: Lists Antigravity (`agy`) in its README harness table, but maintainers explicitly mark it **untested**. Run its built-in self-test before relying on multi-agent delegation.
2. **`ui-ux-pro-max`**: Requires Python 3 and uses `npx -y ui-ux-pro-max-cli init --ai <agent>` so `SKILL.md` anchors `scripts/search.py` to the correct directory.
3. **`impeccable`**: Installed non-interactively via `npx -y impeccable install -y --providers=<agent> --scope=<project|global>`. For Antigravity project scope, upstream writes to `.agent/skills/impeccable/`.
4. **`research` (`mattpocock/skills`)**: Verified upstream (`--skill research`) as of `2026-12-20`.
5. **`code-review` (`mattpocock/skills`)**: May shadow built-in `/code-review` slash commands depending on harness precedence.
6. **`procedural-blender-animation` & `three-d-*` (`remi-kailli/blender-procedural-animation-skill`)**: Written with Hermes Agent tool names (`terminal`, `skill_view`, `vision_analyze`), with a mapping table in upstream `docs/COMPATIBILITY.md` for Claude Code, Codex, OpenCode, and Antigravity. Requires Blender (`>=5.3` tested) and Python 3 for procedural animation/auditing.
7. **`gpt-3d-skill` (`grapeot/gpt_3d_skill`)**: Upstream uses loose Markdown files (`skills/skill_gpt_3d.md`) without `SKILL.md` frontmatter. Buildkre clones the repository (`git-clone` install method), strips `.git`, and generates a root `SKILL.md` router entrypoint so Antigravity, Codex, OpenCode, and Claude Code discover it automatically.
