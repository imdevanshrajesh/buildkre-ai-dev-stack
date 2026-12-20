# Compatibility Report

Last verified: 2026-12-20.

## Agent Harnesses

| Harness | Support Tier | Project Skills Path | Global Skills Path | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Google Antigravity** (App, IDE, CLI) | **Primary** | `.agents/skills/` | `~/.gemini/config/skills/` | Always install with `--copy`. Chrome DevTools MCP pre-bundled in Antigravity 2.0 (`/browser`). |
| **Claude Code** | Future Secondary | `.claude/skills/` | `~/.claude/skills/` | Compatible via `SKILL.md` standard and `npx skills add -a claude-code`. |
| **OpenAI Codex** | Future Secondary | `.agents/skills/` | `~/.agents/skills/` | Compatible via `SKILL.md` standard and `npx skills add -a codex`. |

## Skill-Specific Compatibility Caveats

1. **`security-audit` (`cloudflare/security-audit-skill`)**: Lists Antigravity (`agy`) in its README harness table, but maintainers explicitly mark it **untested**. Run its built-in self-test before relying on multi-agent delegation.
2. **`ui-ux-pro-max`**: Requires Python 3 and must be installed via `npx ui-ux-pro-max-cli init --ai antigravity` so `SKILL.md` anchors `scripts/search.py` to the correct directory.
3. **`impeccable`**: Explicitly supports Google Antigravity, installed at **project scope** (`npx impeccable install`). Global installation is not used.
4. **`research` (`mattpocock/skills`)**: Currently marked **Unverified**; skipped by `install.sh` until upstream slug is confirmed.
5. **`code-review` (`mattpocock/skills`)**: May shadow built-in `/code-review` slash commands depending on harness precedence.
