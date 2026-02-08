@echo off
echo ========================================
echo   BugTracker Startup Diagnostic
echo ========================================
echo.

cd /d "%~dp0"

echo [1] Checking if Backend is running...
powershell -Command "if (Test-NetConnection -ComputerName localhost -Port 8080 -InformationLevel Quiet) { Write-Host '   Backend is RUNNING on port 8080' -ForegroundColor Green } else { Write-Host '   Backend is NOT running on port 8080' -ForegroundColor Red }"
echo.

echo [2] Checking if Frontend is running...
powershell -Command "if (Test-NetConnection -ComputerName localhost -Port 5173 -InformationLevel Quiet) { Write-Host '   Frontend is RUNNING on port 5173' -ForegroundColor Green } else { Write-Host '   Frontend is NOT running on port 5173' -ForegroundColor Red }"
echo.

echo [3] Checking MySQL...
powershell -Command "if (Test-NetConnection -ComputerName localhost -Port 3306 -InformationLevel Quiet) { Write-Host '   MySQL is RUNNING on port 3306' -ForegroundColor Green } else { Write-Host '   MySQL is NOT running on port 3306' -ForegroundColor Red; Write-Host '   ERROR: Start MySQL first!' -ForegroundColor Yellow }"
echo.

echo ========================================
echo   INSTRUCTIONS
echo ========================================
echo.
echo If Backend is NOT running:
echo   1. Open IntelliJ IDEA
echo   2. Open project: bugtracker-backend
echo   3. Navigate to: src/main/java/com/bugtracker/BugTrackerApplication.java
echo   4. Right-click -^> Run 'BugTrackerApplication.main()'
echo   5. Wait for: "Started BugTrackerApplication"
echo.
echo If Frontend is NOT running:
echo   1. Open PowerShell
echo   2. Run: cd C:\Users\91822\OneDrive\Desktop\bugtracker\bugtracker-frontend
echo   3. Run: npm install (first time only)
echo   4. Run: npm run dev
echo   5. Open browser: http://localhost:5173
echo.
echo Both services MUST be running for the application to work!
echo.
pause
