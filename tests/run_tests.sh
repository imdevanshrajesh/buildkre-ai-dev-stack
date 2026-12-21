#!/usr/bin/env bash
# Phase 8 Automated Test Suite for buildkre-ai-dev-stack
# Runs strictly inside an isolated temporary directory — NEVER modifies ~/.gemini/config/skills.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/buildkre-test.XXXXXX")"
trap 'rm -rf "${TMP_DIR}"' EXIT

PASS=0
FAIL=0

assert_ok() {
  local name="$1"
  shift
  if "$@" >/dev/null 2>&1; then
    printf '[PASS] %s\n' "${name}"
    PASS=$((PASS + 1))
  else
    printf '[FAIL] %s\n' "${name}" >&2
    FAIL=$((FAIL + 1))
  fi
}

assert_fail() {
  local name="$1"
  shift
  if "$@" >/dev/null 2>&1; then
    printf '[FAIL] %s (expected non-zero exit)\n' "${name}" >&2
    FAIL=$((FAIL + 1))
  else
    printf '[PASS] %s\n' "${name}"
    PASS=$((PASS + 1))
  fi
}

echo "=== Running Buildkre AI Developer Stack Test Suite ==="
echo "Isolated temp dir: ${TMP_DIR}"

# 1. Syntax checks on all scripts, ./buildkre, and scripts/buildkre.mjs
for s in "${REPO_ROOT}"/install.sh "${REPO_ROOT}"/buildkre "${REPO_ROOT}"/scripts/*.sh "${REPO_ROOT}"/scripts/lib/*.sh "${REPO_ROOT}"/tools/security/*.sh "${REPO_ROOT}"/tests/*.sh; do
  assert_ok "Bash syntax check: $(basename "${s}")" bash -n "${s}"
done
if command -v node >/dev/null 2>&1; then
  assert_ok "Node.js syntax check: buildkre.mjs" node --check "${REPO_ROOT}/scripts/buildkre.mjs"
  for m in "${REPO_ROOT}"/packages/*/*.mjs; do
    assert_ok "Node.js syntax check: $(basename "${m}")" node --check "${m}"
  done
fi

# 2. Verify script passes on repo catalogs and custom SKILL.md files
assert_ok "verify.sh validates catalogs and custom skills" \
  "${REPO_ROOT}/scripts/verify.sh" --scope project --project-dir "${TMP_DIR}/proj1"

# 3. Dry-run --all leaves target directory untouched
assert_ok "install.sh --all --dry-run succeeds" \
  "${REPO_ROOT}/scripts/install.sh" --all --dry-run --project-dir "${TMP_DIR}/proj_dry"
assert_ok "dry-run did not create .agents/skills" test ! -d "${TMP_DIR}/proj_dry/.agents/skills"

# 4. Individual custom skill install (project scope)
mkdir -p "${TMP_DIR}/proj_custom"
assert_ok "install.sh installs custom skill buildkre-project-documentation" \
  "${REPO_ROOT}/scripts/install.sh" --skill buildkre-project-documentation --project-dir "${TMP_DIR}/proj_custom"
assert_ok "SKILL.md exists at .agents/skills/buildkre-project-documentation/SKILL.md" \
  test -f "${TMP_DIR}/proj_custom/.agents/skills/buildkre-project-documentation/SKILL.md"
assert_ok "manifest records buildkre-project-documentation" \
  grep -q '"buildkre-project-documentation"' "${TMP_DIR}/proj_custom/.agents/skills/.buildkre-manifest.json"

# 5. Category install (documentation) & dry-run for design/security
mkdir -p "${TMP_DIR}/proj_cat"
assert_ok "install.sh --category documentation installs custom skill" \
  "${REPO_ROOT}/scripts/install.sh" --category documentation --project-dir "${TMP_DIR}/proj_cat"
assert_ok "install.sh --category design --dry-run succeeds" \
  "${REPO_ROOT}/scripts/install.sh" --category design --dry-run --project-dir "${TMP_DIR}/proj_cat"
assert_ok "install.sh --category security --dry-run succeeds" \
  "${REPO_ROOT}/scripts/install.sh" --category security --dry-run --project-dir "${TMP_DIR}/proj_cat"

# 6. Isolated global scope test via ANTIGRAVITY_GLOBAL_SKILLS_DIR (never touches real ~/.gemini)
export ANTIGRAVITY_GLOBAL_SKILLS_DIR="${TMP_DIR}/fake_global_skills"
assert_ok "install.sh --skill manim-development --scope global (isolated)" \
  "${REPO_ROOT}/scripts/install.sh" --skill manim-development --scope global
assert_ok "global SKILL.md exists in isolated fake global dir" \
  test -f "${ANTIGRAVITY_GLOBAL_SKILLS_DIR}/manim-development/SKILL.md"
assert_ok "verify.sh passes on isolated global scope" \
  "${REPO_ROOT}/scripts/verify.sh" --scope global

# 7. Existing unmanaged skill preservation (MUST NOT overwrite or uninstall)
mkdir -p "${TMP_DIR}/proj_preserve/.agents/skills/buildkre-project-documentation"
echo "USER CUSTOM CONTENT" > "${TMP_DIR}/proj_preserve/.agents/skills/buildkre-project-documentation/SKILL.md"
assert_ok "install.sh skips unmanaged existing skill even with --force" \
  "${REPO_ROOT}/scripts/install.sh" --skill buildkre-project-documentation --force --project-dir "${TMP_DIR}/proj_preserve"
assert_ok "unmanaged existing SKILL.md content preserved intact" \
  grep -q "USER CUSTOM CONTENT" "${TMP_DIR}/proj_preserve/.agents/skills/buildkre-project-documentation/SKILL.md"
assert_fail "uninstall.sh refuses to remove unmanaged skill" \
  "${REPO_ROOT}/scripts/uninstall.sh" --skill buildkre-project-documentation --project-dir "${TMP_DIR}/proj_preserve"
assert_ok "unmanaged skill still exists after rejected uninstall" \
  test -f "${TMP_DIR}/proj_preserve/.agents/skills/buildkre-project-documentation/SKILL.md"

# 8. Reject installing tools / MCP servers as Agent Skills
assert_fail "install.sh rejects Security Tool (semgrep) as Agent Skill" \
  "${REPO_ROOT}/scripts/install.sh" --skill semgrep --project-dir "${TMP_DIR}/proj_custom"
assert_fail "install.sh rejects Development Tool (playwright) as Agent Skill" \
  "${REPO_ROOT}/scripts/install.sh" --skill playwright --project-dir "${TMP_DIR}/proj_custom"
assert_fail "install.sh rejects MCP Server (chrome-devtools-mcp) as Agent Skill" \
  "${REPO_ROOT}/scripts/install.sh" --skill chrome-devtools-mcp --project-dir "${TMP_DIR}/proj_custom"

# 9. Safely skip unverified skill without failing (via isolated temp catalog)
cat > "${TMP_DIR}/unverified-skills.json" <<'JSON'
{
  "schema_version": "1.0.0",
  "skills": [
    {
      "id": "unverified-demo",
      "name": "Unverified Demo",
      "category": "planning",
      "status": "unverified",
      "repository": "https://github.com/example/unverified",
      "install_method": "unverified",
      "purpose": "Synthetic fixture for testing unverified skill skipping.",
      "license": "MIT",
      "dependencies": []
    }
  ]
}
JSON
assert_ok "install.sh safely skips unverified skill 'unverified-demo'" \
  env BUILDKRE_CATALOG_SKILLS="${TMP_DIR}/unverified-skills.json" \
  "${REPO_ROOT}/scripts/install.sh" --skill unverified-demo --project-dir "${TMP_DIR}/proj_custom"
assert_ok "unverified skill 'unverified-demo' was NOT installed" \
  test ! -d "${TMP_DIR}/proj_custom/.agents/skills/unverified-demo"
assert_ok "./buildkre install safely skips unverified skill 'unverified-demo'" \
  env BUILDKRE_CATALOG_SKILLS="${TMP_DIR}/unverified-skills.json" \
  "${REPO_ROOT}/buildkre" install --skill unverified-demo --project-dir "${TMP_DIR}/proj_custom"

# 10. Update managed skill
assert_ok "update.sh updates managed skill cleanly" \
  "${REPO_ROOT}/scripts/update.sh" --project-dir "${TMP_DIR}/proj_custom"

# 11. Uninstall managed skill while preserving unrelated skill in same directory
mkdir -p "${TMP_DIR}/proj_custom/.agents/skills/unrelated-user-skill"
echo "KEEP ME" > "${TMP_DIR}/proj_custom/.agents/skills/unrelated-user-skill/SKILL.md"
assert_ok "uninstall.sh removes Buildkre-managed skill" \
  "${REPO_ROOT}/scripts/uninstall.sh" --skill buildkre-project-documentation --project-dir "${TMP_DIR}/proj_custom"
assert_ok "managed skill directory removed" \
  test ! -d "${TMP_DIR}/proj_custom/.agents/skills/buildkre-project-documentation"
assert_ok "unrelated user skill preserved intact after uninstall" \
  grep -q "KEEP ME" "${TMP_DIR}/proj_custom/.agents/skills/unrelated-user-skill/SKILL.md"

# 12. Security tools installer dry-run
assert_ok "tools/security/install-security-tools.sh --dry-run succeeds" \
  "${REPO_ROOT}/tools/security/install-security-tools.sh" --dry-run

# 13. README relative links check
assert_ok "All relative markdown links in README.md resolve to existing files" \
  python3 - "${REPO_ROOT}" <<'PY'
import pathlib, re, sys
root = pathlib.Path(sys.argv[1])
text = (root / "README.md").read_text(encoding="utf-8")
for match in re.finditer(r'\[[^\]]+\]\(([^)]+)\)', text):
    target = match.group(1)
    if target.startswith(("http://", "https://", "#")):
        continue
    if not (root / target).exists():
        print(f"Broken link in README.md: {target}", file=sys.stderr)
        sys.exit(1)
PY

# 14. Interactive ./buildkre CLI & multi-agent support checks
assert_ok "./buildkre --help succeeds" "${REPO_ROOT}/buildkre" --help
assert_ok "./buildkre verify subcommand succeeds" \
  "${REPO_ROOT}/buildkre" verify --scope project --project-dir "${TMP_DIR}/proj1"

mkdir -p "${TMP_DIR}/proj_claude"
assert_ok "install.sh --agent claude-code installs custom skill into .claude/skills" \
  "${REPO_ROOT}/scripts/install.sh" --skill buildkre-project-documentation --agent claude-code --project-dir "${TMP_DIR}/proj_claude"
assert_ok "Claude Code SKILL.md exists at .claude/skills/buildkre-project-documentation/SKILL.md" \
  test -f "${TMP_DIR}/proj_claude/.claude/skills/buildkre-project-documentation/SKILL.md"
assert_ok "verify.sh --agent claude-code passes" \
  "${REPO_ROOT}/scripts/verify.sh" --agent claude-code --project-dir "${TMP_DIR}/proj_claude"

mkdir -p "${TMP_DIR}/proj_wizard"
assert_ok "./buildkre interactive Skills -> Project Install installs custom skill and verifies" \
  bash -c 'printf "1\n2\n%s\n1\n3\nbuildkre-project-documentation\nI\n" "$1" | "$2/buildkre"' _ "${TMP_DIR}/proj_wizard" "${REPO_ROOT}"
assert_ok "./buildkre interactive install created SKILL.md" \
  test -f "${TMP_DIR}/proj_wizard/.agents/skills/buildkre-project-documentation/SKILL.md"
assert_ok "./buildkre --dry-run interactive Skills -> Global Install succeeds" \
  bash -c 'printf "1\n1\n1\n1\n" | "$1/buildkre" --dry-run' _ "${REPO_ROOT}"
assert_ok "BUILDKRE_FORCE_BASH=1 ./buildkre --dry-run interactive Global Install succeeds" \
  bash -c 'printf "1\n1\n1\n" | BUILDKRE_FORCE_BASH=1 "$1/buildkre" --dry-run' _ "${REPO_ROOT}"

# 15. OpenCode & Codex agent compatibility + Docker Sandboxes + Catalogue validation
mkdir -p "${TMP_DIR}/proj_opencode"
assert_ok "install.sh --agent opencode installs custom skill into .opencode/skills" \
  "${REPO_ROOT}/buildkre" install --skill buildkre-project-documentation --agent opencode --project-dir "${TMP_DIR}/proj_opencode"
assert_ok "OpenCode SKILL.md exists at .opencode/skills/buildkre-project-documentation/SKILL.md" \
  test -f "${TMP_DIR}/proj_opencode/.opencode/skills/buildkre-project-documentation/SKILL.md"
assert_ok "verify.sh --agent opencode passes" \
  "${REPO_ROOT}/buildkre" verify --agent opencode --project-dir "${TMP_DIR}/proj_opencode"

mkdir -p "${TMP_DIR}/proj_codex"
assert_ok "install.sh --agent codex installs custom skill into .agents/skills" \
  "${REPO_ROOT}/buildkre" install --skill buildkre-project-documentation --agent codex --project-dir "${TMP_DIR}/proj_codex"
assert_ok "verify.sh --agent codex passes" \
  "${REPO_ROOT}/buildkre" verify --agent codex --project-dir "${TMP_DIR}/proj_codex"

assert_ok "docker-sandbox status succeeds" \
  "${REPO_ROOT}/buildkre" docker-sandbox status
assert_ok "docker-sandbox install --dry-run succeeds" \
  "${REPO_ROOT}/buildkre" docker-sandbox install --dry-run

cat > "${TMP_DIR}/fake-sbx" <<'SH'
#!/usr/bin/env bash
echo "sbx version 0.1.0-test"
SH
chmod +x "${TMP_DIR}/fake-sbx"
assert_ok "docker-sandbox verify passes when sbx binary is present" \
  env BUILDKRE_SBX_BIN="${TMP_DIR}/fake-sbx" "${REPO_ROOT}/buildkre" docker-sandbox verify

assert_ok "Shared catalogue validator passes on all 5 catalogs" \
  node -e "import('${REPO_ROOT}/packages/catalogue/index.mjs').then(m => { const c = m.loadCatalogue(); if (c.applications.applications.length !== 27) process.exit(1); })"

cat > "${TMP_DIR}/bad-apps.json" <<'JSON'
{ "categories": ["Coding & AI"], "applications": [{ "id": "bad", "name": "Bad App", "category": "Unknown", "description": "x", "url": "not-a-url", "domain": "x", "platforms": ["macOS"], "platform_verified": false }] }
JSON
assert_fail "Shared catalogue validator rejects malformed applications catalog" \
  node -e "import('node:fs').then(async fs => { const { validateApplicationsCatalog } = await import('${REPO_ROOT}/packages/catalogue/validate.mjs'); validateApplicationsCatalog(JSON.parse(fs.readFileSync('${TMP_DIR}/bad-apps.json','utf8'))); })"

# 16. Standalone install.sh zero-clone runtime check (excludes apps/web)
assert_ok "root install.sh --dry-run succeeds" \
  "${REPO_ROOT}/install.sh" --dry-run --dir "${TMP_DIR}/bk_home" --bin-dir "${TMP_DIR}/bk_bin"
assert_ok "root install.sh installs standalone CLI runtime into isolated home" \
  "${REPO_ROOT}/install.sh" --local-source "${REPO_ROOT}" --dir "${TMP_DIR}/bk_home" --bin-dir "${TMP_DIR}/bk_bin"
assert_ok "standalone install excludes apps/web" \
  test ! -d "${TMP_DIR}/bk_home/apps"
assert_ok "standalone install includes catalog and packages" \
  test -f "${TMP_DIR}/bk_home/catalog/skills.json" -a -f "${TMP_DIR}/bk_home/packages/catalogue/index.mjs"
mkdir -p "${TMP_DIR}/external_user_project"
assert_ok "standalone buildkre shim installs custom skill into separate user project" \
  bash -c 'cd "$1" && "$2/buildkre" install --skill buildkre-project-documentation --agent antigravity --scope project' _ "${TMP_DIR}/external_user_project" "${TMP_DIR}/bk_bin"
assert_ok "external user project received SKILL.md" \
  test -f "${TMP_DIR}/external_user_project/.agents/skills/buildkre-project-documentation/SKILL.md"

# 17. Blender 3D skills & Official Blender MCP catalog + git-clone installer lifecycle
assert_ok "catalog includes procedural-blender-animation, three-d-* skills, gpt-3d-skill, and Official Blender MCP" \
  node -e "import('${REPO_ROOT}/packages/catalogue/index.mjs').then(m => {
    const c = m.loadCatalogue();
    const ids = new Set(c.skills.skills.map(s => s.id));
    for (const req of ['procedural-blender-animation', 'three-d-modeling', 'three-d-rigging', 'three-d-body-animation', 'three-d-hands-contacts', 'three-d-staging', 'three-d-mise-en-scene', 'three-d-lookdev', 'three-d-quality-review', 'three-d-finishing', 'gpt-3d-skill']) {
      if (!ids.has(req)) process.exit(1);
    }
    const bmcp = c.mcp.servers.find(s => s.id === 'blender-mcp');
    if (!bmcp || bmcp.repository !== 'https://projects.blender.org/lab/blender_mcp') process.exit(1);
  })"
assert_ok "install.sh --category animation --dry-run succeeds" \
  "${REPO_ROOT}/scripts/install.sh" --category animation --dry-run --project-dir "${TMP_DIR}/proj_anim_dry"
assert_ok "./buildkre install --skill gpt-3d-skill --dry-run succeeds" \
  "${REPO_ROOT}/buildkre" install --skill gpt-3d-skill --dry-run --project-dir "${TMP_DIR}/proj_anim_dry"

# Isolated offline git-clone fixture test (verifies .git strip, SKILL.md router generation, verify, update, uninstall)
mkdir -p "${TMP_DIR}/git_skill_fixture/skills" "${TMP_DIR}/git_skill_fixture/templates"
echo "# Sub Skill" > "${TMP_DIR}/git_skill_fixture/skills/modeling.md"
echo "# Template" > "${TMP_DIR}/git_skill_fixture/templates/viewer.md"
cat > "${TMP_DIR}/git_skill_fixture/skills/router_entry.md" <<'MD'
# Router Entry
Use [modeling](modeling.md) and [viewer](../templates/viewer.md).
MD
git -C "${TMP_DIR}/git_skill_fixture" init -q
git -C "${TMP_DIR}/git_skill_fixture" config user.email "test@example.com"
git -C "${TMP_DIR}/git_skill_fixture" config user.name "Test"
git -C "${TMP_DIR}/git_skill_fixture" add .
git -C "${TMP_DIR}/git_skill_fixture" commit -q -m "fixture"
cat > "${TMP_DIR}/git-clone-skills.json" <<JSON
{
  "schema_version": "1.0.0",
  "skills": [
    {
      "id": "demo-git-skill",
      "name": "Demo Git Skill",
      "category": "animation",
      "status": "verified",
      "repository": "file://${TMP_DIR}/git_skill_fixture",
      "upstream_skill_slug": "router_entry",
      "skill_md_path": "skills/router_entry.md",
      "install_method": "git-clone",
      "install_command_project": "git clone --depth 1 file://${TMP_DIR}/git_skill_fixture .agents/skills/demo-git-skill",
      "install_command_global": "git clone --depth 1 file://${TMP_DIR}/git_skill_fixture ~/.gemini/config/skills/demo-git-skill",
      "purpose": "Synthetic fixture for testing git-clone skill wrapping.",
      "license": "MIT",
      "dependencies": ["git"]
    }
  ]
}
JSON
mkdir -p "${TMP_DIR}/proj_git_skill"
assert_ok "./buildkre install installs git-clone skill cleanly" \
  env BUILDKRE_CATALOG_SKILLS="${TMP_DIR}/git-clone-skills.json" \
  "${REPO_ROOT}/buildkre" install --skill demo-git-skill --project-dir "${TMP_DIR}/proj_git_skill"
assert_ok "git-clone skill stripped .git directory" \
  test ! -d "${TMP_DIR}/proj_git_skill/.agents/skills/demo-git-skill/.git"
assert_ok "git-clone skill generated root SKILL.md with frontmatter and rewritten links" \
  bash -c 'grep -q "^name: demo-git-skill" "$1" && grep -q "skills/modeling.md" "$1" && grep -q "templates/viewer.md" "$1"' _ "${TMP_DIR}/proj_git_skill/.agents/skills/demo-git-skill/SKILL.md"
assert_ok "./buildkre verify passes on installed git-clone skill" \
  "${REPO_ROOT}/buildkre" verify --project-dir "${TMP_DIR}/proj_git_skill"
assert_ok "install.sh installs git-clone skill cleanly (--force)" \
  env BUILDKRE_CATALOG_SKILLS="${TMP_DIR}/git-clone-skills.json" \
  "${REPO_ROOT}/scripts/install.sh" --skill demo-git-skill --force --project-dir "${TMP_DIR}/proj_git_skill"
assert_ok "./buildkre uninstall removes git-clone skill cleanly" \
  "${REPO_ROOT}/buildkre" uninstall --skill demo-git-skill --project-dir "${TMP_DIR}/proj_git_skill"

echo ""
echo "=== Test Summary: PASS=${PASS}, FAIL=${FAIL} ==="
if [ "${FAIL}" -gt 0 ]; then
  exit 1
fi
