#!/usr/bin/env bash
# Buildkre CLI Standalone Installer (macOS & Linux)
# Installs ONLY the CLI, shared packages, catalogs, and custom skills (excludes apps/web).
#
# Quick install:
#   curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash
#
# Install and immediately run a buildkre command:
#   curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.sh | bash -s -- install --all --agent antigravity --scope global

set -euo pipefail

if [ "$(uname -s 2>/dev/null || true)" = "Darwin" ]; then
  for _bk_bin in /opt/homebrew/bin /usr/local/bin; do
    if [ -d "${_bk_bin}" ] && [[ ":${PATH}:" != *":${_bk_bin}:"* ]]; then
      PATH="${_bk_bin}:${PATH}"
    fi
  done
  export PATH
fi

REPO_URL="${BUILDKRE_REPO_URL:-https://github.com/imdevanshrajesh/buildkre-ai-dev-stack}"
REPO_SLUG="${BUILDKRE_REPO_SLUG:-imdevanshrajesh/buildkre-ai-dev-stack}"
REF="${BUILDKRE_REF:-main}"
INSTALL_DIR="${BUILDKRE_HOME:-${HOME}/.buildkre}"
BIN_DIR="${BUILDKRE_BIN_DIR:-${HOME}/.local/bin}"
LOCAL_SOURCE="${BUILDKRE_LOCAL_SOURCE:-}"
DRY_RUN="false"
PASSTHROUGH_ARGS=()

usage() {
  cat <<'EOF'
Buildkre CLI Standalone Installer (macOS & Linux)
Installs Buildkre CLI, shared packages, catalogs, and custom skills without apps/web.

Usage:
  install.sh [OPTIONS] [-- BUILDKRE_ARGS...]

Options:
  --dir <path>           Install home directory (default: ~/.buildkre)
  --bin-dir <path>       Executable symlink/wrapper directory (default: ~/.local/bin)
  --ref <branch|tag>     Git ref to install (default: main)
  --local-source <path>  Install from a local repo checkout (offline/testing)
  --dry-run              Preview actions without modifying disk
  --help, -h             Show this help message
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --dir)
      INSTALL_DIR="${2:-}"
      shift 2
      ;;
    --bin-dir)
      BIN_DIR="${2:-}"
      shift 2
      ;;
    --ref)
      REF="${2:-}"
      shift 2
      ;;
    --local-source)
      LOCAL_SOURCE="${2:-}"
      shift 2
      ;;
    --dry-run)
      DRY_RUN="true"
      shift
      ;;
    --help|-h)
      usage
      exit 0
      ;;
    --)
      shift
      while [ $# -gt 0 ]; do
        PASSTHROUGH_ARGS+=("$1")
        shift
      done
      ;;
    *)
      PASSTHROUGH_ARGS+=("$1")
      shift
      ;;
  esac
done

log_info() { printf '[INFO]  %s\n' "$*"; }
log_ok()   { printf '[OK]    %s\n' "$*"; }
log_warn() { printf '[WARN]  %s\n' "$*" >&2; }
log_err()  { printf '[ERROR] %s\n' "$*" >&2; }

if ! command -v node >/dev/null 2>&1; then
  log_warn "Node.js was not found. Node.js >= 20 is recommended (required for npx skills & MCP)."
fi

if [ "${DRY_RUN}" = "true" ]; then
  log_info "DRY-RUN: Would install Buildkre CLI (excluding apps/web) into '${INSTALL_DIR}'"
  log_info "DRY-RUN: Would link executable '${BIN_DIR}/buildkre'"
  if [ ${#PASSTHROUGH_ARGS[@]} -gt 0 ]; then
    log_info "DRY-RUN: Would run: buildkre ${PASSTHROUGH_ARGS[*]}"
  fi
  exit 0
fi

TMP_WORK="$(mktemp -d "${TMPDIR:-/tmp}/buildkre-install.XXXXXX")"
trap 'rm -rf "${TMP_WORK}"' EXIT

STAGE_DIR="${TMP_WORK}/stage"
mkdir -p "${STAGE_DIR}"

copy_runtime_only() {
  local src="$1"
  local dst="$2"
  mkdir -p "${dst}"
  for item in buildkre buildkre.cmd buildkre.ps1 LICENSE THIRD_PARTY_NOTICES.md catalog mcp packages scripts skills; do
    if [ -e "${src}/${item}" ]; then
      cp -R "${src}/${item}" "${dst}/${item}"
    fi
  done
}

if [ -n "${LOCAL_SOURCE}" ]; then
  if [ ! -d "${LOCAL_SOURCE}/catalog" ] || [ ! -d "${LOCAL_SOURCE}/scripts" ]; then
    log_err "Invalid local source '${LOCAL_SOURCE}': missing catalog/ or scripts/."
    exit 1
  fi
  log_info "Installing Buildkre CLI from local source (${LOCAL_SOURCE})..."
  copy_runtime_only "${LOCAL_SOURCE}" "${STAGE_DIR}"
elif command -v git >/dev/null 2>&1; then
  log_info "Fetching Buildkre CLI (${REPO_SLUG}@${REF}, sparse checkout — skipping apps/web)..."
  git clone --quiet --depth 1 --filter=blob:none --sparse --branch "${REF}" "${REPO_URL}.git" "${TMP_WORK}/repo"
  (
    cd "${TMP_WORK}/repo"
    git sparse-checkout set --cone catalog mcp packages scripts skills >/dev/null 2>&1 || true
  )
  copy_runtime_only "${TMP_WORK}/repo" "${STAGE_DIR}"
elif command -v curl >/dev/null 2>&1 && command -v tar >/dev/null 2>&1; then
  log_info "Downloading Buildkre CLI archive (${REPO_SLUG}@${REF})..."
  TARBALL="${TMP_WORK}/buildkre.tar.gz"
  curl -fsSL "https://github.com/${REPO_SLUG}/archive/refs/heads/${REF}.tar.gz" -o "${TARBALL}"
  mkdir -p "${TMP_WORK}/extracted"
  tar -xzf "${TARBALL}" -C "${TMP_WORK}/extracted" --strip-components=1
  copy_runtime_only "${TMP_WORK}/extracted" "${STAGE_DIR}"
else
  log_err "Either 'git' or 'curl' + 'tar' is required to download Buildkre."
  exit 1
fi

rm -rf "${INSTALL_DIR}"
mkdir -p "$(dirname "${INSTALL_DIR}")"
mv "${STAGE_DIR}" "${INSTALL_DIR}"
chmod +x "${INSTALL_DIR}/buildkre" "${INSTALL_DIR}/scripts/"*.sh 2>/dev/null || true

mkdir -p "${BIN_DIR}"
cat > "${BIN_DIR}/buildkre" <<EOF
#!/usr/bin/env bash
exec "${INSTALL_DIR}/buildkre" "\$@"
EOF
chmod +x "${BIN_DIR}/buildkre"

log_ok "Installed Buildkre CLI runtime -> ${INSTALL_DIR} (apps/web excluded)"
log_ok "Installed command wrapper -> ${BIN_DIR}/buildkre"

case ":${PATH}:" in
  *":${BIN_DIR}:"*)
    ;;
  *)
    log_warn "'${BIN_DIR}' is not in your current PATH."
    printf 'Add it to your shell profile:\n  export PATH="%s:$PATH"\n' "${BIN_DIR}"
    ;;
esac

if [ ${#PASSTHROUGH_ARGS[@]} -gt 0 ]; then
  log_info "Running: buildkre ${PASSTHROUGH_ARGS[*]}"
  exec "${BIN_DIR}/buildkre" "${PASSTHROUGH_ARGS[@]}"
fi

printf '\nReady! Run from any project directory:\n'
printf '  %s/buildkre\n' "${BIN_DIR}"
printf '  %s/buildkre install --all --agent antigravity --scope global\n' "${BIN_DIR}"
