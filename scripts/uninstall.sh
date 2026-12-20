#!/usr/bin/env bash
# Buildkre AI Developer Stack — Uninstall Managed Skills
# Removes ONLY skills recorded in .buildkre-manifest.json; preserves all unrelated skills.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/lib/common.sh
source "${SCRIPT_DIR}/lib/common.sh"

usage() {
  cat <<'EOF'
Usage: ./scripts/uninstall.sh [SELECTION] [OPTIONS]

Selection (choose one):
  --all                 Uninstall all Buildkre-managed skills in target scope
  --skill <id>          Uninstall a single Buildkre-managed skill

Options:
  --agent <id>          antigravity (default), codex, opencode, or claude-code
  --scope <scope>       project (default) or global
  --project-dir <path>  Target project directory (default: current directory)
  --dry-run             Preview removal without deleting files
  --help                Show this help message
EOF
}

MODE=""
TARGET_SKILL=""
AGENT="antigravity"
SCOPE="project"
PROJECT_DIR="$(pwd)"
DRY_RUN="false"

while [ $# -gt 0 ]; do
  case "$1" in
    --all)         MODE="all"; shift ;;
    --skill)       MODE="skill"; TARGET_SKILL="${2:-}"; shift 2 ;;
    --agent)       AGENT="${2:-}"; shift 2 ;;
    --scope)       SCOPE="${2:-}"; shift 2 ;;
    --project-dir) PROJECT_DIR="${2:-}"; shift 2 ;;
    --dry-run)     DRY_RUN="true"; shift ;;
    --help|-h)     usage; exit 0 ;;
    *)             log_error "Unknown option: $1"; usage; exit 1 ;;
  esac
done

if [ -z "${MODE}" ]; then
  log_error "Specify --all or --skill <id>."
  usage
  exit 1
fi

require_python3
SKILLS_DIR="$(resolve_skills_dir "${SCOPE}" "${PROJECT_DIR}" "${AGENT}")"
LEGACY_DIR="$(resolve_legacy_skills_dir "${SCOPE}" "${PROJECT_DIR}" "${AGENT}")"

if [ "${MODE}" = "skill" ]; then
  if ! is_managed_skill "${SKILLS_DIR}" "${TARGET_SKILL}"; then
    log_warn "Refusing to remove '${TARGET_SKILL}': not recorded as Buildkre-managed in '${SKILLS_DIR}'."
    exit 1
  fi
  TARGETS="${TARGET_SKILL}"
else
  TARGETS="$(list_managed_skills "${SKILLS_DIR}")"
fi

if [ -z "${TARGETS}" ]; then
  log_info "No Buildkre-managed skills found in '${SKILLS_DIR}'."
  exit 0
fi

REMOVED=0
for sid in ${TARGETS}; do
  dest_dir="${SKILLS_DIR}/${sid}"
  legacy_dest_dir=""
  if [ -n "${LEGACY_DIR}" ]; then
    legacy_dest_dir="${LEGACY_DIR}/${sid}"
  fi
  if [ "${DRY_RUN}" = "true" ]; then
    log_dry "Would remove '${dest_dir}' and unregister '${sid}' from manifest"
  else
    if [ -e "${dest_dir}" ]; then
      rm -rf "${dest_dir}"
    fi
    if [ -n "${legacy_dest_dir}" ] && [ -e "${legacy_dest_dir}" ]; then
      rm -rf "${legacy_dest_dir}"
    fi
    remove_managed_skill_record "${SKILLS_DIR}" "${sid}"
    log_ok "Uninstalled '${sid}' from ${SKILLS_DIR}"
  fi
  REMOVED=$((REMOVED + 1))
done

log_info "Uninstall summary: removed=${REMOVED} (unrelated skills untouched)"
