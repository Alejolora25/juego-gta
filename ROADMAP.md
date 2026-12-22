# Estado V3 y punto de recuperación

Rama de desarrollo **feat/zona-cero-v3**. V2 pública fijada en 21d64ec. Usar la cabecera del PR en borrador y comprobar los checks antes de continuar. No fusionar ni cambiar Pages. Para reproducir la base consultar README. El punto de recuperación funcional de esta tanda es 17df18a y el estudio posterior está en 54f9e97.

## Fases del Prompt Maestro V3

| Fase | Estado y alcance | Pendiente concreto |
| --- | --- | --- |
| 0 y 1 | Completas en la rama. V2, inventario, referencia física y restauración histórica verificados hasta donde hay datos. Retirada de la campaña exclusiva y rama redundante. | No borrar la etiqueta histórica. Mantener referencia a 21d64ec |
| 2 y 3 | Parciales. Fuentes, licencias, renderizadores y comparativa con 54 cuerpos en laboratorio aislado. | GPU real con una escena representativa. No repetir el ensayo sintético idéntico |
| 4 | Decisión actual tomada en ADR 0003. Mantener PlayCanvas WebGL 2 y Rapier | Revisar si aparece un cuello medido |
| 5 | Operativa para los dos mapas. Integridad, compuestos, atasco, cascada y restos. | Ampliar casos de pisos altos y reacciones en cadena, saturación de grupos y variedad visual de piezas |
| 6 y 7 | Parciales. Vehículos, ruedas, fachadas, atlas, cielo, efectos por material y luz temporal | Revisar de cerca modelos, interiores y oclusión. Medir LOD, reflejos y sombreado en hardware antes de añadir coste |
| 8 y 9 | Parciales. PCM, mezcla, mano, Pulso, controles y tamaño táctil | Escucha crítica, vibración opcional y ajuste manual de zonas táctiles en el teléfono |
| 10 | Actual. Caché de mallas, recuperación localizada y presupuestos | Perfilar memoria gráfica tras daño repetido, probar eliminación de caras ocultas y comparar por perfil |
| 11 | Parcial. Patio, Puerto y objetivo opcional | Ajustar el reto con pruebas de juego. No ampliar el mapa ni implementar conducción antes de estabilizar |
| 12 | Operativa en ensayos rápidos. Matriz, 8 casos y reparación adicional, seis perfiles y salida JSON/CSV | Validar los seis perfiles en el dispositivo, ejecutar 15 y 30 minutos y contrastar el P99 |
| 13 y 14 | Chromium, tacto emulado y dos compilaciones de prueba. Sin publicación | Pendientes navegadores adicionales, sobremesa con GPU y Xiaomi. Revisar nuevas cuotas y permisos antes de pruebas HTTPS externas |
| 15 | Abierta | Revisar el material comparativo y repetir los ensayos que cambien |

## Cambios y verificación

- f7dab44 y 6e72b1d verificaron la recuperación, limpiaron las rutas, recursos, dependencias y pruebas de campaña. Etiqueta urban-legacy-stable-38decca en 38deccab5dad48030ff937e5f26727416db02d1f.
- fba526a y fb60d53 introdujeron lab, comparativas, tools/capture.mjs y flujos de evidencias. [Informe tecnológico y sección 32 de infraestructura](lab/README.md).
- 580f5a3, 0a0b40f y 8c4caed tocaron src/sandbox/destruction, sections, world, geometry, detail, audio, effects y controles. Primeros ensayos de inestabilidad en tests/instability.spec.js.
- 04b504b, c0d7548 y 8f00032 incorporaron bench.html, index.html, styles/sandbox.css, diagnóstico, matriz de perfiles, vista portátil, tests y herramientas de comparación. ec5c043 añadió ruedas separables y cielo. [CI 367](https://github.com/Alejolora25/juego-gta/actions/runs/51122896259) con 11 Node y 11 Chromium.
- 17df18a actualizó src/sandbox/sky.js, geometry.js, world.js, diagnostics.js, matrix.js, bench.html y pruebas de restauración. [CI 368](https://github.com/Alejolora25/juego-gta/actions/runs/51124259306) con 13 Node, 11 Chromium, npm audit sin vulnerabilidades reportadas. [Capturas](https://github.com/Alejolora25/juego-gta/actions/runs/51124259433) y selección persistente en docs/compare.
- 54f9e97 añadió tools/repair-study.mjs y el workflow repair-study.yml. Comparar [resultados](PERFORMANCE.md) con sus condiciones exactas. Las guías de la raíz, docs/adr/0003-v3.md y el README contienen la decisión, licencias y reproducción. Para inventario exhaustivo usar `git diff --name-status 21d64ec...HEAD`.

- 7c645ec añadió tests/recovery.spec.js y actualizó tests/portable.spec.js, src/sandbox/main.js, diagnostics.js y matrix.js. Al cancelar una serie se destruye la aplicación, se limpia la cola de consultas de GPU y se retira el marco. La selección del mapa queda fija durante la serie. La primera ejecución [CI 370](https://github.com/Alejolora25/juego-gta/actions/runs/51125931155) detectó que la prueba leía el contador de escombros antes de sync(). Ahora espera a que aparezcan sin omitir la comprobación y registra BATCH_RESTORE en las siguientes ejecuciones. ffd1b33 conserva las guías y las veinte imágenes. Seguir la cabecera del [PR 2](https://github.com/Alejolora25/juego-gta/pull/2) para los resultados actuales.

## Siguiente tarea

Extender el caso de tests/recovery.spec.js a una sesión sostenida de 15 minutos con ciclos de daño y restauración en un solo mundo sin recargar la página. Analizar si el heap y los recursos WebGL crecen tras el calentamiento. Comparar con la prueba corta de alternancia entre mapas y perfiles. Registrar límites de memoria de la GPU como desconocidos si el navegador no los expone. En paralelo, usar BENCHMARKS.md para comparar el Xiaomi contra la referencia V2. Resolver regresiones de presentación antes de extender los distritos. No interpretar una suite verde como aprobación visual ni como permiso de publicación.
