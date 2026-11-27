@echo off
echo ==========================================================
echo        Stopping ForensicAI Full Stack Platform
echo ==========================================================
echo.
echo Stopping services on ports 3000, 3001, 8000, 8001, 8002...

for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000 "') do (
    taskkill /F /PID %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3001 "') do (
    taskkill /F /PID %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 "') do (
    taskkill /F /PID %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8001 "') do (
    taskkill /F /PID %%a 2>nul
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8002 "') do (
    taskkill /F /PID %%a 2>nul
)

echo Services stopped.
pause
