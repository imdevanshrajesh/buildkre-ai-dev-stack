#!/usr/bin/env node
/**
 * Buildkre Developer Ecosystem — Cross-Platform CLI (macOS, Windows, Linux)
 * Consumes shared @buildkre/catalogue, @buildkre/adapters, and @buildkre/core packages.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

import {
  adaptInstallCommand,
  resolveLegacySkillsDir,
  resolveSkillsDir,
} from "../packages/adapters/index.mjs";
import { loadCatalogue } from "../packages/catalogue/index.mjs";
import {
  inspectDockerSandboxEnvironment,
  printDockerSandboxReport,
  runDockerSandboxInstall,
} from "../packages/core/docker-sandbox.mjs";
import {
  checkDependencies,
  checkNonSkillEntry,
  commandExists,
  commandPath,
  isManagedSkill,
  listManagedSkills,
  manifestPath,
  recordManagedSkill,
  removeManagedSkillRecord,
} from "../packages/core/index.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

const USE_COLOR = Boolean(process.stdout.isTTY && !process.env.NO_COLOR);
const C = {
  reset: USE_COLOR ? "\x1b[0m" : "",
  bold: USE_COLOR ? "\x1b[1m" : "",
  dim: USE_COLOR ? "\x1b[2m" : "",
  cyan: USE_COLOR ? "\x1b[36m" : "",
  green: USE_COLOR ? "\x1b[32m" : "",
  yellow: USE_COLOR ? "\x1b[33m" : "",
  red: USE_COLOR ? "\x1b[31m" : "",
};

const logInfo = (msg) => console.log(`[INFO]  ${msg}`);
const logOk = (msg) => console.log(`[OK]    ${msg}`);
const logWarn = (msg) => console.error(`[WARN]  ${msg}`);
const logError = (msg) => console.error(`[ERROR] ${msg}`);
const logDry = (msg) => console.log(`[DRY]   ${msg}`);

function getCatalogue() {
  return loadCatalogue();
}

function expandTilde(p) {
  if (p === "~") return os.homedir();
  if (p.startsWith("~/") || p.startsWith("~\\")) {
    return path.join(os.homedir(), p.slice(2));
  }
  return p;
}

function usage() {
  console.log(`Buildkre Developer Ecosystem — Cross-Platform CLI (macOS, Windows, Linux)

Usage:
  ./buildkre [OPTIONS]                 (macOS / Linux / Git Bash / PowerShell)
  buildkre [OPTIONS]                   (Windows CMD)
  ./buildkre <subcommand> [ARGS...]

Interactive Options:
  --dry-run             Preview all planned actions without modifying files
  --help, -h            Show this help message

Subcommands:
  install [ARGS...]          Install skills (--all | --category <name> | --skill <id>)
  verify [ARGS...]           Verify environment, shared catalogs, and installed skills
  update [ARGS...]           Update Buildkre-managed skills
  uninstall [ARGS...]        Uninstall Buildkre-managed skills (--all | --skill <id>)
  docker-sandbox <action>    Manage Docker Sandboxes (install | verify | status)
  self-update                Update the global ~/.buildkre CLI runtime (excludes apps/web)
  self-uninstall             Remove the global ~/.buildkre CLI runtime and shim

Common Subcommand Options:
  --agent <id>          antigravity (default), codex, opencode, or claude-code
  --scope <scope>       project (default) or global
  --project-dir <path>  Target project directory (default: current directory)
  --dry-run             Preview actions without modifying files
  --force               Overwrite an already installed Buildkre-managed skill`);
}

function parseFlags(args, { allowSelection = false, allowForce = false } = {}) {
  const opts = {
    mode: "",
    targetValue: "",
    agent: "antigravity",
    scope: "project",
    projectDir: process.cwd(),
    dryRun: false,
    force: false,
    help: false,
  };

  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (allowSelection && a === "--all") {
      opts.mode = "all";
    } else if (allowSelection && a === "--category") {
      opts.mode = "category";
      opts.targetValue = args[++i] || "";
      if (!opts.targetValue) {
        logError("--category requires a value");
        process.exit(1);
      }
    } else if (allowSelection && a === "--skill") {
      opts.mode = "skill";
      opts.targetValue = args[++i] || "";
      if (!opts.targetValue) {
        logError("--skill requires a value");
        process.exit(1);
      }
    } else if (a === "--agent") {
      opts.agent = args[++i] || "";
      if (!opts.agent) {
        logError("--agent requires 'antigravity', 'codex', 'opencode', or 'claude-code'");
        process.exit(1);
      }
    } else if (a === "--scope") {
      opts.scope = args[++i] || "";
      if (!opts.scope) {
        logError("--scope requires 'project' or 'global'");
        process.exit(1);
      }
    } else if (a === "--project-dir") {
      opts.projectDir = args[++i] || "";
      if (!opts.projectDir) {
        logError("--project-dir requires a directory path");
        process.exit(1);
      }
    } else if (a === "--dry-run") {
      opts.dryRun = true;
    } else if (allowForce && a === "--force") {
      opts.force = true;
    } else if (a === "--help" || a === "-h") {
      opts.help = true;
    } else {
      logError(`Unknown option: ${a}`);
      process.exit(1);
    }
  }
  return opts;
}

function ensureGitSkillEntrypoint(cloneDir, skill) {
  const skillMdPath = path.join(cloneDir, "SKILL.md");
  if (fs.existsSync(skillMdPath)) return;

  const candidates = [];
  if (skill.upstream_skill_slug) {
    candidates.push(path.join(cloneDir, "skills", `${skill.upstream_skill_slug}.md`));
    candidates.push(path.join(cloneDir, `${skill.upstream_skill_slug}.md`));
  }
  candidates.push(path.join(cloneDir, "README.md"));

  const sourcePath = candidates.find((p) => fs.existsSync(p));
  if (!sourcePath) return;

  const sourceDir = path.dirname(sourcePath);
  const relFromClone = path.relative(cloneDir, sourceDir);
  let body = fs.readFileSync(sourcePath, "utf8");

  if (relFromClone && relFromClone !== ".") {
    body = body.replace(/\]\(([^)]+)\)/g, (full, rawTarget) => {
      if (
        rawTarget.startsWith("http://") ||
        rawTarget.startsWith("https://") ||
        rawTarget.startsWith("#") ||
        rawTarget.startsWith("mailto:")
      ) {
        return full;
      }
      const [filePart, hashPart] = rawTarget.split("#");
      if (!filePart) return full;
      const resolved = path.resolve(sourceDir, filePart);
      if (fs.existsSync(resolved) && resolved.startsWith(cloneDir)) {
        const rel = path.relative(cloneDir, resolved).split(path.sep).join("/");
        return `](${rel}${hashPart ? `#${hashPart}` : ""})`;
      }
      return full;
    });
  }

  const frontmatter = [
    "---",
    `name: ${skill.id}`,
    `description: ${JSON.stringify(skill.purpose)}`,
    "---",
    "",
  ].join("\n");

  fs.writeFileSync(skillMdPath, `${frontmatter}${body}`, "utf8");
}

function runInstall(args) {
  const opts = parseFlags(args, { allowSelection: true, allowForce: true });
  if (opts.help) {
    console.log(
      "Usage: ./buildkre install [--all | --category <name> | --skill <id>] [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>] [--dry-run] [--force]"
    );
    return 0;
  }
  if (!opts.mode) {
    logError("No selection specified. Use --all, --category <name>, or --skill <id>.");
    return 1;
  }

  const catalogue = getCatalogue();

  if (opts.mode === "skill") {
    const nonSkill = checkNonSkillEntry(catalogue, opts.targetValue);
    if (nonSkill) {
      if (nonSkill.kind === "MCP") {
        logError(`'${opts.targetValue}' (${nonSkill.name}) is an MCP Server, not an Agent Skill.`);
        logInfo(`Configure it in mcp_config.json instead. See: ${nonSkill.hint}`);
      } else {
        logError(`'${opts.targetValue}' (${nonSkill.name}) is a ${nonSkill.category} Tool, not an Agent Skill.`);
        logInfo(`Install it separately (e.g., ${nonSkill.hint}) or see tools/${nonSkill.category}/README.md.`);
      }
      return 1;
    }
  }

  const skills = catalogue.skills.skills;
  let selected = [];
  if (opts.mode === "all") {
    selected = skills;
  } else if (opts.mode === "category") {
    selected = skills.filter((s) => s.category === opts.targetValue);
    if (selected.length === 0) {
      const valid = [...new Set(skills.map((s) => s.category))].sort().join(", ");
      logError(`Unknown category '${opts.targetValue}'. Valid categories: ${valid}`);
      return 1;
    }
  } else if (opts.mode === "skill") {
    const found = skills.find((s) => s.id === opts.targetValue);
    if (!found) {
      logError(`Skill '${opts.targetValue}' not found in catalog/skills.json.`);
      return 1;
    }
    selected = [found];
  }

  const projectDir = path.resolve(opts.projectDir);
  const skillsDir = resolveSkillsDir(
    opts.scope,
    projectDir,
    opts.agent,
    catalogue.compatibility
  );

  logInfo(`Target agent: ${opts.agent}`);
  logInfo(`Target scope: ${opts.scope}`);
  logInfo(`Target directory: ${skillsDir}`);
  if (opts.dryRun) {
    logInfo("Mode: DRY-RUN (no files will be created or modified)");
  }

  let installed = 0;
  let skipped = 0;
  let failed = 0;

  for (const s of selected) {
    const destDir = path.join(skillsDir, s.id);
    if (s.status === "unverified" || s.install_method === "unverified") {
      logWarn(`Skipping '${s.id}': marked UNVERIFIED in catalog/skills.json.`);
      skipped += 1;
      continue;
    }

    if (fs.existsSync(destDir)) {
      if (isManagedSkill(skillsDir, s.id)) {
        if (!opts.force) {
          logInfo(
            `Skipping '${s.id}': already installed and managed by Buildkre (use --force or ./buildkre update to refresh).`
          );
          skipped += 1;
          continue;
        }
      } else {
        logWarn(
          `Preserving existing unmanaged skill at '${destDir}' (not managed by Buildkre; will NOT overwrite).`
        );
        skipped += 1;
        continue;
      }
    }

    const missing = checkDependencies(s.dependencies || []);
    if (missing.length > 0) {
      logError(`Cannot install '${s.id}': missing required dependencies: ${missing.join(" ")}`);
      failed += 1;
      continue;
    }

    if (s.install_method === "local-copy") {
      const localSrc = path.join(REPO_ROOT, s.local_source_path);
      if (!fs.existsSync(path.join(localSrc, "SKILL.md"))) {
        logError(`Custom skill source missing SKILL.md at '${localSrc}'.`);
        failed += 1;
        continue;
      }
      if (opts.dryRun) {
        logDry(`Would copy custom skill '${s.id}' from '${localSrc}' to '${destDir}'`);
        logDry(`Would record '${s.id}' in '${manifestPath(skillsDir)}'`);
        installed += 1;
        continue;
      }
      fs.mkdirSync(skillsDir, { recursive: true });
      fs.rmSync(destDir, { recursive: true, force: true });
      fs.cpSync(localSrc, destDir, { recursive: true });
      recordManagedSkill(skillsDir, s.id, s.repository, s.install_method, opts.scope, opts.agent);
      logOk(`Installed custom skill '${s.id}' -> ${destDir}`);
      installed += 1;
      continue;
    }

    if (s.install_method === "git-clone") {
      if (opts.dryRun) {
        logDry(
          `Would clone '${s.repository}' into '${destDir}', remove '.git', and ensure '${path.join(destDir, "SKILL.md")}'`
        );
        logDry(`Would record '${s.id}' in '${manifestPath(skillsDir)}'`);
        installed += 1;
        continue;
      }

      logInfo(`Installing '${s.id}' from upstream git repository (${s.repository})...`);
      const tmpParent = fs.mkdtempSync(path.join(os.tmpdir(), "buildkre-git-skill-"));
      const cloneDir = path.join(tmpParent, s.id);
      try {
        const cloneUrl =
          s.repository.startsWith("http") && !s.repository.endsWith(".git")
            ? `${s.repository}.git`
            : s.repository;
        const res = spawnSync("git", ["clone", "--depth", "1", "--quiet", cloneUrl, cloneDir], {
          stdio: "inherit",
        });
        if (res.status !== 0) {
          logError(`Upstream git clone failed for '${s.id}': ${cloneUrl}`);
          failed += 1;
          continue;
        }
        fs.rmSync(path.join(cloneDir, ".git"), { recursive: true, force: true });
        ensureGitSkillEntrypoint(cloneDir, s);
        if (!fs.existsSync(path.join(cloneDir, "SKILL.md"))) {
          logError(`Cloned skill '${s.id}' has no SKILL.md entrypoint in '${cloneDir}'.`);
          failed += 1;
          continue;
        }
        fs.mkdirSync(skillsDir, { recursive: true });
        fs.rmSync(destDir, { recursive: true, force: true });
        fs.cpSync(cloneDir, destDir, { recursive: true });
        recordManagedSkill(skillsDir, s.id, s.repository, s.install_method, opts.scope, opts.agent);
        logOk(`Installed '${s.id}' (${opts.agent}, ${opts.scope} scope) -> ${destDir}`);
        installed += 1;
      } finally {
        fs.rmSync(tmpParent, { recursive: true, force: true });
      }
      continue;
    }

    const rawCmd = opts.scope === "global" ? s.install_command_global : s.install_command_project;
    if (!rawCmd) {
      logWarn(
        `Skipping '${s.id}': '${opts.scope}' scope installation is not supported by upstream installer (try --scope project).`
      );
      skipped += 1;
      continue;
    }

    const cmd = adaptInstallCommand(rawCmd, s.install_method, opts.agent);
    if (opts.dryRun) {
      logDry(`Would execute (in ${projectDir}): ${cmd}`);
      logDry(`Would record '${s.id}' in '${manifestPath(skillsDir)}'`);
      installed += 1;
      continue;
    }

    logInfo(`Installing '${s.id}' from upstream (${s.repository})...`);
    fs.mkdirSync(skillsDir, { recursive: true });
    const res = spawnSync(cmd, { cwd: projectDir, stdio: "inherit", shell: true });
    if (res.status === 0) {
      recordManagedSkill(skillsDir, s.id, s.repository, s.install_method, opts.scope, opts.agent);
      logOk(`Installed '${s.id}' (${opts.agent}, ${opts.scope} scope)`);
      installed += 1;
    } else {
      logError(`Upstream installation command failed for '${s.id}': ${cmd}`);
      failed += 1;
    }
  }

  console.log("");
  logInfo(`Summary: installed=${installed}, skipped=${skipped}, failed=${failed}`);
  return failed > 0 ? 1 : 0;
}

function runVerify(args) {
  const opts = parseFlags(args);
  if (opts.help) {
    console.log(
      "Usage: ./buildkre verify [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>]"
    );
    return 0;
  }

  let errors = 0;
  let warnings = 0;

  console.log("=== 1. Environment & Dependency Check ===");
  logInfo(`OS: ${os.type()} (${os.platform()} ${os.arch()})`);
  logInfo(`Node.js: ${process.version}`);

  const checks = [
    ["git", "required", "Repository operations & code-review/security-audit skills"],
    ["node", "required", "Cross-platform CLI, Vercel Skills CLI (>=22.20), Playwright & MCP (>=20)"],
    ["npx", "optional", "Installing upstream skills and running MCP servers"],
    [process.platform === "win32" ? "python" : "python3", "optional", "UI UX Pro Max & Manim"],
  ];

  for (const [bin, level, purpose] of checks) {
    const resolved = commandPath(bin);
    if (resolved) {
      logOk(`${bin} found (${resolved})`);
    } else if (level === "required") {
      logError(`Missing required dependency '${bin}' (${purpose})`);
      errors += 1;
    } else {
      logWarn(`Missing optional dependency '${bin}' (${purpose})`);
      warnings += 1;
    }
  }

  const nodeMajor = Number(process.versions.node.split(".")[0] || 0);
  if (nodeMajor < 22) {
    logWarn(
      `Node.js ${process.version} detected; Vercel Skills CLI (vercel-labs/skills v1.11.0) requires Node.js >= 22.20.`
    );
    warnings += 1;
  } else {
    logOk(`Node.js ${process.version} meets Vercel Skills CLI requirement`);
  }

  console.log("\n=== 2. Security Tools & Docker Sandboxes Check (Optional) ===");
  for (const tool of ["semgrep", "osv-scanner", "betterleaks", "gitleaks", "trivy", "codeql", "sbx"]) {
    if (commandExists(tool)) {
      logOk(`CLI '${tool}' installed (${commandPath(tool)})`);
    } else {
      logInfo(`CLI '${tool}' not installed locally`);
    }
  }

  console.log("\n=== 3. Shared Catalogue & Custom Skill Validation ===");
  let catalogue;
  try {
    catalogue = getCatalogue();
    logOk("Validated catalog/skills.json");
    logOk("Validated catalog/tools.json");
    logOk("Validated catalog/mcp-servers.json");
    logOk("Validated catalog/compatibility.json");
    logOk("Validated catalog/applications.json");
  } catch (err) {
    logError(err.message);
    return 1;
  }

  for (const s of catalogue.skills.skills) {
    if (s.install_method === "local-copy") {
      const sm = path.join(REPO_ROOT, s.local_source_path, "SKILL.md");
      if (!fs.existsSync(sm)) {
        logError(`Custom skill '${s.id}' missing ${sm}`);
        errors += 1;
        continue;
      }
      const text = fs.readFileSync(sm, "utf8");
      if (!text.startsWith("---\n") || !text.includes(`name: ${s.id}`) || !text.includes("description:")) {
        logError(`Custom skill '${s.id}' has invalid YAML frontmatter in ${sm}`);
        errors += 1;
      } else {
        logOk(`Valid custom SKILL.md: ${s.id}`);
      }
    }
  }

  const projectDir = path.resolve(opts.projectDir);
  const skillsDir = resolveSkillsDir(
    opts.scope,
    projectDir,
    opts.agent,
    catalogue.compatibility
  );
  const legacyDir = resolveLegacySkillsDir(opts.scope, projectDir, opts.agent);

  console.log(`\n=== 4. Installed Skills Audit (${opts.agent}, ${opts.scope} scope) ===`);
  logInfo(`Checking directory: ${skillsDir}`);

  if (!fs.existsSync(skillsDir)) {
    logInfo(`Skills directory does not exist yet (no skills installed in ${opts.scope} scope).`);
  } else {
    const managed = listManagedSkills(skillsDir);
    if (managed.length === 0) {
      logInfo(`No Buildkre-managed skills recorded in ${skillsDir}.`);
    } else {
      for (const sid of managed) {
        const sDir = path.join(skillsDir, sid);
        const legDir = legacyDir ? path.join(legacyDir, sid) : null;
        try {
          if (fs.existsSync(sDir) && fs.lstatSync(sDir).isSymbolicLink()) {
            logWarn(
              `Skill '${sid}' is a symlink; Antigravity IDE may fail to discover symlinked skills (reinstall with --copy).`
            );
            warnings += 1;
          }
        } catch {
          // ignore
        }

        if (fs.existsSync(path.join(sDir, "SKILL.md"))) {
          logOk(`Managed skill verified: ${sid} (${path.join(sDir, "SKILL.md")})`);
        } else if (legDir && fs.existsSync(path.join(legDir, "SKILL.md"))) {
          logOk(`Managed skill verified: ${sid} (${path.join(legDir, "SKILL.md")})`);
        } else if (fs.existsSync(path.join(sDir, sid, "SKILL.md"))) {
          logError(
            `Skill '${sid}' is double-nested (${path.join(sDir, sid, "SKILL.md")}) and will NOT load!`
          );
          errors += 1;
        } else {
          logError(`Managed skill '${sid}' is missing SKILL.md in ${sDir}`);
          errors += 1;
        }
      }
    }
  }

  console.log("");
  logInfo(`Verification complete: errors=${errors}, warnings=${warnings}`);
  return errors > 0 ? 1 : 0;
}

function runUpdate(args) {
  const opts = parseFlags(args, { allowSelection: true });
  if (opts.help) {
    console.log(
      "Usage: ./buildkre update [--skill <id>] [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>] [--dry-run]"
    );
    return 0;
  }
  const catalogue = getCatalogue();
  const projectDir = path.resolve(opts.projectDir);
  const skillsDir = resolveSkillsDir(
    opts.scope,
    projectDir,
    opts.agent,
    catalogue.compatibility
  );
  if (!fs.existsSync(manifestPath(skillsDir))) {
    logInfo(`No Buildkre manifest found in '${skillsDir}'. Nothing to update.`);
    return 0;
  }

  let targets = [];
  if (opts.mode === "skill" && opts.targetValue) {
    if (!isManagedSkill(skillsDir, opts.targetValue)) {
      logError(`Skill '${opts.targetValue}' is not managed by Buildkre in '${skillsDir}'.`);
      return 1;
    }
    targets = [opts.targetValue];
  } else {
    targets = listManagedSkills(skillsDir);
  }

  if (targets.length === 0) {
    logInfo(`No managed skills installed in '${skillsDir}'.`);
    return 0;
  }

  for (const sid of targets) {
    logInfo(`Updating managed skill '${sid}'...`);
    const subArgs = [
      "--skill",
      sid,
      "--agent",
      opts.agent,
      "--scope",
      opts.scope,
      "--project-dir",
      projectDir,
      "--force",
    ];
    if (opts.dryRun) subArgs.push("--dry-run");
    const rc = runInstall(subArgs);
    if (rc !== 0) return rc;
  }
  return 0;
}

function runUninstall(args) {
  const opts = parseFlags(args, { allowSelection: true });
  if (opts.help) {
    console.log(
      "Usage: ./buildkre uninstall [--all | --skill <id>] [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>] [--dry-run]"
    );
    return 0;
  }
  if (!opts.mode || (opts.mode !== "all" && opts.mode !== "skill")) {
    logError("Specify --all or --skill <id>.");
    return 1;
  }

  const catalogue = getCatalogue();
  const projectDir = path.resolve(opts.projectDir);
  const skillsDir = resolveSkillsDir(
    opts.scope,
    projectDir,
    opts.agent,
    catalogue.compatibility
  );
  const legacyDir = resolveLegacySkillsDir(opts.scope, projectDir, opts.agent);

  let targets = [];
  if (opts.mode === "skill") {
    if (!isManagedSkill(skillsDir, opts.targetValue)) {
      logWarn(
        `Refusing to remove '${opts.targetValue}': not recorded as Buildkre-managed in '${skillsDir}'.`
      );
      return 1;
    }
    targets = [opts.targetValue];
  } else {
    targets = listManagedSkills(skillsDir);
  }

  if (targets.length === 0) {
    logInfo(`No Buildkre-managed skills found in '${skillsDir}'.`);
    return 0;
  }

  let removed = 0;
  for (const sid of targets) {
    const destDir = path.join(skillsDir, sid);
    const legDest = legacyDir ? path.join(legacyDir, sid) : null;
    if (opts.dryRun) {
      logDry(`Would remove '${destDir}' and unregister '${sid}' from manifest`);
    } else {
      if (fs.existsSync(destDir)) fs.rmSync(destDir, { recursive: true, force: true });
      if (legDest && fs.existsSync(legDest)) fs.rmSync(legDest, { recursive: true, force: true });
      removeManagedSkillRecord(skillsDir, sid);
      logOk(`Uninstalled '${sid}' from ${skillsDir}`);
    }
    removed += 1;
  }
  logInfo(`Uninstall summary: removed=${removed} (unrelated skills untouched)`);
  return 0;
}

function runSelfUpdate() {
  if (process.platform === "win32") {
    const cmd =
      'irm https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.ps1 | iex';
    logInfo("Updating global Buildkre CLI via PowerShell...");
    const res = spawnSync("powershell", ["-NoProfile", "-Command", cmd], { stdio: "inherit" });
    return res.status || 0;
  }
  const cmd =
    'curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash';
  logInfo("Updating global Buildkre CLI from GitHub (excluding apps/web)...");
  const res = spawnSync("bash", ["-c", cmd], { stdio: "inherit" });
  return res.status || 0;
}

function runSelfUninstall() {
  const installDir = process.env.BUILDKRE_HOME || path.join(os.homedir(), ".buildkre");
  const binShim = path.join(
    process.env.BUILDKRE_BIN_DIR || path.join(os.homedir(), ".local", "bin"),
    "buildkre"
  );
  if (fs.existsSync(binShim)) {
    fs.rmSync(binShim, { force: true });
    logOk(`Removed shim: ${binShim}`);
  }
  if (fs.existsSync(installDir)) {
    fs.rmSync(installDir, { recursive: true, force: true });
    logOk(`Removed Buildkre CLI runtime: ${installDir}`);
  } else {
    logInfo(`No global Buildkre CLI directory found at '${installDir}'.`);
  }
  return 0;
}

async function runDockerSandboxSubcommand(args) {
  const action = args[0] || "status";
  const rest = args.slice(1);
  const dryRun = rest.includes("--dry-run");

  if (action === "--help" || action === "-h" || action === "help") {
    console.log(`Usage: ./buildkre docker-sandbox <install|verify|status> [--dry-run]`);
    return 0;
  }

  if (action === "status" || action === "verify") {
    const report = inspectDockerSandboxEnvironment();
    printDockerSandboxReport(report);
    if (action === "verify" && !report.sbxInstalled) {
      logWarn("Docker Sandboxes (sbx) is not installed on this machine.");
      return 1;
    }
    return 0;
  }

  if (action === "install") {
    const prompter = createPrompter();
    try {
      return await runDockerSandboxInstall({
        dryRun,
        confirmFn: async (q) => {
          const ans = (await prompter.ask(q, "N")).toLowerCase();
          return ans === "y" || ans === "yes";
        },
      });
    } finally {
      prompter.close();
    }
  }

  logError(`Unknown docker-sandbox action '${action}'. Expected 'install', 'verify', or 'status'.`);
  return 1;
}

function createPrompter() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  const queue = [];
  const waiters = [];
  let closed = false;

  rl.on("line", (line) => {
    if (waiters.length > 0) {
      waiters.shift()(line);
    } else {
      queue.push(line);
    }
  });
  rl.on("close", () => {
    closed = true;
    while (waiters.length > 0) {
      waiters.shift()(null);
    }
  });

  async function ask(promptText, defaultVal = "") {
    const suffix = defaultVal ? ` [${defaultVal}]: ` : ": ";
    process.stderr.write(`${C.bold}${promptText}${suffix}${C.reset}`);
    let line;
    if (queue.length > 0) {
      line = queue.shift();
    } else if (closed) {
      line = null;
    } else {
      line = await new Promise((resolve) => waiters.push(resolve));
    }
    if (line === null) {
      process.stderr.write("\n");
      logInfo("Input closed. Exiting.");
      process.exit(0);
    }
    const trimmed = line.trim();
    return trimmed === "" && defaultVal !== "" ? defaultVal : trimmed;
  }

  function close() {
    rl.close();
  }

  return { ask, close };
}

function printBanner() {
  console.log("");
  console.log(`${C.cyan}┌──────────────────────────────────────────────────────────┐${C.reset}`);
  console.log(`${C.bold}${C.cyan}│              BUILDKRE DEVELOPER ENVIRONMENT              │${C.reset}`);
  console.log(`${C.dim}│   Skills • MCP • Tools • Docker Sandboxes • Apps • Docs  │${C.reset}`);
  console.log(`${C.cyan}└──────────────────────────────────────────────────────────┘${C.reset}`);
  console.log("");
}

async function promptScopeProjectAgent(prompter, catalogue, dryRunFlag) {
  console.error(`\n${C.bold}${C.cyan}Select Operation Scope${C.reset}`);
  console.error(`  ${C.bold}1)${C.reset} Global Install   ${C.dim}(install across your user profile)${C.reset}`);
  console.error(`  ${C.bold}2)${C.reset} Project Install  ${C.dim}(install inside a specific repository)${C.reset}\n`);

  let scope = "";
  while (!scope) {
    const choice = (await prompter.ask("Choose scope (1-2)", "2")).toLowerCase();
    if (choice === "1" || choice === "global") scope = "global";
    else if (choice === "2" || choice === "project") scope = "project";
    else logWarn(`Invalid choice '${choice}'. Enter 1 or 2.`);
  }

  let projectDir = process.cwd();
  if (scope === "project") {
    console.error(`\n${C.bold}${C.cyan}Select Project${C.reset}`);
    while (true) {
      const raw = await prompter.ask("Project directory path", process.cwd());
      const resolved = path.resolve(expandTilde(raw));
      if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
        projectDir = resolved;
        break;
      }
      const ans = (
        await prompter.ask(`Directory '${resolved}' does not exist. Create it? (y/N)`, "N")
      ).toLowerCase();
      if (ans === "y" || ans === "yes") {
        if (dryRunFlag) {
          logDry(`Would create directory '${resolved}'`);
        } else {
          fs.mkdirSync(resolved, { recursive: true });
        }
        projectDir = resolved;
        break;
      }
      logWarn("Please enter an existing project directory.");
    }
  }

  console.error(`\n${C.bold}${C.cyan}Select Agent${C.reset}`);
  const agents = catalogue.compatibility.agents;
  const order = ["antigravity", "codex", "opencode", "claude-code"];
  order.forEach((id, idx) => {
    const info = agents[id];
    const dir = scope === "global" ? info.global_skills_dir : info.project_skills_dir;
    console.error(
      `  ${C.bold}${idx + 1})${C.reset} ${info.name.padEnd(32)} ${C.dim}(${dir})${C.reset}`
    );
  });
  console.error("");

  let agent = "";
  while (!agent) {
    const aChoice = (await prompter.ask("Choose agent (1-4)", "1")).toLowerCase();
    if (aChoice === "1" || aChoice === "antigravity") agent = "antigravity";
    else if (aChoice === "2" || aChoice === "codex") agent = "codex";
    else if (aChoice === "3" || aChoice === "opencode") agent = "opencode";
    else if (aChoice === "4" || aChoice === "claude" || aChoice === "claude-code") agent = "claude-code";
    else logWarn(`Invalid choice '${aChoice}'. Enter 1-4.`);
  }

  return { scope, projectDir, agent };
}

async function runSkillsWizard(prompter, catalogue, dryRunFlag) {
  const { scope, projectDir, agent } = await promptScopeProjectAgent(prompter, catalogue, dryRunFlag);
  const targetDir = resolveSkillsDir(scope, projectDir, agent, catalogue.compatibility);
  const skills = catalogue.skills.skills;

  console.error(`\n${C.bold}${C.cyan}Select Skills${C.reset}`);
  console.error(`  ${C.bold}1)${C.reset} All verified skills  ${C.dim}(recommended full stack)${C.reset}`);
  console.error(
    `  ${C.bold}2)${C.reset} By category          ${C.dim}(planning, design, engineering, security, documentation, animation)${C.reset}`
  );
  console.error(`  ${C.bold}3)${C.reset} Pick specific skills ${C.dim}(choose one or more by number or ID)${C.reset}\n`);

  let selMode = "";
  let selVal = "";
  while (!selMode) {
    const mChoice = (await prompter.ask("Choose skill selection mode (1-3)", "1")).toLowerCase();
    if (mChoice === "1" || mChoice === "all") {
      selMode = "all";
    } else if (mChoice === "2" || mChoice === "category") {
      const order = ["planning", "design", "engineering", "security", "documentation", "animation"];
      const counts = {};
      const verified = {};
      for (const s of skills) {
        counts[s.category] = (counts[s.category] || 0) + 1;
        if (s.status === "verified") verified[s.category] = (verified[s.category] || 0) + 1;
      }
      const cats = [
        ...order.filter((c) => counts[c]),
        ...Object.keys(counts)
          .filter((c) => !order.includes(c))
          .sort(),
      ];
      console.error(`\n${C.bold}Available Categories:${C.reset}`);
      cats.forEach((cat, idx) => {
        console.error(
          `  ${C.bold}${String(idx + 1).padStart(2)})${C.reset} ${cat.padEnd(14)} ${C.dim}(${verified[cat] || 0}/${counts[cat]} verified)${C.reset}`
        );
      });
      console.error("");
      while (!selVal) {
        const ci = (await prompter.ask("Choose category number or name")).toLowerCase();
        const idx = Number(ci);
        if (Number.isInteger(idx) && idx >= 1 && idx <= cats.length) {
          selVal = cats[idx - 1];
        } else if (cats.includes(ci)) {
          selVal = ci;
        } else {
          logWarn(`Unknown category '${ci}'. Try again.`);
        }
      }
      selMode = "category";
    } else if (mChoice === "3" || mChoice === "skill" || mChoice === "skills") {
      console.error(`\n${C.bold}Available Skills:${C.reset}`);
      skills.forEach((s, idx) => {
        const tag = s.install_method === "local-copy" ? " [custom]" : "";
        console.error(
          `  ${C.bold}${String(idx + 1).padStart(2)})${C.reset} ${s.id.padEnd(30)} ${C.dim}(${s.name} — ${s.category}${tag})${C.reset}`
        );
      });
      console.error("");
      while (!selVal) {
        const rawPicks = await prompter.ask("Enter skill numbers or IDs (comma or space separated)");
        const tokens = rawPicks.split(/[\s,]+/).filter(Boolean);
        const picked = [];
        let valid = tokens.length > 0;
        for (const tok of tokens) {
          const num = Number(tok);
          if (Number.isInteger(num) && num >= 1 && num <= skills.length) {
            const sid = skills[num - 1].id;
            if (!picked.includes(sid)) picked.push(sid);
          } else if (skills.some((s) => s.id === tok)) {
            if (!picked.includes(tok)) picked.push(tok);
          } else {
            logWarn(`Unknown skill selection: ${tok}`);
            valid = false;
            break;
          }
        }
        if (valid) selVal = picked.join(" ");
      }
      selMode = "skills";
    } else {
      logWarn(`Invalid choice '${mChoice}'. Enter 1-3.`);
    }
  }

  console.log(`\n${C.bold}${C.cyan}── Installation Plan ──${C.reset}`);
  console.log(`  Operation  : ${scope === "global" ? "Global Install" : "Project Install"}`);
  if (scope === "project") console.log(`  Project    : ${projectDir}`);
  console.log(`  Agent      : ${agent}`);
  console.log(`  Target Dir : ${targetDir}`);
  console.log(`  Skills     : ${selMode}${selVal ? ` (${selVal})` : ""}\n`);

  let runDry = dryRunFlag;
  if (!runDry) {
    const actionAns = (
      await prompter.ask("Proceed with [I]nstall, [D]ry-run preview, or [C]ancel?", "I")
    ).toLowerCase();
    if (actionAns === "i" || actionAns === "install" || actionAns === "y" || actionAns === "yes") {
      runDry = false;
    } else if (actionAns === "d" || actionAns === "dry" || actionAns === "dry-run") {
      runDry = true;
    } else {
      logInfo("Installation cancelled.");
      return 0;
    }
  }

  console.log(`\n${C.bold}${C.cyan}── Installation ──${C.reset}`);
  const baseArgs = ["--agent", agent, "--scope", scope, "--project-dir", projectDir];
  if (runDry) baseArgs.push("--dry-run");

  let installRc = 0;
  if (selMode === "all") {
    installRc = runInstall(["--all", ...baseArgs]);
  } else if (selMode === "category") {
    installRc = runInstall(["--category", selVal, ...baseArgs]);
  } else {
    for (const sid of selVal.split(" ")) {
      const rc = runInstall(["--skill", sid, ...baseArgs]);
      if (rc !== 0) installRc = rc;
    }
  }

  console.log(`\n${C.bold}${C.cyan}── Verify Compatibility ──${C.reset}`);
  const verifyRc = runVerify(["--agent", agent, "--scope", scope, "--project-dir", projectDir]);

  console.log(`\n${C.bold}${C.green}── Ready to Use ──${C.reset}`);
  if (runDry) {
    logOk("Dry-run preview complete. Re-run ./buildkre without --dry-run to apply.");
    return 0;
  }
  if (installRc === 0 && verifyRc === 0) {
    logOk("Installation and compatibility verification succeeded!");
    logInfo(`Skills location : ${targetDir}`);
    logInfo(`Update anytime  : ./buildkre update --agent ${agent} --scope ${scope}`);
    return 0;
  }
  logWarn(`Completed with warnings/errors (install_rc=${installRc}, verify_rc=${verifyRc}).`);
  return 1;
}

async function runInteractive(dryRunFlag) {
  const prompter = createPrompter();
  const catalogue = getCatalogue();
  try {
    printBanner();
    if (dryRunFlag) {
      logInfo("Running in DRY-RUN mode (no files will be modified).\n");
    }

    console.error(`${C.bold}${C.cyan}Buildkre Developer Environment${C.reset}`);
    console.error(`  ${C.bold}1.${C.reset} Skills                 ${C.dim}(Install Agent Skills — global or project)${C.reset}`);
    console.error(`  ${C.bold}2.${C.reset} MCP Integrations       ${C.dim}(Chrome DevTools, Playwright, Official Blender MCP)${C.reset}`);
    console.error(`  ${C.bold}3.${C.reset} Development Tools      ${C.dim}(Security scanners, linters, Playwright, libs)${C.reset}`);
    console.error(`  ${C.bold}4.${C.reset} Docker Sandboxes       ${C.dim}(Install or verify official sbx CLI)${C.reset}`);
    console.error(`  ${C.bold}5.${C.reset} Applications Catalogue ${C.dim}(Browse curated official desktop & web apps)${C.reset}`);
    console.error(`  ${C.bold}6.${C.reset} Manage Installations   ${C.dim}(Update or uninstall Buildkre-managed skills)${C.reset}`);
    console.error(`  ${C.bold}7.${C.reset} Verify Environment     ${C.dim}(Check dependencies, catalogs & skills)${C.reset}`);
    console.error(`  ${C.bold}8.${C.reset} Documentation          ${C.dim}(View local docs & public website info)${C.reset}`);
    console.error(`  ${C.bold}0.${C.reset} Exit\n`);

    const choice = (await prompter.ask("Select an option (0-8)", "1")).toLowerCase();

    if (choice === "0" || choice === "q" || choice === "exit") {
      logInfo("Goodbye.");
      return 0;
    }

    if (choice === "1" || choice === "skills") {
      return await runSkillsWizard(prompter, catalogue, dryRunFlag);
    }

    if (choice === "2" || choice === "mcp") {
      console.log(`\n${C.bold}${C.cyan}── MCP Integrations ──${C.reset}`);
      for (const s of catalogue.mcp.servers) {
        console.log(`\n  ${C.bold}${s.name}${C.reset} (${s.id})`);
        console.log(`  Repo   : ${s.repository}`);
        console.log(`  Config : ${JSON.stringify(s.mcp_config)}`);
        if (s.setup_steps) {
          s.setup_steps.forEach((step, i) => console.log(`    ${i + 1}. ${step}`));
        }
      }
      console.log(`\n  Antigravity config paths: .agents/mcp_config.json (project) | ~/.gemini/config/mcp_config.json (global)`);
      return 0;
    }

    if (choice === "3" || choice === "tools") {
      console.log(`\n${C.bold}${C.cyan}── Development & Security Tools ──${C.reset}`);
      for (const t of catalogue.tools.tools) {
        const cmd = t.install_macos || t.install_windows || t.install_linux || "See catalog/tools.json";
        console.log(`  - ${t.name.padEnd(28)} [${t.category}] -> ${cmd}`);
      }
      console.log(`\n  macOS security stack helper: ./tools/security/install-security-tools.sh`);
      return 0;
    }

    if (choice === "4" || choice === "docker-sandbox" || choice === "sbx") {
      console.log("");
      return await runDockerSandboxInstall({
        dryRun: dryRunFlag,
        confirmFn: async (q) => {
          const ans = (await prompter.ask(q, "N")).toLowerCase();
          return ans === "y" || ans === "yes";
        },
      });
    }

    if (choice === "5" || choice === "apps" || choice === "applications") {
      console.log(`\n${C.bold}${C.cyan}── Applications Directory (Reference Only) ──${C.reset}`);
      for (const cat of catalogue.applications.categories) {
        console.log(`\n  ${C.bold}${cat}${C.reset}`);
        const apps = catalogue.applications.applications.filter((a) => a.category === cat);
        for (const a of apps) {
          console.log(`    • ${a.name.padEnd(22)} [${a.platforms.join(", ")}] -> ${a.url}`);
        }
      }
      console.log(`\n  Tip: Open the Buildkre website (/applications) for interactive search & platform filtering.`);
      return 0;
    }

    if (choice === "6" || choice === "manage") {
      const action = (await prompter.ask("Choose [U]pdate or [R]emove (uninstall) managed skills", "U")).toLowerCase();
      const { scope, projectDir, agent } = await promptScopeProjectAgent(prompter, catalogue, dryRunFlag);
      if (action === "r" || action === "remove" || action === "uninstall") {
        const targetDir = resolveSkillsDir(scope, projectDir, agent, catalogue.compatibility);
        const confirm = (
          await prompter.ask(`Remove all Buildkre-managed skills in '${targetDir}'? (y/N)`, "N")
        ).toLowerCase();
        if (confirm === "y" || confirm === "yes") {
          const rmArgs = ["--all", "--agent", agent, "--scope", scope, "--project-dir", projectDir];
          if (dryRunFlag) rmArgs.push("--dry-run");
          return runUninstall(rmArgs);
        }
        logInfo("Uninstall cancelled.");
        return 0;
      }
      const uArgs = ["--agent", agent, "--scope", scope, "--project-dir", projectDir];
      if (dryRunFlag) uArgs.push("--dry-run");
      const rc = runUpdate(uArgs);
      if (rc !== 0) return rc;
      return runVerify(["--agent", agent, "--scope", scope, "--project-dir", projectDir]);
    }

    if (choice === "7" || choice === "verify") {
      const { scope, projectDir, agent } = await promptScopeProjectAgent(prompter, catalogue, dryRunFlag);
      return runVerify(["--agent", agent, "--scope", scope, "--project-dir", projectDir]);
    }

    if (choice === "8" || choice === "docs") {
      console.log(`\n${C.bold}${C.cyan}── Buildkre Documentation ──${C.reset}`);
      console.log("  • README.md                -> Project overview & quick start");
      console.log("  • docs/architecture.md     -> Ecosystem architecture & shared catalogue");
      console.log("  • docs/installation.md     -> Global & project installation guide");
      console.log("  • docs/docker-sandboxes.md -> Docker Sandboxes (sbx) setup & OS requirements");
      console.log("  • docs/website.md          -> Running, building & deploying apps/web on Vercel");
      console.log("  • docs/compatibility.md    -> Supported agents (Antigravity, Codex, OpenCode, Claude Code)");
      console.log("  • docs/security.md         -> Security scanners & sandboxing policies");
      return 0;
    }

    logWarn(`Invalid choice '${choice}'.`);
    return 1;
  } finally {
    prompter.close();
  }
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.length > 0) {
    const cmd = argv[0];
    if (cmd === "--help" || cmd === "-h" || cmd === "help") {
      usage();
      process.exit(0);
    }
    if (cmd === "--dry-run") {
      if (argv.length > 1) {
        logError(`Unexpected argument after --dry-run: ${argv[1]}`);
        usage();
        process.exit(1);
      }
      process.exit(await runInteractive(true));
    }
    if (cmd === "install") process.exit(runInstall(argv.slice(1)));
    if (cmd === "verify") process.exit(runVerify(argv.slice(1)));
    if (cmd === "update") process.exit(runUpdate(argv.slice(1)));
    if (cmd === "uninstall") process.exit(runUninstall(argv.slice(1)));
    if (cmd === "docker-sandbox") process.exit(await runDockerSandboxSubcommand(argv.slice(1)));
    if (cmd === "self-update") process.exit(runSelfUpdate());
    if (cmd === "self-uninstall") process.exit(runSelfUninstall());

    logError(`Unknown option or subcommand: ${cmd}`);
    usage();
    process.exit(1);
  }

  process.exit(await runInteractive(false));
}

main();
