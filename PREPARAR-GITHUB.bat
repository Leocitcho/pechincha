@echo off
chcp 65001 >nul
title Pechincha - Preparar para o GitHub
REM ============================================================
REM  PECHINCHA - PREPARAR PACOTE P/ GITHUB (rode 1x no notebook)
REM  Copia APENAS os arquivos necessarios para a pasta
REM  "PARA-SUBIR-GITHUB" - e essa pasta que voce sobe pro
REM  GitHub para ativar a automacao na nuvem.
REM ============================================================
cd /d "%~dp0"
set "ROOT=%CD%"
set "DEST=%ROOT%\PARA-SUBIR-GITHUB"

if exist "%DEST%" rmdir /s /q "%DEST%"
mkdir "%DEST%"
mkdir "%DEST%\scripts"
mkdir "%DEST%\public\products"
mkdir "%DEST%\.github\workflows"

echo Copiando os arquivos necessarios...
copy /Y "%ROOT%\catalog.json" "%DEST%\" >nul
copy /Y "%ROOT%\requirements.txt" "%DEST%\" >nul
copy /Y "%ROOT%\scripts\gerar_agora.py" "%DEST%\scripts\" >nul
copy /Y "%ROOT%\scripts\gerar_videos_estilos.py" "%DEST%\scripts\" >nul
copy /Y "%ROOT%\scripts\postar_telegram.py" "%DEST%\scripts\" >nul
copy /Y "%ROOT%\scripts\rotacionar_catalogo.py" "%DEST%\scripts\" >nul
copy /Y "%ROOT%\scripts\importar_produtos_reais.py" "%DEST%\scripts\" >nul
copy /Y "%ROOT%\.github\workflows\diario.yml" "%DEST%\.github\workflows\" >nul

echo Copiando as fotos dos produtos (24 imagens)...
copy /Y "%ROOT%\public\products\*.jpg" "%DEST%\public\products\" >nul

echo.
echo  ============================================
echo    PACOTE PRONTO!
echo    Pasta: %DEST%
echo  ============================================
echo.
echo  Agora voce sobe essa pasta pro GitHub (veja
echo  o guia em AUTOMACAO-VIDEOS.md, secao NUVEM).
echo.
echo  IMPORTANTE - secrets novos para a rotacao do catalogo:
echo    NEXT_PUBLIC_SUPABASE_URL
echo    NEXT_PUBLIC_SUPABASE_ANON_KEY
echo  (pegue no Supabase: Settings - API. Veja o guia.)
echo.
pause
