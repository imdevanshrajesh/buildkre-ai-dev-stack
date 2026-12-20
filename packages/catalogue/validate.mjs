import fs from "node:fs";
import path from "node:path";

function assert(condition, message) {
  if (!condition) {
    throw new Error(`Catalogue validation failed: ${message}`);
  }
}

function isNonEmptyString(val) {
  return typeof val === "string" && val.trim().length > 0;
}

function isValidHttpUrl(val) {
  if (!isNonEmptyString(val)) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function validateSkillsCatalog(data) {
  assert(data && typeof data === "object", "skills.json must be an object");
  assert(Array.isArray(data.skills), "skills.json must contain a 'skills' array");
  const seen = new Set();
  for (const s of data.skills) {
    assert(isNonEmptyString(s.id), "skill entry missing string 'id'");
    assert(!seen.has(s.id), `duplicate skill id '${s.id}'`);
    seen.add(s.id);
    assert(isNonEmptyString(s.name), `skill '${s.id}' missing 'name'`);
    assert(isNonEmptyString(s.category), `skill '${s.id}' missing 'category'`);
    assert(isNonEmptyString(s.status), `skill '${s.id}' missing 'status'`);
    assert(isNonEmptyString(s.install_method), `skill '${s.id}' missing 'install_method'`);
    assert(isNonEmptyString(s.purpose), `skill '${s.id}' missing 'purpose'`);
    assert(isNonEmptyString(s.license), `skill '${s.id}' missing 'license'`);
    assert(Array.isArray(s.dependencies), `skill '${s.id}' 'dependencies' must be an array`);
  }
  return data;
}

export function validateToolsCatalog(data) {
  assert(data && typeof data === "object", "tools.json must be an object");
  assert(Array.isArray(data.tools), "tools.json must contain a 'tools' array");
  const seen = new Set();
  for (const t of data.tools) {
    assert(isNonEmptyString(t.id), "tool entry missing string 'id'");
    assert(!seen.has(t.id), `duplicate tool id '${t.id}'`);
    seen.add(t.id);
    assert(isNonEmptyString(t.name), `tool '${t.id}' missing 'name'`);
    assert(isNonEmptyString(t.category), `tool '${t.id}' missing 'category'`);
    assert(isNonEmptyString(t.type), `tool '${t.id}' missing 'type'`);
    assert(isNonEmptyString(t.license), `tool '${t.id}' missing 'license'`);
  }
  return data;
}

export function validateMcpCatalog(data) {
  assert(data && typeof data === "object", "mcp-servers.json must be an object");
  assert(Array.isArray(data.servers), "mcp-servers.json must contain a 'servers' array");
  const seen = new Set();
  for (const m of data.servers) {
    assert(isNonEmptyString(m.id), "mcp server entry missing string 'id'");
    assert(!seen.has(m.id), `duplicate mcp server id '${m.id}'`);
    seen.add(m.id);
    assert(isNonEmptyString(m.name), `mcp '${m.id}' missing 'name'`);
    assert(isNonEmptyString(m.category), `mcp '${m.id}' missing 'category'`);
    assert(isValidHttpUrl(m.repository), `mcp '${m.id}' has invalid repository URL`);
    assert(m.mcp_config && typeof m.mcp_config === "object", `mcp '${m.id}' missing 'mcp_config'`);
  }
  return data;
}

export function validateCompatibilityCatalog(data) {
  assert(data && typeof data === "object", "compatibility.json must be an object");
  assert(data.agents && typeof data.agents === "object", "compatibility.json missing 'agents' map");
  for (const [key, agent] of Object.entries(data.agents)) {
    assert(isNonEmptyString(agent.name), `agent '${key}' missing 'name'`);
    assert(isNonEmptyString(agent.project_skills_dir), `agent '${key}' missing 'project_skills_dir'`);
    assert(isNonEmptyString(agent.global_skills_dir), `agent '${key}' missing 'global_skills_dir'`);
  }
  return data;
}

export function validateApplicationsCatalog(data) {
  assert(data && typeof data === "object", "applications.json must be an object");
  assert(Array.isArray(data.categories), "applications.json missing 'categories' array");
  assert(Array.isArray(data.applications), "applications.json missing 'applications' array");
  const validCategories = new Set(data.categories);
  const allowedPlatforms = new Set(["macOS", "Windows", "Linux", "Web"]);
  const seen = new Set();
  for (const app of data.applications) {
    assert(isNonEmptyString(app.id), "application entry missing string 'id'");
    assert(!seen.has(app.id), `duplicate application id '${app.id}'`);
    seen.add(app.id);
    assert(isNonEmptyString(app.name), `application '${app.id}' missing 'name'`);
    assert(validCategories.has(app.category), `application '${app.id}' has unknown category '${app.category}'`);
    assert(isNonEmptyString(app.description), `application '${app.id}' missing 'description'`);
    assert(isValidHttpUrl(app.url), `application '${app.id}' has invalid url '${app.url}'`);
    assert(isNonEmptyString(app.domain), `application '${app.id}' missing 'domain'`);
    assert(Array.isArray(app.platforms) && app.platforms.length > 0, `application '${app.id}' must list verified platforms`);
    assert(app.platform_verified === true, `application '${app.id}' must explicitly confirm 'platform_verified: true'`);
    for (const p of app.platforms) {
      assert(allowedPlatforms.has(p), `application '${app.id}' has invalid platform '${p}'`);
    }
  }
  return data;
}

export function readAndValidateAll(catalogDir, overrides = {}) {
  const skillsPath = overrides.skillsPath || path.join(catalogDir, "skills.json");
  const toolsPath = path.join(catalogDir, "tools.json");
  const mcpPath = path.join(catalogDir, "mcp-servers.json");
  const compatPath = path.join(catalogDir, "compatibility.json");
  const appsPath = path.join(catalogDir, "applications.json");

  const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

  return {
    skills: validateSkillsCatalog(readJson(skillsPath)),
    tools: validateToolsCatalog(readJson(toolsPath)),
    mcp: validateMcpCatalog(readJson(mcpPath)),
    compatibility: validateCompatibilityCatalog(readJson(compatPath)),
    applications: validateApplicationsCatalog(readJson(appsPath)),
  };
}
