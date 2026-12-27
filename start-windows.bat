@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 22 or later first. & pause & exit /b 1)
start "" /min cmd /c "timeout /t 3 /nobreak >nul & start http://127.0.0.1:4173"
node src/server.mjs
pause
