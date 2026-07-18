@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Forum Starter

echo.
echo =========================================
echo   Forum one-click starter
echo =========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Install from https://nodejs.org/
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm not found. Reinstall Node.js.
  pause
  exit /b 1
)

echo [OK] Node:
node -v
echo [OK] Folder:
echo %CD%
echo.

REM Install deps in cmd.exe (most reliable on Windows Node 20+/26)
if not exist "node_modules\express\package.json" (
  echo [..] npm install ...
  call npm install --no-fund --no-audit
  if errorlevel 1 (
    echo [ERROR] npm install failed
    pause
    exit /b 1
  )
) else (
  echo [OK] node_modules already present
)

echo.
echo [..] launching bootstrap...
echo.

node "scripts\bootstrap-and-start.js"
set "EXIT_CODE=%errorlevel%"

echo.
if not "%EXIT_CODE%"=="0" (
  echo ----------------------------------------
  echo Start failed, exit code: %EXIT_CODE%
  echo.
  echo Try manually:
  echo   1. npm install
  echo   2. node app.js
  echo ----------------------------------------
)

pause
exit /b %EXIT_CODE%
