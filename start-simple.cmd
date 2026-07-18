@echo off
cd /d "%~dp0"
call npm install --no-fund --no-audit
node app.js
pause
