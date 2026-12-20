@echo off
setlocal
where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is required to run Buildkre CLI on Windows. Install Node.js ^>= 20 from https://nodejs.org/ and retry.
  exit /b 1
)
node "%~dp0scripts\buildkre.mjs" %*
exit /b %ERRORLEVEL%
