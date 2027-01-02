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

## Recuperación continua

Con la distribución servida bajo /juego-gta/ y Chromium instalado por Playwright, ejecutar `SOAK_SECONDS=900 node tools/soak.mjs`. El flujo Continuous recovery usa 120 segundos al cambiar la herramienta y admite de 30 a 1800 segundos manualmente cuando el flujo está disponible para dispatch. El JSON se conserva como continuous-recovery durante 14 días. Ejecuta impactos sintéticos y pulsa R en el mismo mundo. Comprueba geometría, colisionadores, contexto y errores tras cada reparación. Fuerza recolección de basura en puntos de control con CDP. No usar para medir fluidez ni con perfiles de navegación personales.

En Chromium, matrix.spec.js prueba una partida rápida, exportación y rechazo de perfiles múltiples. sections.spec.js satura los grupos, instability.spec.js cubre pisos altos y sandbox.spec.js prueba las envolventes de vehículos. distribution.spec.js comprueba movimiento, cámara y disparo simultáneos con zonas invertidas y rotación al tamaño táctil máximo. Las imágenes de la comparativa se generan con tools/capture.mjs. No acreditan el rendimiento en un dispositivo real.

La prueba de la camioneta lanza rayos laterales por encima y a través de la pared de la caja, y verticales hacia el fondo y el borde. Repite la lectura después de dañar y restaurar el vehículo. La referencia de la rama desde 9fcc9ae es de 794 colisionadores en Puerto y 89 en Patio. Los valores anteriores en los informes históricos pertenecen a sus respectivos commits.

## Verificaciones V3 adicionales

- tests/audio.spec.js observa la salida del compresor en Web Audio con ambiente a cero y comprueba suspensión y reanudación. La calidad percibida requiere escucha en el dispositivo.
- tests/isolation.spec.js simula las cabeceras del documento local. Hace una operación atómica en memoria WebAssembly con un Worker y exige un disparo con daño real del juego.
- tests/distribution.spec.js verifica gestos de dos y tres dedos mediante CDP, arrastre sobre Disparar, bloqueo del toque accidental y cancelación de la palanca.
- tests/instability.spec.js comprueba los dos contactos, el número de lotes y la recuperación. tools/soak.mjs alterna reinicios tras el primer contacto y tras el segundo. Usa qa e inventory para que la propia medición no retenga el historial de fotogramas. Comprueba que frameRows sea cero. La grabación de métricas de una partida normal sigue disponible.
- tests/matrix.spec.js comprueba la resolución interna y el máximo del intervalo siguiente al reinicio, en pantalla y exportaciones.

## Alpha 3

La suite de secciones dispara desde arriba contra la cubierta ya en vuelo. Verificar IMPACT_TEST 1 2 510 510 y TRACE_BATCH 20 1 120. La prueba del camión verifica la separación de la caja, su persistencia tras saturación y la restauración. STEP_LAND identifica las duraciones de las muestras y AUDIO_IMPACT_RMS mide la señal de la mezcla. La prueba confirma emisión, no preferencia de escucha.

Para las copias autónomas ejecutar tras npm ci y la instalación del Chromium de Playwright

```sh
npm run build:offline
node tools/offline-check.mjs
node tools/local-site-check.mjs
```

El primer ensayo desactiva la red, toca Disparar, reinicia y entra en la serie del Xiaomi. El segundo abre dos veces un servidor temporal que lee las reglas generadas de dist-local/_headers. Comprueba el aislamiento, la ausencia de solicitudes externas, el número de descargas y los bytes de caché. Los flujos se ejecutan sin permisos de despliegue. Al probar otro alojamiento verificar las cabeceras reales, pues algunos servidores ignoran _headers. No activar caché inmutable para el HTML ni para los módulos de la aplicación sin versiones.

## Controles de alpha 4

- CI 420 aprobó 33 pruebas Node y 27 Chromium sobre e52e3ad. AIR_CHALLENGE informó de dos disparos, un corte y dos muestras iniciadas de 190 y 530 ms. Se requiere escucha humana para valorar la mezcla.
- En Visual 46, PLAYER_ROUTE registró 6, 9, 24 y 24 piezas dañadas en el Patio con cuatro disparos táctiles. El último cortó el techo. Consultar touchCut y touchMiss, que distinguen el resultado de cada recorrido. La prueba con aserciones de corte en tests/sections.spec.js controla el desprendimiento aparte.
- Verificar build en Diagnóstico, exportar JSON y CSV y contrastar los recuentos con las filas en series cortas. En modo continuo los resúmenes omiten las filas.

## Alpha 5

La CI 432 validó 36 pruebas Node y 28 Chromium en b26b62f. Verifica el cambio del filtro bajo techo, las preferencias tras recargar, los dos contactos del Puerto y el resumen de diagnóstico recuperado. Las capturas de Visual 53 están en README.

## Alpha 6 · 39ddabc

[CI 435](https://github.com/Alejolora25/juego-gta/actions/runs/52113426852) pasó 38 pruebas Node y 32 Chromium. npm audit informó cero vulnerabilidades. WRECK_CONTACT registró un contacto en (7,11 / 1,36 / 17,53), una reacción, dos objetos rotos en total y un único clip de choque. CI 434 había agotado el tiempo al depender del impulso inicial. La nueva prueba controla la aproximación, sin simular el contacto. HIDDEN_PLUME registró 51 sprites descartados. El bloqueo de pantalla se probó mediante una concesión simulada después de detener el banco.

[Visual 56](https://github.com/Alejolora25/juego-gta/actions/runs/52113419361) incluyó la ruta táctil de cuatro disparos, 24 piezas, un derrumbe y un corte. [Standalone 8](https://github.com/Alejolora25/juego-gta/actions/runs/52113419359) comprobó el HTML sin CDN y el sitio local con sus motores. Pruebas de software en Linux. No certifican el sonido percibido, la temperatura ni los FPS en móvil.

## Controles de recuperación y daños

- Con el sitio de pruebas, ejecutar `npx playwright test tests/sandbox.spec.js -g "WebGL loss|rear hit"`. El primer ensayo solicita WEBGL_lose_context en Chromium y comprueba que la partida permanece en pausa al recuperar la imagen, que no se arrastra la entrada y que se vuelve a disparar. Repite la pérdida durante reposo y exige invalidación. En un teléfono, comprobar además la recuperación al cambiar de aplicación.
- El ensayo de ejes gira el cuerpo de Rapier, verifica la fuente de efectos, dispara desde posiciones de QA, exige una sola rotura secundaria, comprueba los puntos y reinicia. Revisar las tomas wreck, stripped y fold en Visual evidence. El giro y la altura de ensayo son sintéticos.

## Verificación de alojamiento

Standalone ejecuta el flujo local dos veces en la subruta del repositorio con caché fría y caliente y guarda hosting-results/report.json. En la segunda visita, el Worker debe devolver el píxel RGBA 0,255,0,255. El estado de WebGPU es informativo mientras el juego mantenga WebGL 2. Ver lab/README.md para comparar sitios de prueba ya existentes.

## Pausa y vehículos

tests/sandbox.spec.js recorre Trío, cambia de selección y regresa sin consumir el intento. Comprueba persistencia ordinaria tras recarga y separación por escenario. Visual evidence verifica botones, listas, ayuda visible, récord y desglose a 800 × 420, 660 × 350 y 480 × 270. Revisar touchScore y pauseCompact.

Vehicle rendering study ejecuta tools/vehicle-study.mjs con dist y la geometría de 693a8ba en reference. El JSON de timings conserva cuadros de ambas variantes. Ver PERFORMANCE para los límites del experimento.

La prueba continua alterna un hueco en la terminal, un golpe al camión con dos ruedas y carga desprendidas, y una caída en el Puerto. En cada reinicio se compara el tamaño de los buffers de las mallas Block, además de los recuentos gráficos, físicos y de sonido. Se comprueba la fórmula de puntos aparte del juego y se exige que los contadores de reto se restablezcan. Esta serie ha cambiado de carga y no se debe comparar en FPS con la anterior.
