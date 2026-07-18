@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ===== 环境诊断 =====
echo.
echo [Node]
where node 2>nul && node -v || echo 未安装 Node.js
where npm 2>nul && npm -v || echo 未安装 npm
echo.
echo [项目文件]
if exist app.js (echo OK app.js) else echo 缺少 app.js
if exist package.json (echo OK package.json) else echo 缺少 package.json
if exist .env (echo OK .env) else echo 缺少 .env  ^<-- 重要
if exist node_modules\express (echo OK node_modules) else echo 缺少 node_modules，请 npm install
echo.
echo [端口 3000]
netstat -ano | findstr /R /C:":3000 .*LISTENING"
if errorlevel 1 echo 端口 3000 当前空闲
echo.
echo [尝试读取 .env 数据库配置]
if exist .env (
  findstr /B "DB_" .env
)
echo.
echo [语法检查 app.js]
node --check app.js
echo.
pause
