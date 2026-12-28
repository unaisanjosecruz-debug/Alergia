# Alergia

Una ficha personal para compartir alergias alimentarias y los platos que vas a pedir. La versión Android funciona sin Internet, crea un QR que abre [la ficha web](https://unaisanjosecruz-debug.github.io/Alergia/share.html) y guarda los datos solo en el almacenamiento local de la app.

## APK de Android

El APK de depuración se genera en `android-app/app/build/outputs/apk/debug/app-debug.apk` con `./build-android.ps1`.

Para instalarlo por Wi-Fi:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\install-over-wifi.ps1
```

En el móvil, abre **Opciones de desarrollador → Depuración inalámbrica → Vincular dispositivo con código de vinculación**. El script te pedirá la dirección y el código que aparecen en la pantalla, y luego la dirección con puerto que aparece en la pantalla principal de Depuración inalámbrica. Ordenador y móvil deben estar conectados a la misma Wi-Fi.

## Privacidad y uso

La app guarda la ficha en el dispositivo. GitHub Pages solo sirve la plantilla que abre el QR; el contenido viaja dentro del propio enlace. El contenido es informativo y el restaurante siempre debe verificar ingredientes y contaminación cruzada con cocina.

La página de la ficha lee el contenido desde el fragmento del enlace del QR. El sitio entrega la plantilla; el contenido de cada ficha se queda dentro del QR y del navegador que lo abre.
