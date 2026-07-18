@echo off
chcp 65001 >nul
echo ========================================
echo  清理旧帖子 + 创建积木式测试帖子
echo ========================================
echo.

cd /d "%~dp0"

REM 设置数据库参数
set DB_USER=root
set DB_PASS=123456
set DB_NAME=forum

REM 检查 node 是否可用
where node >nul 2>&1
if %ERRORLEVEL% neq 0 (
  echo [错误] 未找到 Node.js，请先安装 Node.js
  pause
  exit /b 1
)

REM 确保依赖安装
echo [1/3] 检查依赖...
if not exist "node_modules\mysql2" (
  echo 安装 mysql2 依赖...
  call npm install mysql2 --save
)

echo [2/3] 执行种子脚本...
echo.
node scripts/seed-test-posts.js

if %ERRORLEVEL% equ 0 (
  echo.
  echo [3/3] 完成！
  echo 请重启服务器后刷新页面查看效果
  echo.
  echo 提示: 按 Ctrl+C 停掉服务器后，再运行 npm start
) else (
  echo.
  echo [错误] 脚本执行失败，请检查数据库配置
  echo.
  echo 数据库配置参考:
  echo   DB_HOST=localhost
  echo   DB_USER=root
  echo   DB_PASSWORD=123456
  echo   DB_NAME=forum
  echo.
  echo 如需修改，请编辑 .env 文件
)

pause
