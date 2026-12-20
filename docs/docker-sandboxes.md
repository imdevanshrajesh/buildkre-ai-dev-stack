# Docker Sandboxes (`sbx` CLI) Guide

Docker Sandboxes runs AI coding agents and untrusted codebases inside isolated microVMs without requiring Docker Desktop or Docker Engine on your host machine.

- **Official Documentation**: https://docs.docker.com/sandboxes-cli/install/
- **Official Repository**: https://github.com/docker/sbx-releases

## Local vs. Cloud Sandboxes

- **Local Sandboxes**: Run microVMs directly on your machine. Hardware virtualization prerequisites vary by operating system.
- **Cloud Sandboxes**: Run remotely after authenticating with `sbx login` and work across platforms regardless of local virtualization support.

## Platform Requirements & Installation

| Platform | Local Sandbox Requirements | Official Install Command |
| :--- | :--- | :--- |
| **macOS** | macOS Sonoma 14+, Apple Silicon (`arm64`), Homebrew | `brew trust docker/tap && brew install docker/tap/sbx` |
| **Windows** | Windows 11 (64-bit Intel/AMD `x64`), Windows Hypervisor Platform enabled, WinGet | `winget install Docker.sbx` |
| **Ubuntu / Linux** | Ubuntu 24.04+, KVM (`lsmod \| grep kvm` / `/dev/kvm`), user in `kvm` group (`sudo usermod -aG kvm $USER`) | `curl -fsSL https://get.docker.com \| sudo SBX=1 sh` |

> On Windows, enable Windows Hypervisor Platform from an elevated PowerShell session if needed:
> `Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform -All`

## Using Buildkre CLI

```bash
# Inspect OS, CPU architecture, prerequisites, and existing sbx installation
./buildkre docker-sandbox status

# Preview installation steps without modifying your system
./buildkre docker-sandbox install --dry-run

# Run interactive prerequisite check, explicit confirmation, install, and verify
./buildkre docker-sandbox install

# Verify sbx binary on PATH
./buildkre docker-sandbox verify
```

## Authentication

Buildkre never signs you into Docker automatically. After installing `sbx`, authenticate manually:

```bash
sbx login
```

This opens Docker authentication in your browser.
