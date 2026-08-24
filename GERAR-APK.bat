@echo off
chcp 65001 >nul
title Central de Ofertas - Gerar APK
echo ============================================
echo   CENTRAL DE OFERTAS - Gerar APK Android
echo ============================================
echo.
echo Verificando se estamos na pasta certa...
if not exist package.json (
  echo.
  echo [ERRO] Nao achei o arquivo package.json nesta pasta.
  echo Coloque este arquivo GERAR-APK.bat na pasta do projeto
  echo (a pasta que tem o package.json) e tente de novo.
  echo.
  pause
  exit /b 1
)
echo OK - pasta do projeto encontrada!
echo.
echo Passo 0 de 3: verificando MainActivity (evita app que nao abre)...
if not exist "android\app\src\main\java\com\pechincha\app\MainActivity.java" (
  mkdir "android\app\src\main\java\com\pechincha\app"
  echo package com.pechincha.app;> "android\app\src\main\java\com\pechincha\app\MainActivity.java"
  echo.>> "android\app\src\main\java\com\pechincha\app\MainActivity.java"
  echo import com.getcapacitor.BridgeActivity;>> "android\app\src\main\java\com\pechincha\app\MainActivity.java"
  echo.>> "android\app\src\main\java\com\pechincha\app\MainActivity.java"
  echo public class MainActivity extends BridgeActivity {}>> "android\app\src\main\java\com\pechincha\app\MainActivity.java"
  if exist "android\app\src\main\java\com\meuapp" rmdir /s /q "android\app\src\main\java\com\meuapp"
  echo   OK - MainActivity criada em com\pechincha\app
) else (
  if exist "android\app\src\main\java\com\meuapp" rmdir /s /q "android\app\src\main\java\com\meuapp"
  echo   OK - MainActivity ja no lugar certo
)
echo.
echo Passo 1 de 3: gerando o site (npm run build)...
echo (pode demorar um pouco)
call npm run build
if errorlevel 1 goto :erro
echo.
echo Passo 2 de 3: copiando o site para o projeto Android (cap sync)...
call npx cap sync android
if errorlevel 1 goto :erro
echo.
echo Passo 3 de 3: abrindo o Android Studio...
call npx cap open android
if errorlevel 1 goto :erro
echo.
echo ============================================
echo   Tudo certo! O Android Studio vai abrir.
echo   Clique no botao VERDE de play (Run) la dentro.
echo ============================================
pause
exit /b 0

:erro
echo.
echo ============================================
echo   [ERRO] Algo deu errado no passo acima.
echo   Copie a mensagem de erro e mande pra gente.
echo ============================================
pause
exit /b 1
