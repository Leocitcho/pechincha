@echo off
chcp 65001 >nul
title Pechincha - Instalador Automatico
REM ============================================================
REM  PECHINCHA - INSTALADOR AUTOMATICO (rode 1x so, 2 cliques)
REM
REM  METODO NOVO E CONFIRAVEL: baixa o Python "embeddable"
REM  (um zip pequeno que NAO INSTALA nada no PC - so extrai
REM  numa pasta local tools\python). Nao precisa de admin,
REM  nao precisa da Microsoft Store, nao depende de instalador.
REM ============================================================
cd /d "%~dp0"
set "ROOT=%CD%"
set "TOOLS=%ROOT%\tools"
set "PYDIR=%TOOLS%\python"
set "LOG=%ROOT%\instalacao.log"
set "FALHOU=0"

echo.
echo  ============================================
echo    PECHINCHA - Instalador (rode 1x so)
echo  ============================================
echo.
echo  Pasta: %ROOT%
echo.

if not exist "%TOOLS%" mkdir "%TOOLS%"
if not exist "%PYDIR%" mkdir "%PYDIR%"

REM ---------------- PASSO 1: descobrir Python ----------------
set "PYTHON_CMD="
if exist "%PYDIR%\python.exe" (
  set "PYTHON_CMD=%PYDIR%\python.exe"
  echo  [1/5] Python local encontrado em tools\python. OK
  goto :passo2
)

REM testa se o python do PC e real (o atalho falso da Store falha)
python --version >nul 2>nul
if %errorlevel%==0 (
  set "PYTHON_CMD=python"
  echo  [1/5] Python real encontrado no seu PC. OK
  goto :passo2
)

REM tenta o py launcher (instalado junto com o python)
py -3 --version >nul 2>nul
if %errorlevel%==0 (
  set "PYTHON_CMD=py -3"
  echo  [1/5] Python encontrado via 'py'. OK
  goto :passo2
)

REM -------- nao achou: baixa o Python embeddable (zip) --------
echo  [1/5] Baixando o Python embutido (zip pequeno, ~11 MB)...
powershell -NoProfile -Command "try { Invoke-WebRequest -Uri 'https://www.python.org/ftp/python/3.12.8/python-3.12.8-embed-amd64.zip' -OutFile '%TOOLS%\python-embed.zip' -UseBasicParsing; exit 0 } catch { Write-Output ('ERRO_DOWNLOAD: ' + $_.Exception.Message); exit 1 }" >> "%LOG%" 2>&1
if %errorlevel% neq 0 (
  echo.
  echo  ============================================
  echo    [ERRO] Nao consegui baixar o Python.
  echo    Motivo mais comum: sem internet ou rede lenta.
  echo  ============================================
  echo.
  echo  OPCAO FACIL: instale o Python manualmente:
  echo    1. Abra  https://www.python.org/downloads/
  echo    2. Baixe a versao 3.12 (botao amarelo)
  echo    3. INSTALE marcando a caixinha
  echo       "Add Python to PATH" (IMPORTANTE)
  echo    4. Depois rode o GERAR-VIDEOS.bat de novo
  echo.
  echo  Detalhes salvos em: instalacao.log
  pause
  exit /b 1
)
if not exist "%TOOLS%\python-embed.zip" (
  echo.
  echo  [ERRO] O download nao criou o arquivo. Veja instalacao.log
  pause
  exit /b 1
)

echo         Extraindo o Python (nao instala nada no PC)...
powershell -NoProfile -Command "Expand-Archive -Path '%TOOLS%\python-embed.zip' -DestinationPath '%PYDIR%' -Force" >> "%LOG%" 2>&1
if not exist "%PYDIR%\python.exe" (
  echo.
  echo  [ERRO] Falha ao extrair o Python. Veja instalacao.log
  pause
  exit /b 1
)

REM habilita o 'site' e o site-packages no python embutido
> "%PYDIR%\python312._pth" echo python312.zip
>> "%PYDIR%\python312._pth" echo .
>> "%PYDIR%\python312._pth" echo import site
>> "%PYDIR%\python312._pth" echo Lib\site-packages
set "PYTHON_CMD=%PYDIR%\python.exe"
echo  [1/5] Python embutido pronto em tools\python. OK

:passo2
echo  [2/5] Instalando o pip (gerenciador de bibliotecas)...
"%PYTHON_CMD%" -m pip --version >nul 2>nul
if %errorlevel% neq 0 (
  powershell -NoProfile -Command "Invoke-WebRequest -Uri 'https://bootstrap.pypa.io/get-pip.py' -OutFile '%PYDIR%\get-pip.py' -UseBasicParsing" >> "%LOG%" 2>&1
  "%PYTHON_CMD%" "%PYDIR%\get-pip.py" --no-warn-script-location >> "%LOG%" 2>&1
)
"%PYTHON_CMD%" -m pip --version >nul 2>nul
if %errorlevel% neq 0 (
  echo.
  echo  [ERRO] O pip nao instalou. Veja instalacao.log
  pause
  exit /b 1
)
echo         pip OK

echo  [3/5] Instalando as bibliotecas de video (Pillow, imageio)...
"%PYTHON_CMD%" -m pip install --quiet --disable-pip-version-check Pillow imageio imageio-ffmpeg numpy >> "%LOG%" 2>&1
if %errorlevel% neq 0 (
  echo.
  echo  [ERRO] Falha ao instalar as bibliotecas. Veja instalacao.log
  pause
  exit /b 1
)

echo  [4/5] Testando se tudo funciona...
"%PYTHON_CMD%" -c "import PIL, imageio, imageio_ffmpeg; print('OK')" > "%ROOT%\teste_import.txt" 2>&1
if errorlevel 1 (
  echo  [ERRO] Teste falhou. Veja teste_import.txt
  pause
  exit /b 1
)

echo  [5/5] Gerando 1 video de teste...
"%PYTHON_CMD%" "%ROOT%\scripts\testar.py" > "%ROOT%\teste_video.txt" 2>&1
if errorlevel 1 (
  echo  [ERRO] O video de teste falhou. Veja teste_video.txt
  pause
  exit /b 1
)

REM salva os caminhos p/ os outros .bat usarem
> "%ROOT%\caminhos.txt" echo PYTHON_CMD=%PYTHON_CMD%

echo.
echo  ============================================
echo    INSTALACAO CONCLUIDA COM SUCESSO!
echo    (1 video de teste ja foi gerado na pasta videos)
echo  ============================================
echo.
echo  Agora clique 2x em  GERAR-VIDEOS.bat
echo  sempre que quiser gerar mais videos.
echo.
pause
