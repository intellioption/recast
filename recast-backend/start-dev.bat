@echo off
echo Starting ReCast in DEV mode...
echo.



echo [1/2] Starting Remotion render service...
echo       (first run bundles Remotion — takes ~30 seconds)
echo.

start "ReCast Remotion" cmd /k "cd /d ..\recast-video && node server.js"

echo Waiting for Remotion to initialize...
timeout /t 5 /nobreak > nul

echo.
echo [2/2] Starting Spring Boot...
echo.

gradlew.bat bootRun --args="--spring.profiles.active=dev"

pause
