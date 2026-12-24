import path from "node:path";
import type {
  AgentEntry,
  ApplicationEntry,
  BuildkreCatalogue,
  McpServerEntry,
  SkillEntry,
  ToolEntry,
} from "@buildkre/catalogue";
import { loadCatalogue } from "../../../../packages/catalogue/index.mjs";
import { adaptInstallCommand } from "../../../../packages/adapters/index.mjs";

export type ResourceKind =
  | "Agent Skill"
  | "MCP Server"
  | "CLI Tool"
  | "Application"
  | "Framework / Library";

export interface StackItem {
  id: string;
  name: string;
  description: string;
  stackGroup:
    | "AI coding agents"
    | "Development skills"
    | "UI/UX skills"
    | "Engineering skills"
    | "Security tools"
    | "Testing tools"
    | "Documentation tools"
    | "Animation and 3D tools"
    | "MCP integrations"
    | "Developer utilities";
  resourceKind: ResourceKind;
  supportedAgents: string[];
  installAvailability: string;
  docsHref: string;
  repoUrl?: string;
  detailHref?: string;
}

export function getSharedCatalogue(): BuildkreCatalogue {
  const catalogDir = path.resolve(process.cwd(), "../../catalog");
  return loadCatalogue({ catalogDir });
}

export function getAllAgentNames(compatibility: BuildkreCatalogue["compatibility"]): string[] {
  return Object.values(compatibility.agents).map((a: AgentEntry) => a.name);
}

export function getSkillAgentCommands(
  skill: SkillEntry,
  compatibility: BuildkreCatalogue["compatibility"]
) {
  const agents = Object.entries(compatibility.agents);
  return agents.map(([agentId, info]) => {
    if (skill.install_method === "local-copy") {
      return {
        agentId,
        agentName: info.name,
        projectCmd: `buildkre install --skill ${skill.id} --agent ${agentId} --scope project`,
        globalCmd: `buildkre install --skill ${skill.id} --agent ${agentId} --scope global`,
      };
    }

    const adaptedProject = adaptInstallCommand(
      skill.install_command_project,
      skill.install_method,
      agentId
    );
    const adaptedGlobal = adaptInstallCommand(
      skill.install_command_global,
      skill.install_method,
      agentId
    );

    return {
      agentId,
      agentName: info.name,
      projectCmd: adaptedProject || null,
      globalCmd: adaptedGlobal || null,
    };
  });
}

export function getSkillUsageGuidance(skill: SkillEntry): string {
  const map: Record<string, string> = {
    planning:
      "Invoke during product discovery, architecture design, or before writing new feature code to eliminate ambiguity and lock down decisions.",
    design:
      "Invoke when building or reviewing landing pages, Apple-style scrollytelling product previews, web interfaces, design systems, typography, layout rhythm, and accessibility.",
    engineering:
      "Invoke during active feature implementation, bug diagnosis, structural refactoring, and pre-merge code reviews.",
    security:
      "Invoke before production releases or when auditing diffs, authentication flows, and sensitive service boundaries (run untrusted repos inside a sandbox).",
    documentation:
      "Invoke when bootstrapping repository docs or auditing README, ARCHITECTURE, API, SECURITY, and CHANGELOG files against actual code.",
    animation:
      "Invoke when producing 3D films or procedural models in Blender (Procedural Blender Animation, GPT 3D Skill), preparing Blender projects for headless Web GPU rendering (Blender Web GPU), creating programmatic React videos (Remotion), or mathematical explainer animations (Manim CE).",
  };
  return map[skill.category] || "Invoke when working in this domain inside a supported coding agent.";
}

export function buildDevelopmentStackItems(catalogue: BuildkreCatalogue): StackItem[] {
  const items: StackItem[] = [];
  const allAgentIds = Object.keys(catalogue.compatibility.agents);

  // 1. AI coding agents
  for (const [id, agent] of Object.entries(catalogue.compatibility.agents)) {
    const matchingApp = catalogue.applications.applications.find(
      (a: ApplicationEntry) => a.id === "google-antigravity" && id === "antigravity"
    );
    items.push({
      id: `agent-${id}`,
      name: agent.name,
      description: `Project skills: ${agent.project_skills_dir} · Global skills: ${agent.global_skills_dir}`,
      stackGroup: "AI coding agents",
      resourceKind: matchingApp ? "Application" : "CLI Tool",
      supportedAgents: [agent.name],
      installAvailability: `${agent.priority} target via buildkre --agent ${id}`,
      docsHref: "/docs#supported-agents",
      repoUrl: matchingApp?.url,
    });
  }

  // 2. Skills categorized into Development, UI/UX, Engineering, Security, Documentation, Animation & 3D
  for (const skill of catalogue.skills.skills as SkillEntry[]) {
    let stackGroup: StackItem["stackGroup"] = "Development skills";
    if (skill.category === "design") stackGroup = "UI/UX skills";
    else if (skill.category === "engineering") stackGroup = "Engineering skills";
    else if (skill.category === "security") stackGroup = "Security tools";
    else if (skill.category === "documentation") stackGroup = "Documentation tools";
    else if (skill.category === "animation") stackGroup = "Animation and 3D tools";

    const isLocal = skill.repository.startsWith("local://");
    items.push({
      id: `skill-${skill.id}`,
      name: skill.name,
      description: skill.purpose,
      stackGroup,
      resourceKind: "Agent Skill",
      supportedAgents:
        skill.install_method === "local-copy" ||
        skill.install_method === "git-clone" ||
        skill.vercel_skills_cli ||
        skill.install_method === "dedicated-cli"
          ? allAgentIds.map((k) => catalogue.compatibility.agents[k].name)
          : ["Google Antigravity"],
      installAvailability:
        skill.status === "verified"
          ? skill.install_command_global
            ? "Project & Global via buildkre"
            : "Project scope via buildkre"
          : "Unverified",
      docsHref: `/skills/${skill.id}`,
      detailHref: `/skills/${skill.id}`,
      repoUrl: isLocal ? undefined : skill.repository,
    });
  }

  // 3. Tools & Frameworks / Libraries
  for (const tool of catalogue.tools.tools as ToolEntry[]) {
    let stackGroup: StackItem["stackGroup"] = "Developer utilities";
    let resourceKind: ResourceKind = "CLI Tool";

    if (tool.category === "security") {
      stackGroup = "Security tools";
      resourceKind = "CLI Tool";
    } else if (tool.category === "testing") {
      stackGroup = "Testing tools";
      resourceKind = "Framework / Library";
    } else if (tool.category === "animation") {
      stackGroup = "Animation and 3D tools";
      resourceKind = "Framework / Library";
    } else if (tool.category === "ui-components") {
      stackGroup = "UI/UX skills";
      resourceKind = "Framework / Library";
    } else if (tool.category === "code-quality" || tool.category === "performance") {
      stackGroup = "Engineering skills";
      resourceKind = "CLI Tool";
    } else if (tool.id === "docker-sandboxes") {
      stackGroup = "Developer utilities";
      resourceKind = "CLI Tool";
    } else if (tool.id === "docker") {
      stackGroup = "Developer utilities";
      resourceKind = "Application";
    }

    const platforms = [
      tool.install_macos ? "macOS" : null,
      tool.install_windows ? "Windows" : null,
      tool.install_linux ? "Linux" : null,
    ]
      .filter(Boolean)
      .join(" / ");

    items.push({
      id: `tool-${tool.id}`,
      name: tool.name,
      description: tool.security_notes || `${tool.category} (${tool.latest_version || tool.status})`,
      stackGroup,
      resourceKind,
      supportedAgents: ["Project / Host Environment"],
      installAvailability: platforms || tool.install_macos || "Manual setup",
      docsHref: tool.id === "docker-sandboxes" ? "/docs#docker-sandboxes" : "/docs#architecture",
      repoUrl: tool.repository.startsWith("http") ? tool.repository : undefined,
    });
  }

  // 4. MCP Integrations
  for (const server of catalogue.mcp.servers as McpServerEntry[]) {
    items.push({
      id: `mcp-${server.id}`,
      name: server.name,
      description:
        server.antigravity_note ||
        server.security_notes ||
        `MCP integration (${server.latest_version || "verified"})`,
      stackGroup: "MCP integrations",
      resourceKind: "MCP Server",
      supportedAgents: (server.supported_agents || ["antigravity"]).map(
        (id) => catalogue.compatibility.agents[id]?.name || id
      ),
      installAvailability: "Configure in mcp_config.json",
      docsHref: "/integrations",
      repoUrl: server.repository,
    });
  }

  return items;
}
