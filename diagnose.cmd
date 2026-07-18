@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ===== Diagnose =====
echo.
echo [Node]
where node 2>nul && node -v || echo Node.js missing
where npm 2>nul && npm -v || echo npm missing
echo.
echo [Files]
if exist app.js (echo OK app.js) else echo MISSING app.js
if exist package.json (echo OK package.json) else echo MISSING package.json
if exist scripts\bootstrap-and-start.js (echo OK bootstrap) else echo MISSING bootstrap
if exist .env (echo OK .env) else echo MISSING .env
if exist node_modules\express (echo OK node_modules) else echo MISSING node_modules
echo.
echo [Port 3000]
netstat -ano | findstr ":3000"
if errorlevel 1 echo Port 3000 is free
echo.
echo [DB config]
if exist .env findstr /B "DB_" .env
echo.
echo [Syntax]
node --check app.js
node --check scripts\bootstrap-and-start.js
echo.
echo Tip: double-click start script or: npm run bootstrap
echo.
pause
