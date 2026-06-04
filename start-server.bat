@echo off
cd /d "%~dp0"
echo ----------------------------------------
echo TIEMBANGIAY backend - starting server...
echo ----------------------------------------
start "TIEMBANGIAY Backend" cmd /k "cd /d "%~dp0" && npm.cmd start"
exit /b
