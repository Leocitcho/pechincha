@echo off
chcp 65001 >nul
title Pechincha - Iniciando app
cd /d "%~dp0"
echo.
echo ============================================
echo   PECHINCHA - Iniciando servidor local
echo ============================================
echo.
echo Instalando dependencias (so na primeira vez)...
call npm install
echo.
echo Iniciando o app...
echo Acesse: http://localhost:3000
echo.
call npm run dev
pause
