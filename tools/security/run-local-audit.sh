#!/usr/bin/env bash
# Run local Buildkre automated security scans and write reports to ./security-reports/
# Does NOT automatically suppress findings and does NOT guarantee security.

set -euo pipefail

TARGET_DIR="${1:-.}"
REPORT_DIR="${2:-${TARGET_DIR%/}/security-reports}"
mkdir -p "${REPORT_DIR}"

echo "[INFO] Running local security audit on: ${TARGET_DIR}"
echo "[INFO] Reports directory: ${REPORT_DIR}"
FAILURES=0

if command -v semgrep >/dev/null 2>&1; then
  echo "[INFO] Running Semgrep (telemetry disabled)..."
  SEMGREP_SEND_METRICS=off semgrep scan --config auto --metrics=off --json --output "${REPORT_DIR}/semgrep.json" "${TARGET_DIR}" || FAILURES=$((FAILURES + 1))
else
  echo "[WARN] semgrep not installed; skipping SAST."
fi

if command -v osv-scanner >/dev/null 2>&1; then
  echo "[INFO] Running OSV-Scanner..."
  osv-scanner scan source -r --format json --output-file "${REPORT_DIR}/osv-scanner.json" "${TARGET_DIR}" || FAILURES=$((FAILURES + 1))
else
  echo "[WARN] osv-scanner not installed; skipping SCA."
fi

if command -v betterleaks >/dev/null 2>&1; then
  echo "[INFO] Running Betterleaks (offline mode, redacted output)..."
  betterleaks dir --redact --report-format json --report-path "${REPORT_DIR}/betterleaks.json" "${TARGET_DIR}" || FAILURES=$((FAILURES + 1))
elif command -v gitleaks >/dev/null 2>&1; then
  echo "[INFO] Running Gitleaks fallback (redacted output)..."
  gitleaks dir --redact --report-format json --report-path "${REPORT_DIR}/gitleaks.json" "${TARGET_DIR}" || FAILURES=$((FAILURES + 1))
else
  echo "[WARN] Neither betterleaks nor gitleaks installed; skipping secret scan."
fi

if command -v trivy >/dev/null 2>&1; then
  echo "[INFO] Running Trivy filesystem & misconfiguration scan..."
  trivy fs --scanners vuln,misconfig --format json --output "${REPORT_DIR}/trivy.json" "${TARGET_DIR}" || FAILURES=$((FAILURES + 1))
else
  echo "[WARN] trivy not installed; skipping filesystem/IaC scan."
fi

echo "[INFO] Audit complete. Review all reports in ${REPORT_DIR} manually."
if [ "${FAILURES}" -gt 0 ]; then
  echo "[WARN] One or more scanners exited non-zero (findings detected or scanner error)."
  exit 1
fi
