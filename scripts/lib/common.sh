#!/usr/bin/env bash
# Shared helper library for buildkre-ai-dev-stack scripts (macOS Bash 3.2+ compatible)

set -euo pipefail

# Ensure Homebrew paths are discoverable in non-login macOS shells
if [ "$(uname -s 2>/dev/null || true)" = "Darwin" ]; then
  for _bk_bin in /opt/homebrew/bin /usr/local/bin; do
    if [ -d "${_bk_bin}" ] && [[ ":${PATH}:" != *":${_bk_bin}:"* ]]; then
      PATH="${_bk_bin}:${PATH}"
    fi
  done
  export PATH
fi

# Resolve repository root reliably without GNU readlink -f
BUILDKRE_LIB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BUILDKRE_REPO_ROOT="$(cd "${BUILDKRE_LIB_DIR}/../.." && pwd)"
BUILDKRE_CATALOG_SKILLS="${BUILDKRE_CATALOG_SKILLS:-${BUILDKRE_REPO_ROOT}/catalog/skills.json}"
BUILDKRE_CATALOG_TOOLS="${BUILDKRE_REPO_ROOT}/catalog/tools.json"
BUILDKRE_CATALOG_MCP="${BUILDKRE_REPO_ROOT}/catalog/mcp-servers.json"

# Logging helpers
log_info()  { printf '[INFO]  %s\n' "$*"; }
log_ok()    { printf '[OK]    %s\n' "$*"; }
log_warn()  { printf '[WARN]  %s\n' "$*" >&2; }
log_error() { printf '[ERROR] %s\n' "$*" >&2; }
log_dry()   { printf '[DRY]   %s\n' "$*"; }

require_python3() {
  if ! command -v python3 >/dev/null 2>&1; then
    log_error "python3 is required to parse Buildkre JSON catalogs. Install Python 3 (e.g., brew install python) and retry."
    exit 1
  fi
}

# Resolve target agent skills directory
# Usage: resolve_skills_dir <scope: project|global> <project_dir> [agent: antigravity|claude-code|codex]
resolve_skills_dir() {
  local scope="$1"
  local project_dir="$2"
  local agent="${3:-antigravity}"

  case "${agent}" in
    antigravity)
      if [ "${scope}" = "global" ]; then
        # Allow override via ANTIGRAVITY_GLOBAL_SKILLS_DIR for isolated testing
        printf '%s\n' "${ANTIGRAVITY_GLOBAL_SKILLS_DIR:-${HOME}/.gemini/config/skills}"
      elif [ "${scope}" = "project" ]; then
        printf '%s\n' "${project_dir%/}/.agents/skills"
      else
        log_error "Invalid scope '${scope}'. Expected 'project' or 'global'."
        exit 1
      fi
      ;;
    claude-code)
      if [ "${scope}" = "global" ]; then
        printf '%s\n' "${CLAUDE_GLOBAL_SKILLS_DIR:-${HOME}/.claude/skills}"
      elif [ "${scope}" = "project" ]; then
        printf '%s\n' "${project_dir%/}/.claude/skills"
      else
        log_error "Invalid scope '${scope}'. Expected 'project' or 'global'."
        exit 1
      fi
      ;;
    codex)
      if [ "${scope}" = "global" ]; then
        printf '%s\n' "${CODEX_GLOBAL_SKILLS_DIR:-${HOME}/.agents/skills}"
      elif [ "${scope}" = "project" ]; then
        printf '%s\n' "${project_dir%/}/.agents/skills"
      else
        log_error "Invalid scope '${scope}'. Expected 'project' or 'global'."
        exit 1
      fi
      ;;
    opencode)
      if [ "${scope}" = "global" ]; then
        printf '%s\n' "${OPENCODE_GLOBAL_SKILLS_DIR:-${HOME}/.config/opencode/skills}"
      elif [ "${scope}" = "project" ]; then
        printf '%s\n' "${project_dir%/}/.opencode/skills"
      else
        log_error "Invalid scope '${scope}'. Expected 'project' or 'global'."
        exit 1
      fi
      ;;
    *)
      log_error "Invalid agent '${agent}'. Expected 'antigravity', 'codex', 'opencode', or 'claude-code'."
      exit 1
      ;;
  esac
}

# Resolve legacy Antigravity skills directory (used by tools like impeccable --providers=antigravity)
resolve_legacy_skills_dir() {
  local scope="$1"
  local project_dir="$2"
  local agent="${3:-antigravity}"

  if [ "${agent}" = "antigravity" ]; then
    if [ "${scope}" = "global" ]; then
      printf '%s\n' "${ANTIGRAVITY_LEGACY_GLOBAL_SKILLS_DIR:-${HOME}/.gemini/antigravity/skills}"
    else
      printf '%s\n' "${project_dir%/}/.agent/skills"
    fi
  else
    printf '\n'
  fi
}

# Check if a skill ID is actually a tool or MCP server in the catalog
check_non_skill_entry() {
  local target_id="$1"
  python3 - "${BUILDKRE_CATALOG_TOOLS}" "${BUILDKRE_CATALOG_MCP}" "${target_id}" <<'PY'
import json, sys
tools_path, mcp_path, tid = sys.argv[1], sys.argv[2], sys.argv[3]
with open(tools_path, encoding="utf-8") as f:
    for t in json.load(f).get("tools", []):
        if t["id"] == tid:
            print(f"TOOL|{t['name']}|{t['category']}|{t.get('install_macos', 'See tools/README.md')}")
            sys.exit(0)
with open(mcp_path, encoding="utf-8") as f:
    for s in json.load(f).get("servers", []):
        if s["id"] == tid:
            print(f"MCP|{s['name']}|{s['category']}|mcp/{s['category']}/README.md")
            sys.exit(0)
PY
}

# Query skill IDs by mode: all | category <cat> | skill <id>
query_skill_ids() {
  local mode="$1"
  local value="${2:-}"
  python3 - "${BUILDKRE_CATALOG_SKILLS}" "${mode}" "${value}" <<'PY'
import json, sys
catalog_path, mode, val = sys.argv[1], sys.argv[2], sys.argv[3]
with open(catalog_path, encoding="utf-8") as f:
    skills = json.load(f).get("skills", [])

if mode == "all":
    for s in skills:
        print(s["id"])
elif mode == "category":
    matches = [s["id"] for s in skills if s.get("category") == val]
    if not matches:
        valid = sorted({s.get("category", "") for s in skills})
        sys.stderr.write(f"Unknown category '{val}'. Valid categories: {', '.join(valid)}\n")
        sys.exit(2)
    for m in matches:
        print(m)
elif mode == "skill":
    matches = [s["id"] for s in skills if s.get("id") == val]
    if not matches:
        sys.exit(3)
    print(matches[0])
else:
    sys.stderr.write(f"Invalid query mode: {mode}\n")
    sys.exit(1)
PY
}

# Read a single field from catalog/skills.json for a given skill id
get_skill_field() {
  local skill_id="$1"
  local field="$2"
  python3 - "${BUILDKRE_CATALOG_SKILLS}" "${skill_id}" "${field}" <<'PY'
import json, sys
catalog_path, sid, field = sys.argv[1], sys.argv[2], sys.argv[3]
with open(catalog_path, encoding="utf-8") as f:
    for s in json.load(f).get("skills", []):
        if s["id"] == sid:
            v = s.get(field)
            if v is None:
                print("")
            elif isinstance(v, list):
                print(",".join(str(x) for x in v))
            elif isinstance(v, bool):
                print("true" if v else "false")
            else:
                print(str(v))
            sys.exit(0)
sys.exit(1)
PY
}

# Check if a skill is recorded in .buildkre-manifest.json
is_managed_skill() {
  local skills_dir="$1"
  local skill_id="$2"
  local manifest="${skills_dir}/.buildkre-manifest.json"
  if [ ! -f "${manifest}" ]; then
    return 1
  fi
  python3 - "${manifest}" "${skill_id}" <<'PY'
import json, sys
manifest_path, sid = sys.argv[1], sys.argv[2]
try:
    with open(manifest_path, encoding="utf-8") as f:
        data = json.load(f)
    if sid in data.get("installed_skills", {}):
        sys.exit(0)
except Exception:
    pass
sys.exit(1)
PY
}

# Record or update a managed skill in .buildkre-manifest.json
record_managed_skill() {
  local skills_dir="$1"
  local skill_id="$2"
  local source_ref="$3"
  local method="$4"
  local scope="$5"
  local agent="${6:-antigravity}"
  local manifest="${skills_dir}/.buildkre-manifest.json"

  python3 - "${manifest}" "${skill_id}" "${source_ref}" "${method}" "${scope}" "${agent}" <<'PY'
import datetime, json, os, sys
manifest_path, sid, source_ref, method, scope, agent = sys.argv[1:7]
data = {"schema_version": "1.0.0", "managed_by": "buildkre-ai-dev-stack", "installed_skills": {}}
if os.path.exists(manifest_path):
    try:
        with open(manifest_path, encoding="utf-8") as f:
            loaded = json.load(f)
            if isinstance(loaded, dict):
                data.update(loaded)
                data.setdefault("installed_skills", {})
    except Exception:
        pass

now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
data["installed_skills"][sid] = {
    "source": source_ref,
    "install_method": method,
    "scope": scope,
    "agent": agent,
    "updated_at": now
}
os.makedirs(os.path.dirname(manifest_path), exist_ok=True)
with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
    f.write("\n")
PY
}

# Remove a managed skill entry from .buildkre-manifest.json
remove_managed_skill_record() {
  local skills_dir="$1"
  local skill_id="$2"
  local manifest="${skills_dir}/.buildkre-manifest.json"
  if [ ! -f "${manifest}" ]; then
    return 0
  fi
  python3 - "${manifest}" "${skill_id}" <<'PY'
import json, sys
manifest_path, sid = sys.argv[1], sys.argv[2]
with open(manifest_path, encoding="utf-8") as f:
    data = json.load(f)
data.get("installed_skills", {}).pop(sid, None)
with open(manifest_path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
    f.write("\n")
PY
}

# List all managed skill IDs from .buildkre-manifest.json
list_managed_skills() {
  local skills_dir="$1"
  local manifest="${skills_dir}/.buildkre-manifest.json"
  if [ ! -f "${manifest}" ]; then
    return 0
  fi
  python3 - "${manifest}" <<'PY'
import json, sys
with open(sys.argv[1], encoding="utf-8") as f:
    data = json.load(f)
for sid in sorted(data.get("installed_skills", {}).keys()):
    print(sid)
PY
}

# Check basic dependency presence (reports missing items cleanly)
check_skill_dependencies() {
  local deps_csv="$1"
  if [ -z "${deps_csv}" ]; then
    return 0
  fi
  local missing=""
  local old_ifs="${IFS}"
  IFS=","
  for dep in ${deps_csv}; do
    case "${dep}" in
      node*)
        if ! command -v node >/dev/null 2>&1; then
          missing="${missing} ${dep}"
        fi
        ;;
      npx)
        if ! command -v npx >/dev/null 2>&1; then
          missing="${missing} npx"
        fi
        ;;
      git)
        if ! command -v git >/dev/null 2>&1; then
          missing="${missing} git"
        fi
        ;;
      python3)
        if ! command -v python3 >/dev/null 2>&1; then
          missing="${missing} python3"
        fi
        ;;
      *)
        # Optional system deps like cairo/ffmpeg/uv checked gently in verify.sh
        ;;
    esac
  done
  IFS="${old_ifs}"

  if [ -n "${missing}" ]; then
    printf '%s\n' "${missing# }"
    return 1
  fi
  return 0
}
