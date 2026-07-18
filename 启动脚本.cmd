@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo =========================================
  启动 Node.js 论坛...
echo =========================================

npm start

if %errorlevel% neq 0 (
  echo.
  echo [错误] 启动失败，错误代码: %errorlevel%
  echo 可能原因: 端口被占用、Node.js 未安装、或依赖未安装
  echo.
)
pause