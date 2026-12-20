# Browser MCP Servers

MCP (Model Context Protocol) servers are configured in Antigravity's `mcp_config.json` — they are **never** installed into `.agents/skills/` or `~/.gemini/config/skills/`.

## Antigravity MCP Configuration Paths
- **Project scope**: `<workspace-root>/.agents/mcp_config.json`
- **Global scope**: `~/.gemini/config/mcp_config.json`

## Chrome DevTools MCP (`ChromeDevTools/chrome-devtools-mcp`)
- **Type**: MCP Server (plus CLI and 8 optional bundled skills)
- **License**: BSD-3-Clause (as of `v1.17.0`)
- **Latest Verified**: `v1.17.0` (2026-12-17)
- **Antigravity Status**: Pre-bundled in Antigravity 2.0 via `/browser`, and explicitly configurable via `mcp_config.json`.
- **Dependencies**: Node.js LTS (`>= 20`), Google Chrome or Chrome for Testing.

### Configuration
Copy `mcp_config.example.json` into `.agents/mcp_config.json` (project) or merge its `mcpServers` block into `~/.gemini/config/mcp_config.json` (global):

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": [
        "-y",
        "chrome-devtools-mcp@latest",
        "--no-usage-statistics"
      ]
    }
  }
}
```

### Security & Privacy Rules
1. **Isolated browser only**: Chrome DevTools MCP grants the agent full read, inspect, network, and DOM modification access. **Never** attach it to a browser profile containing personal or production authenticated sessions.
2. **Telemetry**: Pass `--no-usage-statistics` (or set `CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS=1`) to disable default Google usage telemetry. Pass `--no-performance-crux` if you do not want trace URLs sent to the CrUX API.
