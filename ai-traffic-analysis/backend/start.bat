@echo off
setlocal EnableExtensions EnableDelayedExpansion

echo ========================================
echo AI Traffic Analysis - Backend Startup
echo ========================================
echo.

set "TARGET_PY=3.12"
set "PYTHON_CMD="

where py >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    py -%TARGET_PY% --version >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PYTHON_CMD=py -%TARGET_PY%"
    )
)

if not defined PYTHON_CMD (
    where python >nul 2>nul
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Python is not installed.
        echo Please install Python %TARGET_PY% and run this script again.
        pause
        exit /b 1
    )
    for /f %%v in ('python -c "import sys; print(f\"{sys.version_info.major}.{sys.version_info.minor}\")"') do set "SYSTEM_PY=%%v"
    for /f "tokens=1,2 delims=." %%a in ("!SYSTEM_PY!") do (
        set "SYS_MAJOR=%%a"
        set "SYS_MINOR=%%b"
    )
    if "!SYS_MAJOR!"=="3" if !SYS_MINOR! GEQ 13 (
        echo [ERROR] Python !SYSTEM_PY! is too new for this project setup.
        echo Install Python 3.10-3.12 and run this script again.
        pause
        exit /b 1
    )
    echo [WARNING] Python %TARGET_PY% was not found via the py launcher.
    echo Using system Python !SYSTEM_PY!.
    set "PYTHON_CMD=python"
)

if not exist "venv\Scripts\python.exe" (
    echo Creating virtual environment...
    call !PYTHON_CMD! -m venv venv
    if !ERRORLEVEL! NEQ 0 (
        echo [ERROR] Failed to create virtual environment.
        pause
        exit /b 1
    )
) else (
    for /f %%v in ('venv\Scripts\python -c "import sys; print(f\"{sys.version_info.major}.{sys.version_info.minor}\")"') do set "VENV_PY=%%v"
    if "!PYTHON_CMD!"=="py -%TARGET_PY%" if not "!VENV_PY!"=="%TARGET_PY%" (
        set "BACKUP_NAME=venv_incompatible_!VENV_PY!_%RANDOM%"
        echo Existing venv uses Python !VENV_PY!, which is incompatible with this project.
        echo Backing up venv to !BACKUP_NAME! and recreating with Python %TARGET_PY%...
        ren "venv" "!BACKUP_NAME!"
        call !PYTHON_CMD! -m venv venv
        if !ERRORLEVEL! NEQ 0 (
            echo [ERROR] Failed to recreate virtual environment.
            pause
            exit /b 1
        )
    )
)

echo.
echo Installing backend dependencies...
call venv\Scripts\python -m pip install --upgrade pip
if !ERRORLEVEL! NEQ 0 (
    echo [ERROR] Failed to upgrade pip.
    pause
    exit /b 1
)

call venv\Scripts\python -m pip install -r requirements.txt
if !ERRORLEVEL! NEQ 0 (
    echo [ERROR] Failed to install dependencies.
    pause
    exit /b 1
)

echo.
echo Starting FastAPI server on http://localhost:8000
call venv\Scripts\python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
