@echo off
REM Run script for development: installs dependencies and starts Vite dev server
setlocal

where npm >nul 2>&1
if errorlevel 1 (
  echo npm is not installed or not in PATH. Please install Node.js from https://nodejs.org/
  pause
  exit /b 1
)

echo Installing dependencies...
npm install
if errorlevel 1 (
  echo npm install failed.
  pause
  exit /b 1
)

echo Starting dev server (npm run dev)...
npm run dev

endlocal
