# Alergia

Una ficha personal para compartir alergias alimentarias y los platos que vas a pedir. La versión Android funciona sin Internet, crea un QR que el personal puede escanear y guarda los datos solo en el almacenamiento local de la app.

## APK de Android

El APK de depuración se genera en `android-app/app/build/outputs/apk/debug/app-debug.apk` con `./build-android.ps1`.

Para instalarlo por Wi-Fi:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install-over-wifi.ps1
```

En el móvil, abre **Opciones de desarrollador → Depuración inalámbrica → Vincular dispositivo con código de vinculación**. El script te pedirá la dirección y el código que aparecen en la pantalla, y luego la dirección con puerto que aparece en la pantalla principal de Depuración inalámbrica. Ordenador y móvil deben estar conectados a la misma Wi-Fi.

## Privacidad y uso

La app no necesita ni usa un servidor. El contenido es informativo y no puede confirmar ingredientes ni evitar contaminación cruzada: el restaurante siempre debe verificarlo con cocina.
