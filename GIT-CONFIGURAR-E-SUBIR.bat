@echo off
chcp 65001 >nul
title Pechincha - Configurar Git e Subir
cd /d "%~dp0"

echo.
echo ============================================
echo   PECHINCHA - Configurando Git e subindo
echo ============================================
echo.

git config --global user.email "leonardooliveira.sc@outlook.com"
git config --global user.name "Leocitcho"
echo [OK] Git configurado com seu usuario.
echo.

if not exist ".git" (
    echo Inicializando Git...
    git init
    git branch -M main
    git remote add origin https://github.com/Leocitcho/pechincha.git
) else (
    git remote set-url origin https://github.com/Leocitcho/pechincha.git
)

echo Adicionando arquivos...
git add .

echo Fazendo commit...
git commit -m "Pechincha v19 - projeto completo"

echo.
echo Enviando para o GitHub...
echo.
echo ATENCAO: quando pedir senha, NAO use sua senha normal.
echo Use um TOKEN. Para criar:
echo 1. Acesse: github.com/settings/tokens
echo 2. Generate new token classic
echo 3. Marque "repo"
echo 4. Clique Generate token
echo 5. Copie e cole aqui como senha
echo.
git push -u origin main

if errorlevel 1 (
    echo.
    echo [ERRO] Push falhou. Verifique o token.
    pause
    exit /b 1
)

echo.
echo ============================================
echo   SUCESSO!
echo   https://github.com/Leocitcho/pechincha
echo ============================================
pause
