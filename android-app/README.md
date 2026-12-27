# Alergia para Android

La app carga una copia local de la ficha web en Android WebView. No necesita Internet ni un servidor después de instalarse. Sus datos se guardan en el almacenamiento local de esa instalación.

## Construir el APK de depuración

Desde la carpeta del proyecto:

```powershell
cd android-app
..\build-android.ps1
```

El APK de depuración se guarda en `android-app/app/build/outputs/apk/debug/app-debug.apk`.

## Instalarlo por Wi-Fi con depuración inalámbrica

1. En el móvil Android, activa **Opciones de desarrollador → Depuración inalámbrica** y elige **Vincular dispositivo con código de vinculación**.
2. Desde la carpeta principal del proyecto, ejecuta `powershell -NoProfile -ExecutionPolicy Bypass -File .\install-over-wifi.ps1`.
3. Introduce la dirección, el código de vinculación y la dirección con puerto de la pantalla principal de Depuración inalámbrica cuando el script te lo pida.

El móvil y el ordenador deben estar conectados a la misma Wi-Fi. Android puede ofrecer también instalar el APK al descargarlo desde una carpeta compartida en la red; en ese caso, autoriza la instalación desde esa fuente cuando el sistema lo pida.
