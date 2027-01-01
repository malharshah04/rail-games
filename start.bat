@echo off
rem Starts a local web server and opens the rail games entry page.
cd /d "%~dp0"
where py >nul 2>nul && (set "PY=py") || (set "PY=python")
start "" http://localhost:8000/
%PY% -m http.server 8000
if errorlevel 1 (
  echo.
  echo Python was not found or port 8000 is busy. Install Python from https://www.python.org/downloads/ and try again.
  pause
)
