@echo off
chcp 65001 >nul
REM ═══════════════════════════════════════════════════════════
REM  PECHINCHA — INSTALADOR DE AGENDAMENTO AUTOMÁTICO (Windows)
REM  Roda 1x: cria 2 tarefas que geram vídeos e postam no
REM  Telegram todos os dias às 08:00 e 18:00, sem você fazer nada.
REM ═══════════════════════════════════════════════════════════
cd /d "%~dp0.."
set DIR=%CD%
echo.
echo  Instalando agendamento do Pechincha em: %DIR%
echo.

REM Verifica Python
where python >nul 2>nul
if errorlevel 1 (
  echo  [ERRO] Python nao encontrado. Instale em https://www.python.org
  echo  (marque a opcao "Add Python to PATH" durante a instalacao)
  pause
  exit /b 1
)

REM Cria a tarefa que gera vídeos (08:00)
schtasks /Create /F /TN "Pechincha-GerarVideos" /TR "\"%DIR%\scripts\rodar_diario.bat\"" /SC DAILY /ST 08:00 >nul 2>nul
if errorlevel 1 (
  echo  [AVISO] Nao consegui criar a tarefa. Tente abrir o Prompt como Administrador.
) else (
  echo  [OK] Tarefa "Pechincha-GerarVideos" criada para 08:00 (gera + posta).
)

echo.
echo  Para mudar horarios ou conferir: digite "taskschd.msc" no Iniciar
echo  e procure por Pechincha.
echo.
pause
