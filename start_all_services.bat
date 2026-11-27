@echo off
echo ==========================================================
echo        Starting ForensicAI Full Stack Platform
echo ==========================================================
echo.

cd /d "%~dp0"

echo [1/5] Launching Express Server (Port 3001)...
start "ForensicAI - Express Server (Port 3001)" cmd /k "set INIT_DB=true && npx tsx server/index.ts"

echo [2/5] Launching Deepfake Detection API (Port 8000)...
start "ForensicAI - Deepfake API (Port 8000)" cmd /k "cd deepfake_api && python -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload"

echo [3/5] Launching Smart Case Assignment API (Port 8001)...
start "ForensicAI - Assignment API (Port 8001)" cmd /k "cd assignment_api && python -m uvicorn app:app --host 0.0.0.0 --port 8001 --reload"

echo [4/5] Launching Multi-Modal Biometric API (Port 8002)...
start "ForensicAI - Biometric API (Port 8002)" cmd /k "cd biometric_api && python -m uvicorn app:app --host 0.0.0.0 --port 8002 --reload"

echo [5/5] Launching Vite Frontend Dev Server (Port 3000)...
start "ForensicAI - Frontend (Port 3000)" cmd /k "pnpm dev"

echo.
echo ==========================================================
echo All services launched!
echo.
echo   Web UI:          http://localhost:3000
echo   Express API:     http://localhost:3001/api/health
echo   Deepfake API:    http://localhost:8000/docs
echo   Assignment API:  http://localhost:8001/docs
echo   Biometric API:   http://localhost:8002/docs
echo ==========================================================
pause
