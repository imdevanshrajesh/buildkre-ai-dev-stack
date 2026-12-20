#!/usr/bin/env bash
# Buildkre AI Developer Stack — Environment, Catalog & Installation Verification

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/lib/common.sh
source "${SCRIPT_DIR}/lib/common.sh"

AGENT="antigravity"
SCOPE="project"
PROJECT_DIR="$(pwd)"

while [ $# -gt 0 ]; do
  case "$1" in
    --agent)       AGENT="${2:-}"; shift 2 ;;
    --scope)       SCOPE="${2:-}"; shift 2 ;;
    --project-dir) PROJECT_DIR="${2:-}"; shift 2 ;;
    --help|-h)
      echo "Usage: ./scripts/verify.sh [--agent antigravity|codex|opencode|claude-code] [--scope project|global] [--project-dir <path>]"
      exit 0
      ;;
    *)
      log_error "Unknown option: $1"
      exit 1
      ;;
  esac
done

require_python3

ERRORS=0
WARNINGS=0

echo "=== 1. Environment & Dependency Check ==="
log_info "OS: $(uname -s) ($(uname -m))"
log_info "Bash: ${BASH_VERSION}"

check_cmd() {
  local bin="$1"
  local level="$2"
  local purpose="$3"
  if command -v "${bin}" >/dev/null 2>&1; then
    log_ok "${bin} found ($(command -v "${bin}"))"
  else
    if [ "${level}" = "required" ]; then
      log_error "Missing required dependency '${bin}' (${purpose})"
      ERRORS=$((ERRORS + 1))
    else
      log_warn "Missing optional dependency '${bin}' (${purpose})"
      WARNINGS=$((WARNINGS + 1))
    fi
  fi
}

check_cmd python3 required "Catalog parsing & UI UX Pro Max / Manim"
check_cmd git     required "Repository operations & code-review/security-audit skills"
check_cmd node    optional "Vercel Skills CLI (>=22.20), Playwright & MCP (>=20)"
check_cmd npx     optional "Installing upstream skills and running MCP servers"
check_cmd jq      optional "CLI JSON inspection (python3 fallback active)"
check_cmd brew    optional "macOS security tools and Manim system libraries"

if command -v node >/dev/null 2>&1; then
  node_ver="$(node -v | sed 's/^v//')"
  node_major="$(printf '%s' "${node_ver}" | cut -d. -f1)"
  if [ "${node_major}" -lt 22 ]; then
    log_warn "Node.js v${node_ver} detected; Vercel Skills CLI (vercel-labs/skills v1.11.0) requires Node.js >= 22.20."
    WARNINGS=$((WARNINGS + 1))
  else
    log_ok "Node.js v${node_ver} meets Vercel Skills CLI requirement"
  fi
fi

echo ""
echo "=== 2. Security Tools Check (Optional Local CLI) ==="
for tool in semgrep osv-scanner betterleaks gitleaks trivy codeql; do
  if command -v "${tool}" >/dev/null 2>&1; then
    log_ok "Security tool '${tool}' installed"
  else
    log_info "Security tool '${tool}' not installed locally (install via ./tools/security/install-security-tools.sh)"
  fi
done

echo ""
echo "=== 3. Repository Catalog & Custom Skill Validation ==="
if python3 - "${BUILDKRE_REPO_ROOT}" <<'PY'
import json, pathlib, sys

root = pathlib.Path(sys.argv[1])
for rel in ["catalog/skills.json", "catalog/tools.json", "catalog/mcp-servers.json", "catalog/compatibility.json"]:
    p = root / rel
    if not p.exists():
        print(f"[ERROR] Missing catalog file: {rel}", file=sys.stderr)
        sys.exit(1)
    json.loads(p.read_text(encoding="utf-8"))
    print(f"[OK]    Valid JSON: {rel}")

skills = json.loads((root / "catalog/skills.json").read_text(encoding="utf-8"))["skills"]
for s in skills:
    if s.get("install_method") == "local-copy":
        sm = root / s["local_source_path"] / "SKILL.md"
        if not sm.exists():
            print(f"[ERROR] Custom skill '{s['id']}' missing {sm}", file=sys.stderr)
            sys.exit(1)
        text = sm.read_text(encoding="utf-8")
        if not text.startswith("---\n") or f"name: {s['id']}" not in text or "description:" not in text:
            print(f"[ERROR] Custom skill '{s['id']}' has invalid YAML frontmatter in {sm}", file=sys.stderr)
            sys.exit(1)
        print(f"[OK]    Valid custom SKILL.md: {s['id']}")
PY
then
  :
else
  ERRORS=$((ERRORS + 1))
fi

echo ""
echo "=== 4. Installed Skills Audit (${AGENT}, ${SCOPE} scope) ==="
SKILLS_DIR="$(resolve_skills_dir "${SCOPE}" "${PROJECT_DIR}" "${AGENT}")"
LEGACY_DIR="$(resolve_legacy_skills_dir "${SCOPE}" "${PROJECT_DIR}" "${AGENT}")"
log_info "Checking directory: ${SKILLS_DIR}"

if [ ! -d "${SKILLS_DIR}" ]; then
  log_info "Skills directory does not exist yet (no skills installed in ${SCOPE} scope)."
else
  MANAGED="$(list_managed_skills "${SKILLS_DIR}")"
  if [ -z "${MANAGED}" ]; then
    log_info "No Buildkre-managed skills recorded in ${SKILLS_DIR}."
  else
    for sid in ${MANAGED}; do
      skill_dir="${SKILLS_DIR}/${sid}"
      legacy_skill_dir=""
      if [ -n "${LEGACY_DIR}" ]; then
        legacy_skill_dir="${LEGACY_DIR}/${sid}"
      fi
      if [ -L "${skill_dir}" ]; then
        log_warn "Skill '${sid}' is a symlink; Antigravity IDE may fail to discover symlinked skills (reinstall with --copy)."
        WARNINGS=$((WARNINGS + 1))
      fi
      if [ -f "${skill_dir}/SKILL.md" ]; then
        log_ok "Managed skill verified: ${sid} (${skill_dir}/SKILL.md)"
      elif [ -n "${legacy_skill_dir}" ] && [ -f "${legacy_skill_dir}/SKILL.md" ]; then
        log_ok "Managed skill verified: ${sid} (${legacy_skill_dir}/SKILL.md)"
      elif [ -f "${skill_dir}/${sid}/SKILL.md" ]; then
        log_error "Skill '${sid}' is double-nested (${skill_dir}/${sid}/SKILL.md) and will NOT load in Antigravity!"
        ERRORS=$((ERRORS + 1))
      else
        log_error "Managed skill '${sid}' is missing SKILL.md in ${skill_dir}"
        ERRORS=$((ERRORS + 1))
      fi
    done
  fi
fi

echo ""
log_info "Verification complete: errors=${ERRORS}, warnings=${WARNINGS}"
if [ "${ERRORS}" -gt 0 ]; then
  exit 1
fi
