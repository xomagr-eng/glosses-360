@echo off
chcp 65001 >nul
title ΓΛΩΣΣΕΣ 360°
rem Ξεκινά τον τοπικό server (PWA/offline) και ανοίγει τον browser.
start "ΓΛΩΣΣΕΣ 360° server" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
rem Μικρή αναμονή να σηκωθεί ο server
timeout /t 2 /nobreak >nul
start "" "http://localhost:8147/index.html"
exit
