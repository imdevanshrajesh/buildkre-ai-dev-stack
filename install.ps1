#!/usr/bin/env pwsh
# Buildkre CLI Standalone Installer (Windows PowerShell)
# Installs ONLY the CLI, shared packages, catalogs, and custom skills (excludes apps/web).
#
# Quick install:
#   irm https://raw.githubusercontent.com/imdevanshrajesh/buildkre-ai-dev-stack/main/install.ps1 | iex

$ErrorActionPreference = "Stop"

$RepoSlug = if ($env:BUILDKRE_REPO_SLUG) { $env:BUILDKRE_REPO_SLUG } else { "imdevanshrajesh/buildkre-ai-dev-stack" }
$Ref = if ($env:BUILDKRE_REF) { $env:BUILDKRE_REF } else { "main" }
$InstallDir = if ($env:BUILDKRE_HOME) { $env:BUILDKRE_HOME } else { Join-Path $env:USERPROFILE ".buildkre" }
$BinDir = Join-Path $InstallDir "bin"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Warning "Node.js was not found. Install Node.js >= 20 from https://nodejs.org/ before running buildkre."
}

$TmpDir = Join-Path ([System.IO.Path]::GetTempPath()) ("buildkre-install-" + [System.Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $TmpDir | Out-Null

try {
  $ZipUrl = "https://github.com/$RepoSlug/archive/refs/heads/$Ref.zip"
  $ZipPath = Join-Path $TmpDir "buildkre.zip"
  $ExtractPath = Join-Path $TmpDir "extracted"

  Write-Host "[INFO]  Downloading Buildkre CLI ($RepoSlug@$Ref, excluding apps/web)..."
  Invoke-WebRequest -Uri $ZipUrl -OutFile $ZipPath
  Expand-Archive -Path $ZipPath -DestinationPath $ExtractPath -Force

  $RootFolder = Get-ChildItem -Path $ExtractPath -Directory | Select-Object -First 1
  if (-not $RootFolder) {
    throw "Failed to locate extracted Buildkre directory."
  }

  if (Test-Path $InstallDir) {
    Remove-Item -Path $InstallDir -Recurse -Force
  }
  New-Item -ItemType Directory -Path $InstallDir | Out-Null

  $IncludeItems = @("buildkre", "buildkre.cmd", "buildkre.ps1", "LICENSE", "THIRD_PARTY_NOTICES.md", "catalog", "packages", "scripts", "skills")
  foreach ($Item in $IncludeItems) {
    $Src = Join-Path $RootFolder.FullName $Item
    if (Test-Path $Src) {
      Copy-Item -Path $Src -Destination (Join-Path $InstallDir $Item) -Recurse -Force
    }
  }

  New-Item -ItemType Directory -Path $BinDir -Force | Out-Null
  $ShimCmd = @"
@echo off
call "$InstallDir\buildkre.cmd" %*
"@
  Set-Content -Path (Join-Path $BinDir "buildkre.cmd") -Value $ShimCmd -Encoding Ascii

  $ShimPs1 = @"
& "$InstallDir\buildkre.ps1" @args
exit `$LASTEXITCODE
"@
  Set-Content -Path (Join-Path $BinDir "buildkre.ps1") -Value $ShimPs1 -Encoding UTF8

  $UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
  if (-not $UserPath) { $UserPath = "" }
  if ($UserPath -notlike "*$BinDir*") {
    $NewPath = if ($UserPath.TrimEnd(";")) { "$($UserPath.TrimEnd(';'));$BinDir" } else { $BinDir }
    [Environment]::SetEnvironmentVariable("Path", $NewPath, "User")
    $env:Path = "$env:Path;$BinDir"
    Write-Host "[OK]    Added $BinDir to User PATH (restart terminal if command is not found)."
  }

  Write-Host "[OK]    Installed Buildkre CLI runtime -> $InstallDir (apps/web excluded)"
  Write-Host ""
  Write-Host "Ready! Run from any directory:"
  Write-Host "  buildkre"
  Write-Host "  buildkre install --category design --agent antigravity --scope global"
}
finally {
  if (Test-Path $TmpDir) {
    Remove-Item -Path $TmpDir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
