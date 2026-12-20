import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export function commandPath(bin) {
  const probe = process.platform === "win32" ? "where" : "which";
  const res = spawnSync(probe, [bin], { encoding: "utf8", shell: false });
  if (res.status !== 0) return "";
  return (res.stdout || "").split(/\r?\n/)[0].trim();
}

export function commandExists(bin) {
  return Boolean(commandPath(bin));
}

export function manifestPath(skillsDir) {
  return path.join(skillsDir, ".buildkre-manifest.json");
}

export function loadManifest(skillsDir) {
  const mp = manifestPath(skillsDir);
  const fallback = {
    schema_version: "1.0.0",
    managed_by: "buildkre-ai-dev-stack",
    installed_skills: {},
  };
  if (!fs.existsSync(mp)) return fallback;
  try {
    const parsed = JSON.parse(fs.readFileSync(mp, "utf8"));
    if (parsed && typeof parsed === "object") {
      return {
        ...fallback,
        ...parsed,
        installed_skills: parsed.installed_skills || {},
      };
    }
  } catch {
    // ignore invalid manifest
  }
  return fallback;
}

export function isManagedSkill(skillsDir, skillId) {
  const m = loadManifest(skillsDir);
  return Object.prototype.hasOwnProperty.call(m.installed_skills, skillId);
}

export function recordManagedSkill(skillsDir, skillId, sourceRef, method, scope, agent) {
  const m = loadManifest(skillsDir);
  m.installed_skills[skillId] = {
    source: sourceRef,
    install_method: method,
    scope,
    agent,
    updated_at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
  };
  fs.mkdirSync(skillsDir, { recursive: true });
  fs.writeFileSync(manifestPath(skillsDir), `${JSON.stringify(m, null, 2)}\n`, "utf8");
}

export function removeManagedSkillRecord(skillsDir, skillId) {
  const mp = manifestPath(skillsDir);
  if (!fs.existsSync(mp)) return;
  const m = loadManifest(skillsDir);
  delete m.installed_skills[skillId];
  fs.writeFileSync(mp, `${JSON.stringify(m, null, 2)}\n`, "utf8");
}

export function listManagedSkills(skillsDir) {
  return Object.keys(loadManifest(skillsDir).installed_skills).sort();
}

export function checkNonSkillEntry(catalogue, targetId) {
  const toolMatch = (catalogue.tools?.tools || []).find((t) => t.id === targetId);
  if (toolMatch) {
    return {
      kind: "TOOL",
      name: toolMatch.name,
      category: toolMatch.category,
      hint: toolMatch.install_macos || "See tools/README.md",
    };
  }
  const mcpMatch = (catalogue.mcp?.servers || []).find((s) => s.id === targetId);
  if (mcpMatch) {
    return {
      kind: "MCP",
      name: mcpMatch.name,
      category: mcpMatch.category,
      hint: `mcp/${mcpMatch.category}/README.md`,
    };
  }
  return null;
}

export function checkDependencies(deps = []) {
  const missing = [];
  for (const dep of deps) {
    if (dep.startsWith("node")) {
      if (!commandExists("node")) missing.push(dep);
    } else if (dep === "npx") {
      if (!commandExists("npx")) missing.push("npx");
    } else if (dep === "git") {
      if (!commandExists("git")) missing.push("git");
    } else if (dep === "python3") {
      if (!commandExists("python3") && !commandExists("python")) missing.push("python3");
    }
  }
  return missing;
}
