@echo off
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  py -3.12 -m venv .venv
  if errorlevel 1 goto fail
)
.venv\Scripts\python.exe -m pip install -r requirements.txt
if errorlevel 1 goto fail
.venv\Scripts\python.exe show_metrics.py
if errorlevel 1 goto fail
.venv\Scripts\python.exe predict.py --input examples\patient.json
if errorlevel 1 goto fail
pause
exit /b 0
:fail
echo Setup or demo failed. Read the error above and START_HERE.md.
pause
exit /b 1
