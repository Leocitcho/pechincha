@echo off
chcp 65001 >nul
title Pechincha - Gerar Videos
REM ============================================================
REM  PECHINCHA - GERAR VIDEOS (use todo dia, 2 cliques)
REM  Gera 3 videos de achadinhos (R$15 a R$90) e deixa
REM  prontos na pasta videos\ para voce postar.
REM ============================================================
cd /d "%~dp0"
set "ROOT=%CD%"

REM usa os caminhos salvos pelo instalador
set "PYTHON_CMD="
if exist "%ROOT%\caminhos.txt" (
  for /f "usebackq delims=" %%l in ("%ROOT%\caminhos.txt") do set "%%l"
)
if "%PYTHON_CMD%"=="" set "PYTHON_CMD=python"

REM verifica se o python existe
"%PYTHON_CMD%" --version >nul 2>nul
if errorlevel 1 (
  echo.
  echo  [AVISO] Python nao encontrado.
  echo  Voce precisa rodar PRIMEIRO o arquivo:
  echo     INSTALAR-1X.bat   (clique 2x nele e espere terminar)
  echo.
  pause
  exit /b 1
)

echo.
echo  Gerando 3 videos de achadinhos (R$15 a R$90)...
echo.

"%PYTHON_CMD%" "%ROOT%\scripts\gerar_agora.py"
if errorlevel 1 (
  echo.
  echo  [ERRO] Algo falhou ao gerar. Mande um print desta janela
  echo  para a gente resolver rapidinho.
  pause
  exit /b 1
)

echo.
echo  ============================================
echo    PRONTO! Seus videos estao na pasta:
echo    %ROOT%\videos
echo  ============================================
echo.
echo  Pegue os arquivos .mp4 e poste onde quiser.
echo.
pause
