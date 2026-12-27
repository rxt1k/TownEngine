@echo off
cd /d "%~dp0"
py -3.11 setup_voice.py
if errorlevel 1 echo Install Python 3.11 from python.org, then run this file again.
pause
