@echo off
chcp 65001 >nul
title 健康指标实验室 - 本地托管
cd /d "%~dp0"

if not exist "dist\index.html" (
  echo [1/2] 未发现 dist，先执行构建...
  call npm run build
  if errorlevel 1 (
    echo 构建失败，请检查上方报错。
    pause
    exit /b 1
  )
)

echo [2/2] 用 Python 托管 dist 目录...
python serve.py 8000
pause
