# Testing & Browser Verification Tools

## Playwright (`microsoft/playwright`)
- **Type**: Development Tool (E2E testing framework) — **not** an Agent Skill.
- **License**: Apache-2.0
- **Latest Verified**: `v1.66.0` (2026-12-10)
- **Requirements**: Node.js `>= 20`

### Setup in a Next.js / TypeScript Project
```bash
npm init playwright@latest
# Or add to an existing project:
npm install --save-dev @playwright/test
npx playwright install
```

### CI Command
```bash
npx playwright install --with-deps
npx playwright test
```

### Optional Agent Integrations
Microsoft also publishes two optional agent companions:
- **Playwright MCP**: `npx @playwright/mcp@latest` (or built-in `npx playwright mcp` in Playwright `>= v1.62.0`). See `../../mcp/browser/README.md`.
- **Playwright CLI Skill**: `microsoft/playwright-cli` (`skills/playwright-cli/SKILL.md`), installable via `playwright-cli install --skills=agents`.
