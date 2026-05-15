@echo off
REM LamarSaya Deployment Script for Windows
REM Usage: deploy.bat "commit message"

echo ================================
echo LamarSaya Deployment Script
echo ================================

if "%~1"=="" (
    echo Error: Commit message required
    echo Usage: deploy.bat "your commit message"
    exit /b 1
)

set COMMIT_MSG=%~1

echo.
echo Adding all files...
git add .

echo.
echo Committing changes...
git commit -m "%COMMIT_MSG%"

if errorlevel 1 (
    echo Warning: No changes to commit or commit failed
    exit /b 1
)

echo.
echo Pushing to GitHub...
git push origin main

if errorlevel 1 (
    echo.
    echo Push failed. Please check your connection and credentials.
    exit /b 1
)

echo.
echo ================================
echo Deployment successful!
echo ================================
echo.
echo Your site will be live at:
echo https://inantwm.github.io/Lamarsaya/
echo.
echo Please wait 1-2 minutes for GitHub Pages to update
echo.
pause
