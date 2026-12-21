#!/usr/bin/env bash
# Buildkre AI Developer Stack — Agent Skills Installation Manager
# Supports macOS (Bash 3.2+) and Linux, targeting Google Antigravity project & global scopes.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/lib/common.sh
source "${SCRIPT_DIR}/lib/common.sh"

usage() {
  cat <<'EOF'
Usage: ./scripts/install.sh [SELECTION] [OPTIONS]

Selection (choose one):
  --all                 Install all verified Agent Skills from catalog/skills.json
  --category <name>     Install verified Agent Skills in category:
                        planning | design | engineering | security | documentation | animation
  --skill <id>          Install a single Agent Skill by ID (e.g. grill-me, frontend-design)

Options:
  --agent <id>          Target agent: antigravity (default), codex, opencode, or claude-code
  --scope <scope>       Target scope: project (default) or global
  --project-dir <path>  Target project directory for --scope project (default: current directory)
  --dry-run             Show planned actions without modifying any files
  --force               Overwrite an already installed Buildkre-managed skill
  --help                Show this help message

Notes:
  - Third-party skills are installed from their official upstream repositories (using --copy for Antigravity).
  - Unrelated/unmanaged skills already present in the target directory are NEVER overwritten.
  - Security scanners, testing tools, and MCP servers are NOT installed as Agent Skills.
EOF
}

MODE=""
TARGET_VALUE=""
AGENT="antigravity"
SCOPE="project"
PROJECT_DIR="$(pwd)"
DRY_RUN="false"
FORCE="false"

while [ $# -gt 0 ]; do
  case "$1" in
    --all)
      MODE="all"
      shift
      ;;
    --category)
      MODE="category"
      TARGET_VALUE="${2:-}"
      [ -n "${TARGET_VALUE}" ] || { log_error "--category requires a value"; exit 1; }
      shift 2
      ;;
    --skill)
      MODE="skill"
      TARGET_VALUE="${2:-}"
      [ -n "${TARGET_VALUE}" ] || { log_error "--skill requires a value"; exit 1; }
      shift 2
      ;;
    --agent)
      AGENT="${2:-}"
      [ -n "${AGENT}" ] || { log_error "--agent requires 'antigravity', 'codex', 'opencode', or 'claude-code'"; exit 1; }
      shift 2
      ;;
    --scope)
      SCOPE="${2:-}"
      [ -n "${SCOPE}" ] || { log_error "--scope requires 'project' or 'global'"; exit 1; }
      shift 2
      ;;
    --project-dir)
      PROJECT_DIR="${2:-}"
      [ -n "${PROJECT_DIR}" ] || { log_error "--project-dir requires a directory path"; exit 1; }
      shift 2
      ;;
    --dry-run)
      DRY_RUN="true"
      shift
      ;;
    --force)
      FORCE="true"
      shift
      ;;
    --help|-h)
      usage
      exit 0
      ;;
    *)
      log_error "Unknown option: $1"
      usage
      exit 1
      ;;
  esac
done

if [ -z "${MODE}" ]; then
  log_error "No selection specified. Use --all, --category <name>, or --skill <id>."
  usage
  exit 1
fi

require_python3

# Reject attempts to install tools or MCP servers as Agent Skills
if [ "${MODE}" = "skill" ]; then
  non_skill_info="$(check_non_skill_entry "${TARGET_VALUE}")"
  if [ -n "${non_skill_info}" ]; then
    kind="$(printf '%s' "${non_skill_info}" | cut -d'|' -f1)"
    name="$(printf '%s' "${non_skill_info}" | cut -d'|' -f2)"
    catg="$(printf '%s' "${non_skill_info}" | cut -d'|' -f3)"
    hint="$(printf '%s' "${non_skill_info}" | cut -d'|' -f4)"
    if [ "${kind}" = "MCP" ]; then
      log_error "'${TARGET_VALUE}' (${name}) is an MCP Server, not an Agent Skill."
      log_info  "Configure it in Antigravity mcp_config.json instead. See: ${hint}"
    else
      log_error "'${TARGET_VALUE}' (${name}) is a ${catg} Tool, not an Agent Skill."
      log_info  "Install it separately (e.g., ${hint}) or see tools/${catg}/README.md."
    fi
    exit 1
  fi
fi

# Resolve skill IDs to install
SKILL_IDS="$(query_skill_ids "${MODE}" "${TARGET_VALUE}")" || {
  rc=$?
  if [ "${rc}" -eq 3 ]; then
    log_error "Skill '${TARGET_VALUE}' not found in catalog/skills.json."
  fi
  exit 1
}

SKILLS_DIR="$(resolve_skills_dir "${SCOPE}" "${PROJECT_DIR}" "${AGENT}")"
log_info "Target agent: ${AGENT}"
log_info "Target scope: ${SCOPE}"
log_info "Target directory: ${SKILLS_DIR}"
if [ "${DRY_RUN}" = "true" ]; then
  log_info "Mode: DRY-RUN (no files will be created or modified)"
fi

INSTALLED_COUNT=0
SKIPPED_COUNT=0
FAILED_COUNT=0

install_one_skill() {
  local sid="$1"
  local status method repo deps cmd local_src dest_dir

  status="$(get_skill_field "${sid}" "status")"
  method="$(get_skill_field "${sid}" "install_method")"
  repo="$(get_skill_field "${sid}" "repository")"
  deps="$(get_skill_field "${sid}" "dependencies")"
  dest_dir="${SKILLS_DIR}/${sid}"

  # Guard 1: Never install unverified upstream entries
  if [ "${status}" = "unverified" ] || [ "${method}" = "unverified" ]; then
    log_warn "Skipping '${sid}': marked UNVERIFIED in catalog/skills.json."
    log_warn "  Verify upstream first (e.g., npx skills add ${repo} --list)."
    SKIPPED_COUNT=$((SKIPPED_COUNT + 1))
    return 0
  fi

  # Guard 2: Preserve unrelated/unmanaged existing skills
  if [ -e "${dest_dir}" ]; then
    if is_managed_skill "${SKILLS_DIR}" "${sid}"; then
      if [ "${FORCE}" != "true" ]; then
        log_info "Skipping '${sid}': already installed and managed by Buildkre (use --force or ./scripts/update.sh to refresh)."
        SKIPPED_COUNT=$((SKIPPED_COUNT + 1))
        return 0
      fi
    else
      log_warn "Preserving existing unmanaged skill at '${dest_dir}' (not managed by Buildkre; will NOT overwrite)."
      SKIPPED_COUNT=$((SKIPPED_COUNT + 1))
      return 0
    fi
  fi

  # Guard 3: Dependency check
  if ! missing_deps="$(check_skill_dependencies "${deps}")"; then
    log_error "Cannot install '${sid}': missing required dependencies: ${missing_deps}"
    FAILED_COUNT=$((FAILED_COUNT + 1))
    return 0
  fi

  # Method A: Custom Buildkre skill (local copy)
  if [ "${method}" = "local-copy" ]; then
    local_src="${BUILDKRE_REPO_ROOT}/$(get_skill_field "${sid}" "local_source_path")"
    if [ ! -f "${local_src}/SKILL.md" ]; then
      log_error "Custom skill source missing SKILL.md at '${local_src}'."
      FAILED_COUNT=$((FAILED_COUNT + 1))
      return 0
    fi
    if [ "${DRY_RUN}" = "true" ]; then
      log_dry "Would copy custom skill '${sid}' from '${local_src}' to '${dest_dir}'"
      log_dry "Would record '${sid}' in '${SKILLS_DIR}/.buildkre-manifest.json'"
      INSTALLED_COUNT=$((INSTALLED_COUNT + 1))
      return 0
    fi
    mkdir -p "${SKILLS_DIR}"
    rm -rf "${dest_dir}"
    cp -R "${local_src}" "${dest_dir}"
    record_managed_skill "${SKILLS_DIR}" "${sid}" "${repo}" "${method}" "${SCOPE}" "${AGENT}"
    log_ok "Installed custom skill '${sid}' -> ${dest_dir}"
    INSTALLED_COUNT=$((INSTALLED_COUNT + 1))
    return 0
  fi

  # Method A2: Upstream git repository skill (clone, strip .git, ensure SKILL.md router)
  if [ "${method}" = "git-clone" ]; then
    if [ "${DRY_RUN}" = "true" ]; then
      log_dry "Would clone '${repo}' into '${dest_dir}', strip '.git', and ensure '${dest_dir}/SKILL.md'"
      log_dry "Would record '${sid}' in '${SKILLS_DIR}/.buildkre-manifest.json'"
      INSTALLED_COUNT=$((INSTALLED_COUNT + 1))
      return 0
    fi

    local slug purpose tmp_clone_parent clone_dir clone_url
    slug="$(get_skill_field "${sid}" "upstream_skill_slug")"
    purpose="$(get_skill_field "${sid}" "purpose")"
    tmp_clone_parent="$(mktemp -d "${TMPDIR:-/tmp}/buildkre-git-skill.XXXXXX")"
    clone_dir="${tmp_clone_parent}/${sid}"
    clone_url="${repo}"
    case "${clone_url}" in
      http://*.git|https://*.git) ;;
      http://*|https://*) clone_url="${clone_url}.git" ;;
    esac

    log_info "Installing '${sid}' from upstream git repository (${repo})..."
    if ! git clone --depth 1 --quiet "${clone_url}" "${clone_dir}"; then
      rm -rf "${tmp_clone_parent}"
      log_error "Upstream git clone failed for '${sid}': ${clone_url}"
      FAILED_COUNT=$((FAILED_COUNT + 1))
      return 0
    fi
    rm -rf "${clone_dir}/.git"

    python3 - "${clone_dir}" "${sid}" "${slug}" "${purpose}" <<'PY'
import json, pathlib, re, sys

clone_dir = pathlib.Path(sys.argv[1]).resolve()
sid, slug, purpose = sys.argv[2], sys.argv[3], sys.argv[4]
skill_md = clone_dir / "SKILL.md"
if skill_md.exists():
    sys.exit(0)

candidates = []
if slug:
    candidates.append(clone_dir / "skills" / f"{slug}.md")
    candidates.append(clone_dir / f"{slug}.md")
candidates.append(clone_dir / "README.md")

source_path = next((p for p in candidates if p.exists()), None)
if source_path is None:
    sys.exit(0)

source_dir = source_path.parent
body = source_path.read_text(encoding="utf-8")

if source_dir != clone_dir:
    def rewrite(match):
        raw = match.group(1)
        if raw.startswith(("http://", "https://", "#", "mailto:")):
            return match.group(0)
        file_part, _, hash_part = raw.partition("#")
        if not file_part:
            return match.group(0)
        resolved = (source_dir / file_part).resolve()
        try:
            rel = resolved.relative_to(clone_dir).as_posix()
        except ValueError:
            return match.group(0)
        if resolved.exists():
            return f"]({rel}{'#' + hash_part if hash_part else ''})"
        return match.group(0)

    body = re.sub(r"\]\(([^)]+)\)", rewrite, body)

frontmatter = f"---\nname: {sid}\ndescription: {json.dumps(purpose)}\n---\n\n"
skill_md.write_text(frontmatter + body, encoding="utf-8")
PY

    if [ ! -f "${clone_dir}/SKILL.md" ]; then
      rm -rf "${tmp_clone_parent}"
      log_error "Cloned skill '${sid}' has no SKILL.md entrypoint in '${clone_dir}'."
      FAILED_COUNT=$((FAILED_COUNT + 1))
      return 0
    fi

    mkdir -p "${SKILLS_DIR}"
    rm -rf "${dest_dir}"
    cp -R "${clone_dir}" "${dest_dir}"
    rm -rf "${tmp_clone_parent}"
    record_managed_skill "${SKILLS_DIR}" "${sid}" "${repo}" "${method}" "${SCOPE}" "${AGENT}"
    log_ok "Installed '${sid}' (${AGENT}, ${SCOPE} scope) -> ${dest_dir}"
    INSTALLED_COUNT=$((INSTALLED_COUNT + 1))
    return 0
  fi

  # Method B & C: Upstream third-party skill via Vercel Skills CLI or dedicated CLI
  if [ "${SCOPE}" = "global" ]; then
    cmd="$(get_skill_field "${sid}" "install_command_global")"
  else
    cmd="$(get_skill_field "${sid}" "install_command_project")"
  fi

  if [ "${method}" = "vercel-skills-cli" ] && [ "${AGENT}" != "antigravity" ] && [ -n "${cmd}" ]; then
    cmd="${cmd//-a antigravity/-a ${AGENT}}"
  elif [ "${method}" = "dedicated-cli" ] && [ -n "${cmd}" ]; then
    local mapped_ai="${AGENT}"
    if [ "${AGENT}" = "claude-code" ]; then
      mapped_ai="claude"
    fi
    cmd="${cmd//--ai antigravity/--ai ${mapped_ai}}"
    cmd="${cmd//--providers=antigravity/--providers=${mapped_ai}}"
  fi

  if [ -z "${cmd}" ]; then
    log_warn "Skipping '${sid}': '${SCOPE}' scope installation is not supported by upstream installer (try --scope project)."
    SKIPPED_COUNT=$((SKIPPED_COUNT + 1))
    return 0
  fi

  if [ "${DRY_RUN}" = "true" ]; then
    log_dry "Would execute (in ${PROJECT_DIR}): ${cmd}"
    log_dry "Would record '${sid}' in '${SKILLS_DIR}/.buildkre-manifest.json'"
    INSTALLED_COUNT=$((INSTALLED_COUNT + 1))
    return 0
  fi

  log_info "Installing '${sid}' from upstream (${repo})..."
  mkdir -p "${SKILLS_DIR}"
  if (cd "${PROJECT_DIR}" && eval "${cmd}"); then
    record_managed_skill "${SKILLS_DIR}" "${sid}" "${repo}" "${method}" "${SCOPE}" "${AGENT}"
    log_ok "Installed '${sid}' (${AGENT}, ${SCOPE} scope)"
    INSTALLED_COUNT=$((INSTALLED_COUNT + 1))
  else
    log_error "Upstream installation command failed for '${sid}': ${cmd}"
    FAILED_COUNT=$((FAILED_COUNT + 1))
  fi
}

for sid in ${SKILL_IDS}; do
  install_one_skill "${sid}"
done

echo ""
log_info "Summary: installed=${INSTALLED_COUNT}, skipped=${SKIPPED_COUNT}, failed=${FAILED_COUNT}"
if [ "${FAILED_COUNT}" -gt 0 ]; then
  exit 1
fi
