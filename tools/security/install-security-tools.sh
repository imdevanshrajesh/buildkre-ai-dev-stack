#!/usr/bin/env bash
# Install Buildkre Security Tools on macOS via Homebrew
# Includes: Semgrep, OSV-Scanner, Betterleaks (Gitleaks successor), Trivy, and optionally CodeQL.

set -euo pipefail

DRY_RUN="false"
INCLUDE_CODEQL="false"

while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run)        DRY_RUN="true"; shift ;;
    --include-codeql) INCLUDE_CODEQL="true"; shift ;;
    --help|-h)
      echo "Usage: ./tools/security/install-security-tools.sh [--dry-run] [--include-codeql]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

FORMULAE=(semgrep osv-scanner betterleaks trivy)
if [ "${INCLUDE_CODEQL}" = "true" ]; then
  FORMULAE+=(codeql)
fi

if [ "${DRY_RUN}" = "true" ]; then
  echo "[DRY] Would verify Homebrew and run: brew install ${FORMULAE[*]}"
  echo "[DRY] Note: Trivy Homebrew core formula builds from source; verify version >= v0.70.0 after install."
  exit 0
fi

if ! command -v brew >/dev/null 2>&1; then
  echo "[ERROR] Homebrew is required on macOS. Install from https://brew.sh and retry." >&2
  exit 1
fi

echo "[INFO] Installing security tools via Homebrew: ${FORMULAE[*]}"
brew install "${FORMULAE[@]}"

echo "[INFO] Verifying installed versions..."
semgrep --version || true
osv-scanner --version || true
betterleaks --version || true
trivy --version || true
if [ "${INCLUDE_CODEQL}" = "true" ]; then
  codeql --version || true
fi
