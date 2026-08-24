@echo off
chcp 65001 >nul
title Pechincha - Rodar App
REM ============================================================
REM  PECHINCHA - RODAR O APP (use sempre que quiser ver o app)
REM  Abre o site do Pechincha no navegador.
REM  Para fechar: volte nesta janela e pressione Ctrl + C
REM ============================================================
cd /d "%~dp0"
set "ROOT=%CD%"

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo  [AVISO] Node.js nao encontrado.
  echo  Rode PRIMEIRO o INSTALAR-APP.bat
  pause
  exit /b 1
)

echo.
echo  Abrindo o Pechincha no navegador...
echo  (Quando aparecer "Ready", abra: http://localhost:3000)
echo  Para PARAR: pressione Ctrl + C nesta janela.
echo.
start http://localhost:3000
call npm run dev
pause
