$ErrorActionPreference = 'Stop'

$toolsRoot = Join-Path $env:LOCALAPPDATA 'AlergiaAndroidBuild'
$adb = Join-Path $toolsRoot 'sdk\platform-tools\adb.exe'
$apk = Join-Path $PSScriptRoot 'android-app\app\build\outputs\apk\debug\app-debug.apk'

if (-not (Test-Path -LiteralPath $adb)) {
    throw "adb was not found at $adb. Install Android platform-tools first."
}
if (-not (Test-Path -LiteralPath $apk)) {
    throw "APK was not found at $apk. Run build-android.ps1 first."
}

Write-Output 'On your phone, open Developer options > Wireless debugging > Pair device with pairing code.'
$pairAddress = Read-Host 'Pairing IP address and port (example 192.168.1.20:37123)'
$pairCode = Read-Host 'Pairing code'
& $adb pair $pairAddress $pairCode
if ($LASTEXITCODE -ne 0) { throw 'Wireless pairing failed. Check the pairing address and code on the phone.' }

Write-Output 'Return to the Wireless debugging screen and use its main IP address and port.'
$deviceAddress = Read-Host 'Device IP address and port (example 192.168.1.20:42567)'
& $adb connect $deviceAddress
if ($LASTEXITCODE -ne 0) { throw 'Could not connect to the phone. Check that both devices are on the same Wi-Fi.' }

& $adb install -r $apk
if ($LASTEXITCODE -ne 0) { throw 'APK installation failed. Unlock the phone and check its installation prompt.' }
Write-Output 'Alergia installed.'
