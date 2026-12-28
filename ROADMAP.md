# Estado V3 y punto de recuperación

Rama de desarrollo **feat/zona-cero-v3**. V2 pública fijada en 21d64ec. Usar la cabecera del PR en borrador y comprobar los checks antes de continuar. No fusionar ni cambiar Pages. Para reproducir la base consultar README. Última revisión verde antes del ensayo de saturación en 298cc30. El registro al final de esta página detalla las revisiones posteriores.

## Reanudación de alpha 3

El estado vigente por sección se conserva en [V3_PROGRESS.md](V3_PROGRESS.md). Se añadió corte en vuelo, suelo marcado, enfoque, cargas separables y mezcla por superficie. Siguiente validación en el teléfono del propietario con [el banco](BENCHMARKS.md). La versión sin CDN permite aislar problemas de descarga. Elegir proveedor tras mediciones de la misma revisión y autorización para cualquier publicación definitiva.

## Fases del Prompt Maestro V3

| Fase | Estado y alcance | Pendiente concreto |
| --- | --- | --- |
| 0 y 1 | Completas en la rama. V2, inventario, referencia física y restauración histórica verificados hasta donde hay datos. Retirada de la campaña exclusiva y rama redundante. | No borrar la etiqueta histórica. Mantener referencia a 21d64ec |
| 2 y 3 | Parciales. Fuentes, licencias, renderizadores y comparativa con 54 cuerpos en laboratorio aislado. | GPU real con una escena representativa. No repetir el ensayo sintético idéntico |
| 4 | Decisión actual tomada en ADR 0003. Mantener PlayCanvas WebGL 2 y Rapier | Revisar si aparece un cuello medido |
| 5 | Operativa para los dos mapas. Integridad, compuestos, atasco, cascada y restos. | Verificar percepción de las caídas de grupos pequeños, giro y variedad visual de piezas |
| 6 y 7 | Parciales. Vehículos, ruedas, fachadas, atlas, cielo, efectos por material y luz temporal | Revisar interiores y materiales de cerca. Se comprobó la colisión de cabinas y se redujo geometría ocluida. Medir LOD, reflejos y sombreado en hardware antes de añadir coste |
| 8 y 9 | Parciales. PCM, mezcla, mano, Pulso, controles y tamaño táctil | Escucha crítica, vibración opcional y probar las zonas invertidas y los márgenes en Xiaomi |
| 10 | Actual. Caché de mallas, recuperación localizada y presupuestos | Probar la sesión prolongada por perfil en hardware y comparar con el ensayo de recursos de Chromium |
| 11 | Parcial. Patio, Puerto y objetivo opcional | Ajustar el reto con pruebas de juego. No ampliar el mapa ni implementar conducción antes de estabilizar |
| 12 | Operativa en ensayos rápidos. Matriz, 8 casos, reparación y partida continua, seis perfiles y salida JSON/CSV | Validar los seis perfiles en el dispositivo, ejecutar 15 y 30 minutos y contrastar el P99 |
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

## Continuación tras la interrupción

Se verificó el punto 5364401 en las ejecuciones 373 y 374. No se repitieron el laboratorio de motores ni el de alojamiento. Continúan vigentes ADR 0003 y [el estudio de infraestructura](lab/README.md). Las referencias físicas del Xiaomi se conservan en PERFORMANCE.md. Solo se recibieron cifras agregadas de V2, sin los ocho archivos fuente.

- 4b41116 añadió tools/soak.mjs, soak.yml y evitó duplicar Game regression tests en cada push con PR abierto. [Sesión de 900 s](https://github.com/Alejolora25/juego-gta/actions/runs/51198857390) de 686 ciclos.
- 62169fe y 2c6824b modificaron geometry, occlusion, world, rubble, sus pruebas y tools/capture.mjs. [CI 376](https://github.com/Alejolora25/juego-gta/actions/runs/51199636834) con 16 Node y 13 Chromium. El caso alto registró un grupo de hasta 20 piezas, dos roturas secundarias, una reacción en cadena y restos elevados.
- 9819b38 añadió Partida continua en bench.html, matrix.js y diagnostics.js con instrumentación en world y geometry. [CI 377](https://github.com/Alejolora25/juego-gta/actions/runs/51200315840) con 17 Node y 14 Chromium. Recuperó 16, 16 y 108 piezas en una sola escena con 110 lotes y 790 colisionadores al final de cada ciclo.
- 7e62da9 y 298cc30 modificaron city, geometry, world, main, index, ui, sandbox.css y capturas. [CI 378](https://github.com/Alejolora25/juego-gta/actions/runs/51201183138) con 17 Node y 16 Chromium. Los casos de sandbox y distribución cubren cabinas antes y después de reiniciar, controles invertidos y cuatro resoluciones. [Capturas de vehículos y táctil](https://github.com/Alejolora25/juego-gta/actions/runs/51201174168).
- 7faa862 incorporó el límite visual de grupos en sections.js, world.js, rubble.js, main.js, diagnostics.js y tests/sections.spec.js. 5c01101 mejoró las mediciones de WebGL del flujo de sesiones. b69c05b añadió cierre explícito de audio y física en audio, effects, main, diagnostics y tests/portable.spec.js.

[CI 379](https://github.com/Alejolora25/juego-gta/actions/runs/51201893698) de 5c01101 pasó 17 pruebas Node y 17 Chromium. La carga simultánea de seis grupos mantuvo cuatro físicos y dos visuales en Bajo. Se verificó el reinicio. El saldo de objetos WebGL se contrastó con referencias débiles, ver PERFORMANCE.md.

5ae5c70 conserva los chasis, añade humo y un sonido de metal y excluye restos dormidos de las actualizaciones continuas de sombra. Cambios en world, main, effects, audio, tests/sandbox.spec.js y tools/capture.mjs. Este punto de recuperación actualiza las guías de la raíz y cuatro imágenes en docs/compare. Revisar el resultado de Game regression tests y Visual evidence del último SHA del PR antes de seguir. Si el árbol está limpio y los checks verdes, omitir las pruebas anteriores que no se vean afectadas.

33a1af1 añadió src/sandbox/challenge.js, su prueba Node y una partida Chromium en sandbox.spec.js. Launcher informa proyectiles en vuelo. Main resuelve el intento en cada paso de simulación. World reinicia el estado y la interfaz guarda el mejor intento por mapa. README incluye la captura de chasis dañado de [Visual evidence 12](https://github.com/Alejolora25/juego-gta/actions/runs/51202811608). La validación definitiva corresponde al último SHA de la rama en el PR.

[CI 380](https://github.com/Alejolora25/juego-gta/actions/runs/51202825894) de 2d04b5c pasó 17 pruebas Node y 17 Chromium, incluido el cierre del audio al cancelar y la permanencia de un chasis enfriado tras otra explosión. 9fcc9ae corrigió la caja abierta en world y añadió sondas de diagnóstico en main. Las suites distribution, instability, matrix, recovery, sandbox y sections se ajustaron al nuevo inventario de 794 colisionadores del Puerto y 89 del Patio. tools/soak.mjs compara con el inventario de la misma sesión para no depender de la evolución del mapa. El total de vehículos y cuerpos móviles permanece igual.

## Siguiente tarea

Consultar [V3_PROGRESS.md](V3_PROGRESS.md). Ya hay evidencia del interior de la terminal, las dos etapas del derrumbe, el mezclador y la carrera con la palanca. En Xiaomi 17 Ultra comparar Puerto en Bajo con V2 y medir la degradación en Partida continua. Separar resultados por resolución y verificar la recarga tras cambiar de pestaña. Evaluar la claridad del gesto de dos pulgares y las mezclas con auriculares y altavoz. La tarea independiente del teléfono es medir si compensa evitar envíos de matrices de fragmentos dormidos en grupos sin cambios. No ampliar el mapa ni migrar motores por una medición de software.

## Candidata alpha 4

La rama incluye la corrección del último enlace, Corte aéreo, tarde opcional, escala dinámica y registro de tirones. Próxima evaluación física en Xiaomi 17 Ultra. Comparar Día y Atardecer manteniendo mapa, perfil y resolución. Probar Corte aéreo con gravedad reducida y normal. Revisar calidad sonora y térmica antes de decidir si se cambia el perfil automático. El historial operativo está en V3_PROGRESS.md.

## Alpha 5

Candidata b26b62f comprobada en CI 432, Visual 53 y Standalone 7. Falta contrastar mezcla, ergonomía y coste real de los detalles en Xiaomi.

## Alpha 6

Punto de evaluación 39ddabc. Antes de subir detalle o migrar, comparar el banco de referencia y la encuesta de nueve aspectos en el Xiaomi. Revisar escucha, control de vuelo, colisiones encadenadas y rendimiento sostenido con la misma compilación. Sigue pendiente HTTPS independiente y comparar caché fría y caliente entre proveedores.

## Alpha 22

Evidencias emparejadas de V2 y V3 en README. Revisar pérdida WebGL y anclaje de vehículos en CI antes de pruebas físicas. Conservar las ocho muestras del Xiaomi como referencia de V2. Sigue pendiente contrastar el banco de V3 y los porcentajes subjetivos en el dispositivo.
