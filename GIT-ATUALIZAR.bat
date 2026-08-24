@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Atualizando GitHub...
git add .
git commit -m "update"
git push
echo Pronto!
pause
