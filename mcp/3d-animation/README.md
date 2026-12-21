# 3D & Animation MCP Servers

MCP (Model Context Protocol) servers are configured in Antigravity's `mcp_config.json` — they are **never** installed into `.agents/skills/` or `~/.gemini/config/skills/`.

## Antigravity MCP Configuration Paths
- **Project scope**: `<workspace-root>/.agents/mcp_config.json`
- **Global scope**: `~/.gemini/config/mcp_config.json`

## Official Blender MCP (`projects.blender.org/lab/blender_mcp`)
- **Type**: MCP Server + Blender Extension Add-on
- **License**: GPL-3.0-or-later
- **Latest Verified**: `v1.0.2` (MCP server) / `v1.0.0` (Blender Add-on, requires Blender `>= 5.1.0`)
- **Official Docs**: https://www.blender.org/lab/mcp-server/
- **Dependencies**: `uv` / `uvx`, Python `>= 3.10`, Blender `>= 5.1.0`

### 1. Install `uv`
```bash
# macOS / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
```
```powershell
# Windows PowerShell
irm https://astral.sh/uv/install.ps1 | iex
```

### 2. Install & Enable the Official Blender Add-on (Blender 5.1+)
1. Open **Blender** -> **Edit -> Preferences -> System** and enable **Allow Online Access**.
2. Go to **Edit -> Preferences -> Get Extensions**, add the Blender Lab repository (`https://lab.blender.org/`), and install the official **MCP** extension (or install `mcp-*.zip` via *Install from Disk...*).
3. Under **Add-ons**, enable **MCP**, check **Auto Start**, and click **Start MCP Server** (listens on `localhost:9876`).

### 3. Configure `mcp_config.json`
Copy `mcp_config.example.json` into `.agents/mcp_config.json` (project) or merge its `mcpServers` block into `~/.gemini/config/mcp_config.json` (global):

```json
{
  "mcpServers": {
    "blender": {
      "command": "uvx",
      "args": [
        "--from",
        "git+https://projects.blender.org/lab/blender_mcp.git#subdirectory=mcp",
        "blender-mcp"
      ]
    }
  }
}
```

### Security Rules
- Connects over a local TCP socket (`localhost:9876`) and exposes `execute_blender_code` (runs Python inside Blender). Only enable in trusted scenes and projects.
- Optional environment variables: `BLENDER_MCP_HOST` (default `127.0.0.1`) and `BLENDER_MCP_PORT` (default `9876`).
- If you are on Blender 3.0–5.0 (older than 5.1), see the community fallback `ahujasid/mcp-for-blender`.
