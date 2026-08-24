@echo off
chcp 65001 >nul
echo.
echo  ============================================
echo    TESTE - SE VOCE VE ESTA MENSAGEM, O
echo    ARQUIVO .BAT ESTA FUNCIONANDO NO SEU PC!
echo  ============================================
echo.
echo  Pasta atual:
cd
echo.
echo  Este arquivo esta na pasta: %~dp0
echo.
pause
