import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import { commandExists, commandPath } from "./index.mjs";

export const DOCKER_SANDBOX_DOCS = "https://docs.docker.com/sandboxes-cli/install/";
export const DOCKER_SANDBOX_REPO = "https://github.com/docker/sbx-releases";

function runQuiet(cmd, args = []) {
  const res = spawnSync(cmd, args, { encoding: "utf8", shell: false });
  return {
    ok: res.status === 0,
    status: res.status,
    stdout: (res.stdout || "").trim(),
    stderr: (res.stderr || "").trim(),
  };
}

function detectMacOsVersion() {
  if (process.platform !== "darwin") return null;
  const res = runQuiet("sw_vers", ["-productVersion"]);
  if (!res.ok || !res.stdout) return null;
  const major = Number(res.stdout.split(".")[0] || 0);
  return { version: res.stdout, major };
}

function detectUbuntuInfo() {
  if (process.platform !== "linux") return null;
  try {
    const raw = fs.readFileSync("/etc/os-release", "utf8");
    const id = (raw.match(/^ID=(.+)$/m)?.[1] || "").replace(/"/g, "").trim();
    const versionId = (raw.match(/^VERSION_ID=(.+)$/m)?.[1] || "").replace(/"/g, "").trim();
    const major = Number((versionId.split(".")[0] || "0"));
    return { id, versionId, major };
  } catch {
    return null;
  }
}

function detectKvmSupport() {
  if (process.platform !== "linux") return null;
  const devKvmExists = fs.existsSync("/dev/kvm");
  let lsmodHasKvm = false;
  if (commandExists("lsmod")) {
    const lsmod = runQuiet("lsmod");
    if (lsmod.ok) {
      lsmodHasKvm = /\bkvm(_intel|_amd|_arm64)?\b/.test(lsmod.stdout);
    }
  }
  return {
    devKvmExists,
    lsmodHasKvm,
    ready: devKvmExists || lsmodHasKvm,
  };
}

function detectWindowsVersion() {
  if (process.platform !== "win32") return null;
  const release = os.release(); // e.g. 10.0.22631 (Win 11 is build >= 22000)
  const parts = release.split(".").map(Number);
  const build = parts[2] || 0;
  return {
    release,
    build,
    isWindows11OrNewer: parts[0] > 10 || (parts[0] === 10 && build >= 22000),
  };
}

export function inspectDockerSandboxEnvironment() {
  const platform = process.platform;
  const arch = process.arch;
  const sbxBin = process.env.BUILDKRE_SBX_BIN || commandPath("sbx");
  let sbxInstalled = Boolean(sbxBin);
  let sbxVersion = "";

  if (sbxInstalled) {
    const ver = runQuiet(sbxBin, ["version"]);
    if (ver.ok) {
      sbxVersion = ver.stdout || "installed";
    } else {
      const alt = runQuiet(sbxBin, ["--version"]);
      sbxVersion = alt.ok ? alt.stdout : "installed (version output unavailable)";
    }
  }

  const report = {
    platform,
    arch,
    sbxInstalled,
    sbxPath: sbxBin || null,
    sbxVersion: sbxVersion || null,
    localSandboxSupported: false,
    cloudSandboxSupported: true,
    packageManager: null,
    packageManagerInstalled: false,
    installCommands: [],
    prerequisites: [],
    warnings: [],
    notes: [
      "Docker Sandboxes (sbx CLI) runs isolated microVMs without requiring Docker Desktop or Docker Engine.",
      "Local sandboxes run on-device microVMs; cloud sandboxes execute remotely after 'sbx login'.",
    ],
  };

  if (platform === "darwin") {
    const mac = detectMacOsVersion();
    const brewOk = commandExists("brew");
    const isAppleSilicon = arch === "arm64";
    const isSonomaOrNewer = mac ? mac.major >= 14 : false;

    report.packageManager = "Homebrew";
    report.packageManagerInstalled = brewOk;
    report.installCommands = ["brew trust docker/tap", "brew install docker/tap/sbx"];
    report.prerequisites.push({
      label: "macOS Sonoma 14 or later",
      ok: isSonomaOrNewer,
      detail: mac ? `macOS ${mac.version}` : "Unable to detect macOS version",
    });
    report.prerequisites.push({
      label: "Apple Silicon (arm64) for local microVMs",
      ok: isAppleSilicon,
      detail: `CPU architecture: ${arch}`,
    });
    report.prerequisites.push({
      label: "Homebrew package manager",
      ok: brewOk,
      detail: brewOk ? commandPath("brew") : "Not found (install from https://brew.sh)",
    });

    report.localSandboxSupported = isSonomaOrNewer && isAppleSilicon && brewOk;
    if (!isAppleSilicon) {
      report.warnings.push(
        "Intel Macs do not support local Docker Sandboxes microVMs (Apple Silicon required for local mode; cloud sandboxes still work via 'sbx login')."
      );
    }
    if (mac && !isSonomaOrNewer) {
      report.warnings.push(
        `macOS ${mac.version} detected; macOS Sonoma (14) or later is required for local sandboxes.`
      );
    }
  } else if (platform === "win32") {
    const win = detectWindowsVersion();
    const wingetOk = commandExists("winget");
    const isX64 = arch === "x64";
    const isWin11 = win ? win.isWindows11OrNewer : false;

    report.packageManager = "WinGet";
    report.packageManagerInstalled = wingetOk;
    report.installCommands = ["winget install Docker.sbx"];
    report.prerequisites.push({
      label: "Windows 11 (build >= 22000)",
      ok: isWin11,
      detail: win ? `OS release ${win.release}` : "Unknown Windows release",
    });
    report.prerequisites.push({
      label: "64-bit Intel or AMD (x64) architecture",
      ok: isX64,
      detail: `CPU architecture: ${arch}`,
    });
    report.prerequisites.push({
      label: "WinGet CLI",
      ok: wingetOk,
      detail: wingetOk ? commandPath("winget") : "Not found (App Installer required)",
    });
    report.prerequisites.push({
      label: "Windows Hypervisor Platform (for local microVMs)",
      ok: null,
      detail:
        "Requires admin check: Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -All",
    });

    report.localSandboxSupported = isWin11 && isX64 && wingetOk;
    if (!isX64) {
      report.warnings.push(
        `Architecture '${arch}' detected; official Windows local sandboxes target 64-bit Intel/AMD (x64).`
      );
    }
  } else if (platform === "linux") {
    const ubuntu = detectUbuntuInfo();
    const kvm = detectKvmSupport();
    const curlOk = commandExists("curl");
    const isUbuntu24Plus = ubuntu ? ubuntu.id === "ubuntu" && ubuntu.major >= 24 : false;

    report.packageManager = "curl + official Docker sbx script (requires sudo)";
    report.packageManagerInstalled = curlOk;
    report.installCommands = ["curl -fsSL https://get.docker.com | sudo SBX=1 sh"];
    report.prerequisites.push({
      label: "Ubuntu 24.04 or later",
      ok: isUbuntu24Plus,
      detail: ubuntu ? `${ubuntu.id || "linux"} ${ubuntu.versionId || ""}`.trim() : "Unknown distro",
    });
    report.prerequisites.push({
      label: "KVM hardware virtualization (/dev/kvm or kvm kernel module)",
      ok: kvm ? kvm.ready : false,
      detail: kvm?.ready
        ? "KVM detected (ensure user is in 'kvm' group: sudo usermod -aG kvm $USER)"
        : "KVM not detected; required for local sandboxes (cloud sandboxes still work via 'sbx login')",
    });
    report.prerequisites.push({
      label: "curl",
      ok: curlOk,
      detail: curlOk ? commandPath("curl") : "Not found",
    });

    report.localSandboxSupported = Boolean(isUbuntu24Plus && kvm?.ready && curlOk);
    if (!kvm?.ready) {
      report.warnings.push(
        "KVM was not detected. Local microVMs require KVM (and nested virtualization inside VMs/VDI); cloud sandboxes remain available after 'sbx login'."
      );
    }
  } else {
    report.warnings.push(`Unsupported OS platform '${platform}' for local Docker Sandboxes.`);
  }

  return report;
}

export function printDockerSandboxReport(report) {
  console.log("=== Docker Sandboxes (sbx CLI) Environment Check ===");
  console.log(`OS / Arch       : ${report.platform} (${report.arch})`);
  console.log(
    `sbx CLI Status  : ${
      report.sbxInstalled
        ? `INSTALLED (${report.sbxPath}${report.sbxVersion ? ` — ${report.sbxVersion}` : ""})`
        : "NOT INSTALLED"
    }`
  );
  console.log(
    `Local Sandboxes : ${report.localSandboxSupported ? "Prerequisites met" : "Check prerequisites below"}`
  );
  console.log("Cloud Sandboxes : Supported on all platforms after 'sbx login'");
  console.log("\nPrerequisites:");
  for (const p of report.prerequisites) {
    const badge = p.ok === true ? "[OK]  " : p.ok === false ? "[MISS]" : "[INFO]";
    console.log(`  ${badge} ${p.label} — ${p.detail}`);
  }
  if (report.installCommands.length > 0) {
    console.log("\nOfficial Installation Commands:");
    for (const c of report.installCommands) {
      console.log(`  $ ${c}`);
    }
  }
  if (report.warnings.length > 0) {
    console.log("\nWarnings:");
    for (const w of report.warnings) {
      console.log(`  [WARN] ${w}`);
    }
  }
  console.log(`\nDocs: ${DOCKER_SANDBOX_DOCS}`);
  console.log(`Repo: ${DOCKER_SANDBOX_REPO}`);
}

export async function runDockerSandboxInstall({ dryRun = false, confirmFn = null } = {}) {
  const report = inspectDockerSandboxEnvironment();
  printDockerSandboxReport(report);

  if (report.sbxInstalled) {
    console.log("\n[OK]    sbx CLI is already installed.");
    console.log("Next step (manual authentication — Buildkre never signs in automatically):");
    console.log("  $ sbx login   # Opens Docker browser authentication");
    return 0;
  }

  if (report.installCommands.length === 0) {
    console.error("\n[ERROR] No official automated install command available for this platform.");
    return 1;
  }

  if (!report.packageManagerInstalled) {
    console.error(
      `\n[ERROR] Required package manager/tool (${report.packageManager}) is missing. Install it first.`
    );
    return 1;
  }

  if (report.platform === "darwin") {
    const sonomaCheck = report.prerequisites.find((p) => p.label.includes("macOS Sonoma"));
    const siliconCheck = report.prerequisites.find((p) => p.label.includes("Apple Silicon"));
    if (sonomaCheck && !sonomaCheck.ok) {
      console.error("\n[ERROR] macOS Sonoma 14 or later is required for Docker Sandboxes.");
      return 1;
    }
    if (siliconCheck && !siliconCheck.ok) {
      console.error(
        "\n[ERROR] Apple Silicon is required for local Docker Sandboxes on macOS."
      );
      return 1;
    }
  }

  if (dryRun) {
    console.log("\n[DRY]   Would ask confirmation and execute:");
    for (const c of report.installCommands) {
      console.log(`[DRY]   $ ${c}`);
    }
    console.log("[DRY]   Would verify with: sbx version");
    return 0;
  }

  if (confirmFn) {
    const approved = await confirmFn(
      "Run the official Docker Sandboxes (sbx) installation commands shown above? (y/N)"
    );
    if (!approved) {
      console.log("[INFO]  Docker Sandboxes installation cancelled.");
      return 0;
    }
  } else {
    console.error(
      "\n[ERROR] Interactive confirmation is required before running system/privileged install commands."
    );
    return 1;
  }

  for (const cmd of report.installCommands) {
    console.log(`\n[INFO]  Running: ${cmd}`);
    const res = spawnSync(cmd, { stdio: "inherit", shell: true });
    if (res.status !== 0) {
      console.error(`[ERROR] Command failed: ${cmd}`);
      return 1;
    }
  }

  const verifyReport = inspectDockerSandboxEnvironment();
  if (!verifyReport.sbxInstalled) {
    console.error("[ERROR] Verification failed: 'sbx' binary not found on PATH after installation.");
    return 1;
  }

  console.log(`\n[OK]    Verified Docker Sandboxes CLI: ${verifyReport.sbxVersion}`);
  console.log("\nNext steps (manual sign-in — Buildkre does NOT automatically sign you in):");
  console.log("  $ sbx login");
  console.log("  This opens Docker authentication in your browser so you can link your account.");
  return 0;
}
