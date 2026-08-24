@echo off
chcp 65001 >nul
REM ============================================================
REM  ROTINA DIARIA AUTOMATICA DO PECHINCHA
REM  1) Gera 3 videos novos 2) Posta no Telegram (se configurado)
REM ============================================================
cd /d "%~dp0.."
set "ROOT=%CD%"
set "LOG=%ROOT%\videos\diario.log"
if not exist "%ROOT%\videos" mkdir "%ROOT%\videos"

if exist "%ROOT%\caminhos.txt" (
  for /f "usebackq delims=" %%l in ("%ROOT%\caminhos.txt") do set "%%l"
)
if "%PYTHON_CMD%"=="" set "PYTHON_CMD=python"

echo [%date% %time%] Inicio da rotina >> "%LOG%"
"%PYTHON_CMD%" "%ROOT%\scripts\gerar_agora.py" >> "%LOG%" 2>&1
if exist "%ROOT%\.env" (
  "%PYTHON_CMD%" "%ROOT%\scripts\postar_telegram.py" --pasta "%ROOT%\videos" >> "%LOG%" 2>&1
)
echo [%date% %time%] Rotina concluida >> "%LOG%"
