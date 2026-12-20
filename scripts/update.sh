#!/usr/bin/env bash
# Buildkre AI Developer Stack — Update Managed Skills

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=scripts/lib/common.sh
source "${SCRIPT_DIR}/lib/common.sh"

usage() {
  cat <<'EOF'
Usage: ./scripts/update.sh [OPTIONS]

Updates Buildkre-managed skills recorded in <skills-dir>/.buildkre-manifest.json.
Never modifies unrelated/unmanaged skills.

Options:
  --skill <id>          Update only a single managed skill
  --agent <id>          antigravity (default), codex, opencode, or claude-code
  --scope <scope>       project (default) or global
  --project-dir <path>  Target project directory (default: current directory)
  --dry-run             Preview update actions without modifying files
  --help                Show this help message
EOF
}

SINGLE_SKILL=""
AGENT="antigravity"
SCOPE="project"
PROJECT_DIR="$(pwd)"
DRY_RUN="false"

while [ $# -gt 0 ]; do
  case "$1" in
    --skill)       SINGLE_SKILL="${2:-}"; shift 2 ;;
    --agent)       AGENT="${2:-}"; shift 2 ;;
    --scope)       SCOPE="${2:-}"; shift 2 ;;
    --project-dir) PROJECT_DIR="${2:-}"; shift 2 ;;
    --dry-run)     DRY_RUN="true"; shift ;;
    --help|-h)     usage; exit 0 ;;
    *)             log_error "Unknown option: $1"; usage; exit 1 ;;
  esac
done

require_python3
SKILLS_DIR="$(resolve_skills_dir "${SCOPE}" "${PROJECT_DIR}" "${AGENT}")"

if [ ! -f "${SKILLS_DIR}/.buildkre-manifest.json" ]; then
  log_info "No Buildkre manifest found in '${SKILLS_DIR}'. Nothing to update."
  exit 0
fi

if [ -n "${SINGLE_SKILL}" ]; then
  if ! is_managed_skill "${SKILLS_DIR}" "${SINGLE_SKILL}"; then
    log_error "Skill '${SINGLE_SKILL}' is not managed by Buildkre in '${SKILLS_DIR}'."
    exit 1
  fi
  TARGETS="${SINGLE_SKILL}"
else
  TARGETS="$(list_managed_skills "${SKILLS_DIR}")"
fi

if [ -z "${TARGETS}" ]; then
  log_info "No managed skills installed in '${SKILLS_DIR}'."
  exit 0
fi

for sid in ${TARGETS}; do
  log_info "Updating managed skill '${sid}'..."
  extra_args=(--skill "${sid}" --agent "${AGENT}" --scope "${SCOPE}" --project-dir "${PROJECT_DIR}" --force)
  if [ "${DRY_RUN}" = "true" ]; then
    extra_args+=(--dry-run)
  fi
  "${SCRIPT_DIR}/install.sh" "${extra_args[@]}"
done
