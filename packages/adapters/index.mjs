import os from "node:os";
import path from "node:path";

export const SUPPORTED_AGENTS = ["antigravity", "codex", "opencode", "claude-code"];

function expandHome(rawPath) {
  const home = os.homedir();
  if (rawPath === "~") return home;
  if (rawPath.startsWith("~/")) return path.join(home, rawPath.slice(2));
  return rawPath;
}

export function isSupportedAgent(agent) {
  return SUPPORTED_AGENTS.includes(agent);
}

export function resolveSkillsDir(scope, projectDir, agent = "antigravity", compatibility = null) {
  if (scope !== "project" && scope !== "global") {
    throw new Error(`Invalid scope '${scope}'. Expected 'project' or 'global'.`);
  }
  if (!isSupportedAgent(agent)) {
    throw new Error(
      `Invalid agent '${agent}'. Expected one of: ${SUPPORTED_AGENTS.join(", ")}.`
    );
  }

  const envOverrideMap = {
    antigravity: process.env.ANTIGRAVITY_GLOBAL_SKILLS_DIR,
    codex: process.env.CODEX_GLOBAL_SKILLS_DIR,
    opencode: process.env.OPENCODE_GLOBAL_SKILLS_DIR,
    "claude-code": process.env.CLAUDE_GLOBAL_SKILLS_DIR,
  };

  if (scope === "global" && envOverrideMap[agent]) {
    return envOverrideMap[agent];
  }

  const agentCfg = compatibility?.agents?.[agent];
  if (agentCfg) {
    if (scope === "global") {
      return expandHome(agentCfg.global_skills_dir);
    }
    return path.join(path.resolve(projectDir || process.cwd()), agentCfg.project_skills_dir);
  }

  const home = os.homedir();
  const baseProject = path.resolve(projectDir || process.cwd());
  const defaults = {
    antigravity: {
      global: path.join(home, ".gemini", "config", "skills"),
      project: path.join(baseProject, ".agents", "skills"),
    },
    codex: {
      global: path.join(home, ".agents", "skills"),
      project: path.join(baseProject, ".agents", "skills"),
    },
    opencode: {
      global: path.join(home, ".config", "opencode", "skills"),
      project: path.join(baseProject, ".opencode", "skills"),
    },
    "claude-code": {
      global: path.join(home, ".claude", "skills"),
      project: path.join(baseProject, ".claude", "skills"),
    },
  };
  return defaults[agent][scope];
}

export function resolveLegacySkillsDir(scope, projectDir, agent = "antigravity") {
  if (agent !== "antigravity") return null;
  const home = os.homedir();
  const baseProject = path.resolve(projectDir || process.cwd());
  return scope === "global"
    ? process.env.ANTIGRAVITY_LEGACY_GLOBAL_SKILLS_DIR ||
        path.join(home, ".gemini", "antigravity", "skills")
    : path.join(baseProject, ".agent", "skills");
}

export function adaptInstallCommand(rawCommand, method, agent = "antigravity") {
  if (!rawCommand) return rawCommand;
  if (method === "vercel-skills-cli" && agent !== "antigravity") {
    return rawCommand.replace(/-a antigravity\b/g, `-a ${agent}`);
  }
  if (method === "dedicated-cli") {
    const mapped = agent === "claude-code" ? "claude" : agent;
    return rawCommand
      .replace(/--ai antigravity\b/g, `--ai ${mapped}`)
      .replace(/--providers=antigravity\b/g, `--providers=${mapped}`);
  }
  if (method === "git-clone") {
    const projectMap = {
      antigravity: ".agents/skills",
      codex: ".agents/skills",
      opencode: ".opencode/skills",
      "claude-code": ".claude/skills",
    };
    const globalMap = {
      antigravity: "~/.gemini/config/skills",
      codex: "~/.agents/skills",
      opencode: "~/.config/opencode/skills",
      "claude-code": "~/.claude/skills",
    };
    return rawCommand
      .replace(/\.agents\/skills\b/g, projectMap[agent] || ".agents/skills")
      .replace(/~\/\.gemini\/config\/skills\b/g, globalMap[agent] || "~/.gemini/config/skills");
  }
  return rawCommand;
}
