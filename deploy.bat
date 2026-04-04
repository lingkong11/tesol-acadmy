@echo off
chcp 65001 >nul
echo === TESOL Academy 一键部署脚本 ===
echo.

:: 1. 检查环境
where docker >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker 未安装，请先安装 Docker Desktop
    exit /b 1
)

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js 未安装
    exit /b 1
)

:: 2. 构建后端
echo [1/5] 构建后端...
cd server
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] 后端构建失败
    exit /b 1
)
cd ..

:: 3. 构建前端
echo [2/5] 构建前端...
cd client
call npx vite build
if %errorlevel% neq 0 (
    echo [ERROR] 前端构建失败
    exit /b 1
)
cd ..

:: 4. Docker 构建
echo [3/5] Docker Compose 构建...
docker compose build
if %errorlevel% neq 0 (
    echo [ERROR] Docker 构建失败
    exit /b 1
)

:: 5. 启动服务
echo [4/5] 启动 Docker 服务...
docker compose up -d
if %errorlevel% neq 0 (
    echo [ERROR] 启动失败
    exit /b 1
)

:: 6. 等待健康检查
echo [5/5] 等待服务就绪...
timeout /t 10 /nobreak >nul

echo.
echo === 部署完成 ===
echo 前端: http://localhost
echo 后端: http://localhost:3001
echo 管理后台: http://localhost/admin
echo.
echo 测试账号: test@tesol.com / 123456
echo.
echo 常用命令:
echo   docker compose logs -f        查看日志
echo   docker compose down           停止服务
echo   docker compose restart backend 重启后端
