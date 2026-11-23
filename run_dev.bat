@echo off
title ScholarSetu AI Launcher
echo ===================================================
echo   Starting ScholarSetu AI Development Servers...
echo ===================================================

echo [1/2] Launching FastAPI Backend on http://127.0.0.1:8000 ...
start "ScholarSetu AI Backend (Uvicorn)" cmd /k "cd /d C:\scholarship && python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

echo [2/2] Launching Vite Frontend on http://localhost:5173 ...
start "ScholarSetu AI Frontend (Vite)" cmd /k "cd /d C:\scholarship\frontend && npm run dev"

echo.
echo ===================================================
echo   Servers are launching in separate windows!
echo   Frontend : http://localhost:5173
echo   Backend  : http://127.0.0.1:8000/docs
echo ===================================================
pause
