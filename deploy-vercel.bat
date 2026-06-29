@echo off
REM ============================================================
REM  Simon Selvam - Vercel deploy (Windows)
REM  This file lives in _deploy/ — we cd one level UP first
REM  so the deploy runs from the project root (where
REM  vercel.json + index.html live).
REM ============================================================

cd /d "%~dp0\.."

echo.
echo === Vercel deploy ============================================
echo Folder: %CD%
echo.

REM Use installed vercel if available, otherwise npx
where vercel >nul 2>nul
if %ERRORLEVEL%==0 (
  set VC=vercel
) else (
  echo Vercel CLI not found globally - using "npx vercel".
  set VC=npx --yes vercel
)

echo.
echo Step 1/2  Verifying you are signed in...
%VC% whoami >nul 2>nul
if not %ERRORLEVEL%==0 (
  echo You are not signed in. Opening browser sign-in...
  %VC% login
  if not %ERRORLEVEL%==0 (
    echo Sign-in failed. Aborting.
    pause
    exit /b 1
  )
)

echo.
echo Step 2/2  Deploying to Vercel (production)...
%VC% --prod --yes
if not %ERRORLEVEL%==0 (
  echo.
  echo Deploy failed. Check the messages above.
  pause
  exit /b 1
)

echo.
echo === Done. ====================================================
echo Your site URL is printed above (and copied to clipboard).
pause
