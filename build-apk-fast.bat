@echo off
setlocal EnableDelayedExpansion

echo === Guilda do Foco FAST APK (no clean / no full prebuild) ===
echo Use this for JS/Babel/Metro-only changes. First time or native deps: use build-apk.bat

set "ROOT=%~dp0"
set "ROOT=%ROOT:~0,-1%"
set "LINK=C:\pr"
set "BUILD_ROOT=%ROOT%"

if exist "%LINK%\package.json" (
  for /f "usebackq delims=" %%T in (`powershell -NoProfile -Command "(Get-Item -LiteralPath '%LINK%').Target"`) do set "LINK_TARGET=%%T"
  if /i "!LINK_TARGET!"=="%ROOT%" set "BUILD_ROOT=%LINK%"
)

if /i not "%BUILD_ROOT%"=="%LINK%" (
  if not exist "%LINK%" (
    mklink /J "%LINK%" "%ROOT%" >nul 2>&1
    if exist "%LINK%\package.json" set "BUILD_ROOT=%LINK%"
  )
)

if /i not "%BUILD_ROOT%"=="%LINK%" set "BUILD_ROOT=%ROOT%"

cd /d "%BUILD_ROOT%"
echo Building from: %BUILD_ROOT%
echo.

where java >nul 2>nul
if errorlevel 1 (
  if exist "C:\Program Files\Android\Android Studio\jbr" (
    set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
  )
  if defined JAVA_HOME set "PATH=!JAVA_HOME!\bin;!PATH!"
)

if not exist android\gradlew.bat (
  echo ERROR: android\ missing. Run build-apk.bat once first.
  exit /b 1
)

set "CI=1"
set "NODE_ENV=production"

set "ANDROID_SDK_ROOT="
if defined ANDROID_HOME if exist "%ANDROID_HOME%" set "ANDROID_SDK_ROOT=%ANDROID_HOME%"
if not defined ANDROID_SDK_ROOT if exist "%LOCALAPPDATA%\Android\Sdk" set "ANDROID_SDK_ROOT=%LOCALAPPDATA%\Android\Sdk"
if not defined ANDROID_SDK_ROOT (
  echo ERROR: Android SDK not found.
  exit /b 1
)
set "ANDROID_HOME=%ANDROID_SDK_ROOT%"
echo sdk.dir=%ANDROID_SDK_ROOT:\=\\%>android\local.properties

echo Bundling + assembleRelease (incremental)...
cd android
call gradlew.bat assembleRelease -x lintVitalAnalyzeRelease -x lintVitalReportRelease -x lintVitalRelease
set "GRADLE_ERR=!errorlevel!"
cd ..

if !GRADLE_ERR! neq 0 (
  echo ERROR: Gradle failed.
  exit /b 1
)

echo.
echo SUCCESS!
echo APK: %BUILD_ROOT%\android\app\build\outputs\apk\release\app-release.apk
echo Install: adb install -r android\app\build\outputs\apk\release\app-release.apk

endlocal
