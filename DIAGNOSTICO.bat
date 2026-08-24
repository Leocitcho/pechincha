@echo off
chcp 65001 >nul
title Pechincha - Diagnostico
REM ============================================================
REM  PECHINCHA - DIAGNOSTICO (use quando algo der errado)
REM  Mostra o que esta instalado e o que falta. Rode e mande
REM  um print desta janela para a gente resolver rapido.
REM ============================================================
cd /d "%~dp0"
set "ROOT=%CD%"
echo.
echo  ============================================
echo    DIAGNOSTICO DO PECHINCHA
echo  ============================================
echo.
echo  Pasta do projeto: %ROOT%
echo.

set "PYTHON_CMD="
if exist "%ROOT%\caminhos.txt" (
  echo  [OK] caminhos.txt encontrado. Conteudo:
  type "%ROOT%\caminhos.txt"
  for /f "usebackq delims=" %%l in ("%ROOT%\caminhos.txt") do set "%%l"
  echo.
) else (
  echo  [FALTA] O arquivo caminhos.txt NAO existe.
  echo  Isso significa que o INSTALAR-1X.bat ainda nao rodou
  echo  ou falhou. Rode ele primeiro (2 cliques) e espere
  echo  aparecer "INSTALACAO CONCLUIDA".
  echo.
)
if "%PYTHON_CMD%"=="" set "PYTHON_CMD=python"

echo  Testando Python...
"%PYTHON_CMD%" --version 2>&1
echo.

echo  Testando bibliotecas...
"%PYTHON_CMD%" -c "import PIL; print('Pillow OK')" 2>&1
"%PYTHON_CMD%" -c "import imageio; print('imageio OK')" 2>&1
"%PYTHON_CMD%" -c "import imageio_ffmpeg; print('imageio_ffmpeg OK')" 2>&1
echo.

echo  Testando o catalog.json...
if exist "%ROOT%\catalog.json" (
  echo  catalog.json existe. OK
) else (
  echo  [FALTA] catalog.json nao encontrado!
)
echo.

echo  Tente gerar 1 video de teste...
"%PYTHON_CMD%" "%ROOT%\scripts\testar.py" 2>&1
echo.

echo  ============================================
echo    FIM DO DIAGNOSTICO. Mande um print desta
echo    janela para a gente ver o que falta.
echo  ============================================
pause
