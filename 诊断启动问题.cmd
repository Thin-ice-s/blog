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
if exist scripts\bootstrap-and-start.js (echo OK 一键启动器) else echo 缺少 bootstrap-and-start.js
if exist .env (echo OK .env) else echo 缺少 .env
if exist node_modules\express (echo OK node_modules) else echo 缺少依赖，一键启动会自动 npm install
echo.
echo [端口 3000]
netstat -ano | findstr /R /C:":3000 .*LISTENING"
if errorlevel 1 echo 端口 3000 当前空闲
echo.
echo [数据库配置 .env]
if exist .env findstr /B "DB_" .env
echo.
echo [语法检查]
node --check app.js
node --check scripts\bootstrap-and-start.js
echo.
echo 建议: 直接双击 启动脚本.cmd 进行一键启动
echo.
pause
