@echo off
chcp 65001 >nul
title Pechincha - Agendar Rotina
REM ============================================================
REM  PECHINCHA - AGENDAR ROTINA AUTOMATICA (roda 1x so)
REM  Cria tarefa que gera + posta videos todo dia as 08:00 e 18:00
REM  (para automatizar o Telegram, preencha o .env antes)
REM ============================================================
cd /d "%~dp0"
set "ROOT=%CD%"
echo.
echo  Vou agendar a rotina diaria (gera 3 videos 2x ao dia).
echo.
echo  IMPORTANTE: para postar SOZINHO no Telegram, crie o bot
echo  e canal (veja AUTOMACAO-VIDEOS.md) e preencha o .env
echo  com o token. Sem isso, os videos so ficam prontos na
echo  pasta videos\ (voce posta na mao).
echo.
schtasks /Create /F /TN "Pechincha-Diario" /TR "\"%ROOT%\scripts\rodar_diario.bat\"" /SC DAILY /ST 08:00 >nul 2>nul
schtasks /Create /F /TN "Pechincha-Diario-Noite" /TR "\"%ROOT%\scripts\rodar_diario.bat\"" /SC DAILY /ST 18:00 >nul 2>nul
echo.
echo  [OK] Agendado: todo dia as 08:00 e 18:00.
echo  Lembrete: o PC precisa estar ligado nesses horarios.
echo  Para mudar horarios: tecle Win+R, digite taskschd.msc
echo.
pause
