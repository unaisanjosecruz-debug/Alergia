$ErrorActionPreference = 'Stop'

$projectRoot = $PSScriptRoot
$toolsRoot = Join-Path $env:LOCALAPPDATA 'AlergiaAndroidBuild'
$androidSdk = Join-Path $toolsRoot 'sdk'
$jdk = Get-ChildItem -LiteralPath $toolsRoot -Directory | Where-Object Name -Like 'jdk-*' | Select-Object -First 1
$gradle = Join-Path $toolsRoot 'gradle-8.7\bin\gradle.bat'

if (-not $jdk -or -not (Test-Path -LiteralPath $gradle)) {
    throw "Local build tools were not found in $toolsRoot. Install JDK 17 and Gradle 8.7 before building."
}
if (-not (Test-Path -LiteralPath (Join-Path $androidSdk 'platforms\android-35\android.jar'))) {
    throw "Android SDK platform 35 was not found in $androidSdk."
}

$env:JAVA_HOME = $jdk.FullName
$env:ANDROID_HOME = $androidSdk
$env:ANDROID_SDK_ROOT = $androidSdk
$env:PATH = "$($jdk.FullName)\bin;$env:PATH"

$webAssets = Join-Path $projectRoot 'android-app\app\src\main\assets\www'
New-Item -ItemType Directory -Force -Path (Join-Path $webAssets 'assets') | Out-Null
Copy-Item -Force (Join-Path $projectRoot 'index.html'), (Join-Path $projectRoot 'app.js'), (Join-Path $projectRoot 'styles.css'), (Join-Path $projectRoot 'manifest.json'), (Join-Path $projectRoot 'sw.js') $webAssets
Copy-Item -Force (Join-Path $projectRoot 'assets\icon.svg') (Join-Path $webAssets 'assets\icon.svg')

& $gradle --no-daemon -p (Join-Path $projectRoot 'android-app') assembleDebug
if ($LASTEXITCODE -ne 0) {
    throw "Android build failed with exit code $LASTEXITCODE."
}

$apk = Join-Path $projectRoot 'android-app\app\build\outputs\apk\debug\app-debug.apk'
Write-Output "APK ready: $apk"
