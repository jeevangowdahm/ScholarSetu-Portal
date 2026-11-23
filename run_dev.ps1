# ScholarSetu AI - PowerShell Launcher
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  Starting ScholarSetu AI Development Servers...  " -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan

# Start FastAPI Backend in new window
Write-Host "[1/2] Starting FastAPI Backend on http://127.0.0.1:8000 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'C:\scholarship'; python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload"

# Start Vite Frontend in new window
Write-Host "[2/2] Starting Vite Frontend on http://localhost:5173 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'C:\scholarship\frontend'; npm run dev"

Write-Host ""
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  Both servers launched successfully!" -ForegroundColor Cyan
Write-Host "  - Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host "  - Backend:  http://127.0.0.1:8000/docs" -ForegroundColor Yellow
Write-Host "===================================================" -ForegroundColor Cyan
