@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"
title Forum Starter

echo.
echo =========================================
echo   Forum one-click starter
echo   auto: deps / env / port / mysql / start
echo =========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found.
  echo Install LTS from https://nodejs.org/
  echo Then run this script again.
  echo.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm not found. Reinstall Node.js.
  echo.
  pause
  exit /b 1
)

echo [OK] Node:
node -v
echo.

node "scripts\bootstrap-and-start.js"
set "EXIT_CODE=%errorlevel%"

echo.
if not "%EXIT_CODE%"=="0" (
  echo ----------------------------------------
  echo Start failed, exit code: %EXIT_CODE%
  echo Run diagnose.cmd for more info
  echo ----------------------------------------
)

pause
exit /b %EXIT_CODE%
