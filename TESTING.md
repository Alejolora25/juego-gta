# Validación de la rama V3

Requiere Node 22, Python 3, acceso a npm, Chromium y jsDelivr.

```sh
npm ci
npm audit
npm run lint
npm run build
npm test
npx playwright install --with-deps chromium
npm run test:browser
```

El control estático comprueba sintaxis e imports relativos. Playwright usa un proceso de navegador por vez bajo la ruta /juego-gta/ con la compilación de dist. CI genera además preview/Zona-Cero-V3.html. El HTML contiene módulos locales embebidos y los motores se cargan por HTTPS. El trabajo de Pages solo procede desde main.

| Grupo | Evidencia exigida |
| --- | --- |
| destruction y diagnostics de Node | Conectividad, integridad de juego, secuencias, límites, reproducibilidad y percentiles |
| release y distribution | Carga, MIME, PlayCanvas, WASM, rutas, seis perfiles, medición, tacto simultáneo CDP, vuelo, reinicios y descargas |
| sandbox | Brecha transitable, movimiento, pausa, colisionadores, cámara, salto y dos ruedas desprendidas de un vehículo |
| sections e instability | Techo del Patio, compuesto en Puerto, conexión residual, caída y fragmentación, dos recuperaciones, escombros estáticos y muestras de audio con señal |
| recovery | Inventario de mallas y colisionadores con daño, reinicio, cambio de mapas y perfiles Bajo y Alto. El heap es una observación sin umbral de aceptación |
| matrix y portable | Tacto emulado, disparo y reinicios, JSON y CSV, abrir desde archivo y navegar al banco |
| Visual evidence | Chromium toma vistas V2 y V3 de la misma cámara. Se comparan en el README. Las vistas de acción son instantes de la simulación, sin reloj de vídeo sincronizado |
| Reset comparison y Damaged mesh recovery | Referencias fijadas, dos ejecuciones por variante en orden ABBA, una máquina por estudio. Los tiempos no determinan por sí solos la aprobación |

En GitHub Actions descargar los artefactos mientras sean vigentes o repetir con los scripts del repositorio. Para inspeccionar capturas locales iniciar el servidor de README, ejecutar `node tools/capture.mjs v3` en otra terminal. Para V2 servir el worktree de referencia en 127.0.0.1 puerto 4175 y usar `node tools/capture.mjs v2`. Para comparar restauraciones consultar el SHA de referencia que requiere cada workflow y servirlo en 4175 antes de ejecutar tools/reset-study.mjs o tools/repair-study.mjs. No apuntar las pruebas de V3 al sitio público de V2.

La señal PCM solo comprueba presencia de audio. Revisar en auriculares la espacialidad, volumen, repeticiones y mezcla. Probar en Xiaomi la entrada simultánea con tres dedos, pausa, reanudación, reto, disparos consecutivos y caída del Puerto. Quedan pendientes GPU física, Android real, Firefox, Safari, Edge y sesiones térmicas. Registrar fallos con mapa, perfil efectivo, resolución, pasos y JSON según [la guía](BENCHMARKS.md).
