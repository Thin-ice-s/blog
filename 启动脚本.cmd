@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"
title 论坛一键启动

echo.
echo =========================================
echo   论坛一键启动
echo   自动处理: 依赖 / 配置 / 端口 / MySQL / 启动
echo =========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js
  echo 请安装 Node.js LTS: https://nodejs.org/
  echo 安装完成后重新双击本脚本。
  echo.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 npm，请重新安装 Node.js
  echo.
  pause
  exit /b 1
)

REM 交给 Node 一体化启动器处理所有问题
node "scripts\bootstrap-and-start.js"
set "EXIT_CODE=%errorlevel%"

echo.
if not "%EXIT_CODE%"=="0" (
  echo ----------------------------------------
  echo 启动未成功，退出码: %EXIT_CODE%
  echo 也可双击运行: 诊断启动问题.cmd
  echo ----------------------------------------
  pause
  exit /b %EXIT_CODE%
)

pause
exit /b 0
