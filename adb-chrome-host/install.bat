@echo off
chcp 65001 >nul
echo =======================================
echo ADB Chrome Host Installer
echo =======================================
echo.
echo This program will register the Native Messaging Host
echo.

:: Get current directory
set "HOST_DIR=%~dp0"
set "HOST_DIR=%HOST_DIR:~0,-1%"

echo Host Directory: %HOST_DIR%
echo.

echo Please enter your Chrome Extension ID
echo (You can find it at chrome://extensions/ page)
echo.
set /p EXTENSION_ID="Extension ID: "

if "%EXTENSION_ID%"=="" (
    echo Error: Extension ID cannot be empty
    pause
    exit /b 1
)

echo.
echo Configuring...
echo.

:: Create manifest.json file
echo { > "%HOST_DIR%\manifest.json"
echo   "name": "com.example.adb_host", >> "%HOST_DIR%\manifest.json"
echo   "description": "ADB Controller Host", >> "%HOST_DIR%\manifest.json"
echo   "path": "%HOST_DIR:\=\\%\\run_host.bat", >> "%HOST_DIR%\manifest.json"
echo   "type": "stdio", >> "%HOST_DIR%\manifest.json"
echo   "allowed_origins": ["chrome-extension://%EXTENSION_ID%/"] >> "%HOST_DIR%\manifest.json"
echo } >> "%HOST_DIR%\manifest.json"

echo Created manifest.json
echo.

:: Register to registry (current user)
echo Registering to registry...
reg add "HKEY_CURRENT_USER\Software\Google\Chrome\NativeMessagingHosts\com.example.adb_host" /ve /t REG_SZ /d "%HOST_DIR%\manifest.json" /f

if %errorlevel% neq 0 (
    echo Error: Failed to write to registry
    pause
    exit /b 1
)

echo.
echo =======================================
echo Installation Successful!
echo =======================================
echo.
echo Extension ID: %EXTENSION_ID%
echo Host Path: %HOST_DIR%
echo.
echo Please refresh or reload the Chrome extension
echo.
pause
