@echo off
setlocal
pushd "%~dp0" || exit /b 1

if not exist ".env" (
    echo Missing .env. See docs\deploy.md for initial setup.
    goto :failed
)

docker info --format "{{.ServerVersion}}" >nul 2>&1
if errorlevel 1 (
    echo Starting Docker Desktop...
    docker desktop start --timeout 120
    if errorlevel 1 goto :failed
)

docker compose up -d --wait --wait-timeout 180 api worker
if errorlevel 1 goto :failed

set "webAddress="
for /f "delims=" %%A in ('docker compose port api 3000') do set "webAddress=%%A"
if not defined webAddress goto :failed
if "%webAddress:~0,8%"=="0.0.0.0:" set "webAddress=127.0.0.1:%webAddress:~8%"
if "%webAddress:~0,5%"=="[::]:" set "webAddress=[::1]:%webAddress:~5%"

curl.exe --noproxy "*" --fail --silent --show-error --retry 6 --retry-all-errors --retry-max-time 20 --max-time 5 "http://%webAddress%/api/health" >nul
if errorlevel 1 (
    echo The published web address did not pass the health check: http://%webAddress%/
    goto :failed
)

echo GameHot is ready at http://%webAddress%/
popd
exit /b 0

:failed
echo GameHot startup failed. Review the errors above or run docker compose logs --tail 50.
pause
popd
exit /b 1
