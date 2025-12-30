@echo off
echo ========================================
echo Support Ticket System - Project Setup
echo ========================================
echo.

REM Navigate to Desktop
cd /d "%USERPROFILE%\OneDrive\Desktop"

echo Creating project directories...
if not exist "support-ticket-backend" mkdir "support-ticket-backend"
if not exist "support-ticket-frontend" mkdir "support-ticket-frontend"

echo.
echo Copying Backend files...
xcopy /E /I /Y "New folder (2)\backend\*" "support-ticket-backend\"

echo.
echo Copying Frontend files...
xcopy /E /I /Y "New folder (2)\src" "support-ticket-frontend\src\"
xcopy /E /I /Y "New folder (2)\public" "support-ticket-frontend\public\"
copy /Y "New folder (2)\package.json" "support-ticket-frontend\"
copy /Y "New folder (2)\package-lock.json" "support-ticket-frontend\"
copy /Y "New folder (2)\vite.config.js" "support-ticket-frontend\"
copy /Y "New folder (2)\index.html" "support-ticket-frontend\"
copy /Y "New folder (2)\eslint.config.js" "support-ticket-frontend\"
copy /Y "New folder (2)\.gitignore" "support-ticket-frontend\"
copy /Y "New folder (2)\README.md" "support-ticket-frontend\" 2>nul

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Backend location: %USERPROFILE%\OneDrive\Desktop\support-ticket-backend
echo Frontend location: %USERPROFILE%\OneDrive\Desktop\support-ticket-frontend
echo.
echo Next steps:
echo 1. Backend: cd support-ticket-backend
echo    - python -m venv venv
echo    - venv\Scripts\activate
echo    - pip install -r requirements.txt
echo    - python init_db.py
echo    - uvicorn app.main:app --reload --port 8000
echo.
echo 2. Frontend: cd support-ticket-frontend
echo    - npm install
echo    - npm run dev
echo.
pause
