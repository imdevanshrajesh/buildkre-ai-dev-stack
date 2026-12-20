export interface SkillEntry {
  id: string;
  catalog_number?: number | null;
  name: string;
  category: string;
  type: string;
  status: string;
  repository: string;
  upstream_skill_slug?: string | null;
  skill_md_path: string;
  license: string;
  latest_verified_ref?: string;
  install_method: string;
  local_source_path?: string;
  install_command_project?: string | null;
  install_command_global?: string | null;
  dependencies: string[];
  antigravity_support: string;
  vercel_skills_cli: boolean;
  purpose: string;
  security_notes?: string;
}

export interface ToolEntry {
  id: string;
  catalog_number?: number | null;
  name: string;
  category: string;
  type: string;
  status: string;
  repository: string;
  official_docs?: string;
  license: string;
  latest_version?: string;
  install_macos?: string;
  install_windows?: string;
  install_linux?: string;
  ci_integration?: string;
  security_notes?: string;
}

export interface McpServerEntry {
  id: string;
  catalog_number?: number | null;
  name: string;
  category: string;
  type: string;
  status: string;
  repository: string;
  official_docs?: string;
  license: string;
  latest_version?: string;
  dependencies: string[];
  antigravity_support?: string;
  antigravity_note?: string;
  supported_agents?: string[];
  setup_steps?: string[];
  mcp_config: Record<string, unknown>;
  security_notes?: string;
}

export interface AgentEntry {
  name: string;
  priority: string;
  project_skills_dir: string;
  legacy_project_skills_dir?: string;
  global_skills_dir: string;
  cross_tool_global_skills_dir?: string;
  legacy_ide_global_skills_dir?: string;
  mcp_project_config?: string;
  mcp_global_config?: string;
  vercel_skills_cli_agent_flag: string;
  vercel_skills_cli_required_flags?: string[];
  known_gotchas?: string[];
}

export interface ApplicationEntry {
  id: string;
  name: string;
  category: string;
  description: string;
  url: string;
  domain: string;
  platforms: Array<"macOS" | "Windows" | "Linux" | "Web">;
  platform_verified: boolean;
  platform_notes?: string;
}

export interface BuildkreCatalogue {
  skills: { schema_version: string; last_verified: string; skills: SkillEntry[] };
  tools: { schema_version: string; last_verified: string; tools: ToolEntry[] };
  mcp: {
    schema_version: string;
    last_verified: string;
    antigravity_config_paths: { project: string; global: string };
    servers: McpServerEntry[];
  };
  compatibility: {
    schema_version: string;
    last_verified: string;
    agents: Record<string, AgentEntry>;
    runtime_requirements: Record<string, string>;
  };
  applications: {
    schema_version: string;
    last_verified: string;
    categories: string[];
    applications: ApplicationEntry[];
  };
}

export function loadCatalogue(options?: {
  catalogDir?: string;
  skillsPath?: string;
}): BuildkreCatalogue;
