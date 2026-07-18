@echo off
chcp 65001 >nul
setlocal EnableExtensions
cd /d "%~dp0"

echo =========================================
echo   Node.js 论坛启动器
echo =========================================
echo.

REM ---- 1. Node / npm ----
where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 Node.js。
  echo 请先安装 Node.js LTS：https://nodejs.org/
  echo 安装后重新打开命令行，再运行本脚本。
  goto :fail
)
where npm >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 npm。
  goto :fail
)

for /f "tokens=*" %%i in ('node -v') do set NODE_VER=%%i
for /f "tokens=*" %%i in ('npm -v') do set NPM_VER=%%i
echo [OK] Node %NODE_VER% / npm %NPM_VER%

REM ---- 2. Dependencies ----
if not exist "node_modules\express" (
  echo.
  echo [提示] 依赖未安装，正在执行 npm install ...
  call npm install
  if errorlevel 1 (
    echo [错误] npm install 失败。请检查网络后重试。
    goto :fail
  )
) else (
  echo [OK] 依赖目录 node_modules 已存在
)

REM ---- 3. .env ----
if not exist ".env" (
  echo.
  echo [警告] 未找到 .env 配置文件。
  if exist ".env.example" (
    copy /Y ".env.example" ".env" >nul
    echo [OK] 已从 .env.example 复制生成 .env
    echo [重要] 请用记事本编辑 .env，把 DB_PASSWORD 改成你的 MySQL 密码！
    echo         当前默认值可能无法连接数据库。
    echo.
    notepad ".env"
  ) else (
    echo [错误] 也没有 .env.example，无法自动生成配置。
    goto :fail
  )
) else (
  echo [OK] 已找到 .env
)

REM ---- 4. Port 3000 ----
echo.
echo [检查] 端口 3000 是否被占用...
set "PORT_PID="
for /f "tokens=5" %%a in ('netstat -ano ^| findstr /R /C:":3000 .*LISTENING"') do (
  set "PORT_PID=%%a"
)
if defined PORT_PID (
  echo [警告] 端口 3000 已被进程 PID=%PORT_PID% 占用。
  echo         这是最常见的“无法启动”原因。
  echo.
  choice /C YN /M "是否结束该进程并继续启动"
  if errorlevel 2 (
    echo 已取消启动。你也可以手动执行：
    echo   npx kill-port 3000
    echo   或在任务管理器中结束占用 3000 的 node.exe
    goto :fail
  )
  taskkill /PID %PORT_PID% /F >nul 2>nul
  timeout /t 1 /nobreak >nul
  echo [OK] 已尝试释放端口 3000
) else (
  echo [OK] 端口 3000 空闲
)

REM ---- 5. MySQL quick hint ----
echo.
echo [提示] 请确认 MySQL 服务已启动，且 .env 中账号密码正确：
echo        DB_HOST / DB_USER / DB_PASSWORD / DB_NAME
echo        若页面提示“数据库尚未就绪”，请打开：
echo        http://localhost:3000/setup/database
echo.

REM ---- 6. Start ----
echo =========================================
echo   正在启动：npm start
echo   启动成功后访问 http://localhost:3000
echo   管理后台 http://localhost:3000/admin/app
echo   按 Ctrl+C 可停止服务
echo =========================================
echo.

call npm start
set "EXIT_CODE=%errorlevel%"

echo.
if not "%EXIT_CODE%"=="0" (
  echo [错误] 启动失败，退出码: %EXIT_CODE%
  echo.
  echo 常见原因与处理：
  echo  1^) 端口 3000 被占用
  echo     - 执行: npx kill-port 3000
  echo     - 或任务管理器结束多余的 node.exe
  echo  2^) MySQL 未启动 / 密码错误
  echo     - 启动 MySQL ^(XAMPP/宝塔/Windows 服务^)
  echo     - 检查 .env 里 DB_PASSWORD 是否正确
  echo     - 浏览器打开 http://localhost:3000/setup/database
  echo  3^) 依赖未装全
  echo     - 在本目录执行: npm install
  echo  4^) 查看详细日志
  echo     - 上方控制台输出的红色报错
  echo.
  goto :fail
)

goto :end

:fail
echo.
pause
exit /b 1

:end
echo.
pause
exit /b 0
