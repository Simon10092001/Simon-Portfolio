@echo off
REM ============================================================
REM  Simon Selvam — Firebase deploy (Windows)
REM  Double-click this file or run from a terminal.
REM ============================================================

cd /d "%~dp0"

echo.
echo === Firebase deploy ===========================================
echo Folder: %CD%
echo.

REM Make sure firebase CLI is reachable (falls back to npx if not).
where firebase >nul 2>nul
if %ERRORLEVEL%==0 (
  set FB=firebase
) else (
  echo Firebase CLI not found globally - using "npx firebase-tools".
  set FB=npx --yes firebase-tools
)

echo.
echo Step 1/2  Verifying you are signed in...
%FB% projects:list >nul 2>nul
if not %ERRORLEVEL%==0 (
  echo You are not signed in. Opening browser sign-in...
  %FB% login
  if not %ERRORLEVEL%==0 (
    echo Sign-in failed. Aborting.
    pause
    exit /b 1
  )
)

echo.
echo Step 2/2  Deploying to Firebase Hosting...
%FB% deploy --only hosting
if not %ERRORLEVEL%==0 (
  echo.
  echo Deploy failed. Check the messages above.
  pause
  exit /b 1
)

echo.
echo === Done. ====================================================
echo Your site is live on the URL printed above.
pause
