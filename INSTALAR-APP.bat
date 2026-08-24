@echo off
chcp 65001 >nul
title Pechincha - Instalar App (1x so)
REM ============================================================
REM  PECHINCHA - INSTALAR O APP NO SEU PC (rode 1x so)
REM  1) Verifica/avisa se falta o Node.js
REM  2) Instala as dependencias do projeto (npm install)
REM  Depois use o RODAR-APP.bat para abrir o app.
REM ============================================================
cd /d "%~dp0"
set "ROOT=%CD%"

echo.
echo  ============================================
echo    PECHINCHA - INSTALAR (1x so)
echo  ============================================
echo.

REM ---- verifica Node.js ----
where node >nul 2>nul
if %errorlevel% neq 0 (
  echo  [AVISO] Node.js nao encontrado no PC.
  echo.
  echo  O Node.js e OBRIGATORIO para rodar o app.
  echo  Vou abrir o site oficial para voce baixar:
  echo.
  echo  >> 1. Clique em "LTS" (o botao verde grande)
  echo  >> 2. Instale clicando sempre em Avancar/Next
  echo  >> 3. Feche e reabra esta janela depois
  echo.
  start https://nodejs.org
  echo  Apos instalar, feche e reabra o prompt,
  echo  depois rode este INSTALAR-APP.bat de novo.
  pause
  exit /b 1
)

echo  [1/2] Node.js encontrado:
node --version
echo.

echo  [2/2] Instalando as dependencias (pode demorar alguns minutos)...
call npm install
if %errorlevel% neq 0 (
  echo.
  echo  [ERRO] Falha no npm install.
  echo  Verifique sua internet e tente de novo.
  pause
  exit /b 1
)

echo.
echo  ============================================
echo    INSTALADO COM SUCESSO!
echo  ============================================
echo.
echo  Agora clique 2x em  RODAR-APP.bat
echo  para abrir o app no navegador.
echo.
pause
