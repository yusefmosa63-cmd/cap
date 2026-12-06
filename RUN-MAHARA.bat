@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20.9 or later is required.
  echo Install Node.js, then run this file again.
  pause
  exit /b 1
)
for /f "tokens=1 delims=v" %%V in ('node -v') do set NODE_VERSION=%%V
echo MAHARA setup - Node.js %NODE_VERSION%
if not exist node_modules (
  echo Installing required packages. This step needs an internet connection...
  call npm install
  if errorlevel 1 (
    echo Package installation failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Starting MAHARA at http://localhost:3000
call npm run dev
pause
