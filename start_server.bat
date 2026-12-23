@echo off
title Civil MCQ Practice Server (Offline Local Host)
cd /d "%~dp0"

set PORT=8000

echo ============================================================
echo   Civil MCQ Practice ^& Mock Test - Local Web Server
echo ============================================================
echo.

REM Detect Python executable
where python >nul 2>nul
if %errorlevel%==0 (
    set PY=python
) else (
    where py >nul 2>nul
    if %errorlevel%==0 (
        set PY=py
    ) else (
        echo [ERROR] Python 3 is not installed or not in PATH.
        echo Install Python 3 from https://www.python.org/downloads/
        echo Make sure to check "Add Python to PATH" during setup.
        pause
        exit /b 1
    )
)

echo [1] Laptop URL:
echo     http://localhost:%PORT%
echo.
echo [2] Android Phone URL (same Wi-Fi network):
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    for /f "tokens=1" %%b in ("%%a") do (
        echo     http://%%b:%PORT%
    )
)
echo.
echo [NOTE] Keep this window open while studying.
echo        Press Ctrl+C to stop the server.
echo        If Android cannot connect, allow port %PORT% in Windows Firewall
echo        (Private network) - see HOSTING_GUIDE.md for the exact command.
echo ============================================================
echo.

start "" "http://localhost:%PORT%"
%PY% -m http.server %PORT% --bind 0.0.0.0

pause
