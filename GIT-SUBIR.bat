@echo off
chcp 65001 >nul
title Pechincha - GitHub
cd /d "%~dp0"

echo.
echo ============================================
echo   PECHINCHA - Subindo para o GitHub
echo ============================================
echo.

git --version >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Git nao encontrado!
    echo Instale em: https://git-scm.com/download/win
    pause
    exit /b 1
)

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
echo Quando pedir senha: use seu TOKEN do GitHub
echo (nao a senha normal - gere em github.com/settings/tokens)
echo.
git push -u origin main

if errorlevel 1 (
    echo.
    echo [ERRO] Tente rodar como Administrador
    echo ou verifique seu token do GitHub
    pause
    exit /b 1
)

echo.
echo ============================================
echo   SUCESSO! Acesse:
echo   https://github.com/Leocitcho/pechincha
echo ============================================
pause
