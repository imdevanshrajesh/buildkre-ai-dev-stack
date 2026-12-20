# Compatibility Report

Last verified: 2026-12-20.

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
