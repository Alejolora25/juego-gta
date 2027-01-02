# V3 · Registro de desarrollo y recuperación

Rama feat/zona-cero-v3 · [PR #2 en borrador](https://github.com/Alejolora25/juego-gta/pull/2). V2 sigue publicada desde main en 21d64ec. No fusionar, desplegar ni contratar servicios. El historial detallado está en [ROADMAP.md](ROADMAP.md). Antes de reanudar, verificar la cabecera remota y las acciones de esa revisión. Los porcentajes son estimaciones de alcance, no notas de calidad ni tiempos restantes.

[Alcance original y criterios de aceptación de las 32 secciones](V3_REQUIREMENTS.md)

## Estado global · 90 % estimado

Candidata de desarrollo. Media simple redondeada de las 32 estimaciones de cobertura. No mide calidad percibida, esfuerzo restante ni cumplimiento de los FPS. Las fases organizan el trabajo y se solapan con estas secciones.

| Sección V3 | Avance | Evidencia y pendiente |
|---|---:|---|
| 1. Misión | 94 % | Alpha 92 en revisión de encuadre táctil |
| 2. Experiencia Xiaomi | 72 % | Formulario comprobado en Chromium móvil emulado. Falta propietario |
| 3. Referencia física | 92 % | Ocho registros de V2 disponibles en el banco. Sin JSON originales |
| 4. Retirada | 100 % | Fuera del producto y recuperación documentada |
| 5. Elección tecnológica | 90 % | Conservar PlayCanvas y Rapier según ADR 0003 |
| 6. Reutilización | 76 % | Licencias e investigación registradas, arte propio |
| 7. Laboratorio | 81 % | Laboratorio 10 aprobado con tres motores y exportación. Falta GPU real |
| 8. Destrucción | 98 % | CI 540 y Continuous recovery 11 validan caída y reciclaje de árboles |
| 9. Edificios | 92 % | Nuevos reflejos y perfiles verificados en Visual 129, incluso al caer |
| 10. Vehículos | 96 % | Contacto de los cuatro neumáticos validado en Visual 141 y CI 538 |
| 11. Efectos | 97 % | Visual 143 confirma fuego más corto y hojas sobre el Puerto |
| 12. Iluminación | 90 % | Contactos móviles en el mismo lote. Capturas de Visual 113 comprobadas |
| 13. Sonido | 96 % | Cadencia por desplazamiento Rapier verificada en CI 543. Falta escucha física |
| 14. Pulso 25 | 95 % | Ajuste de encuadre vertical en validación |
| 15. Escenarios | 97 % | Visual 140 muestra el árbol tras disiparse el polvo |
| 16. Jugabilidad | 96 % | Quinto disparo, deshacer doble y marcas entre pestañas aprobados en CI 519 |
| 17. Controles | 98 % | CI 543 aprobó el giro con dedo capturado y con orden de disparo en espera |
| 18. Perfiles | 92 % | Memoria de gráficos por navegador en prueba |
| 19. Optimización | 95 % | CI 533 desde la avenida midió 30.782 → 30.670 triángulos con 54 envíos. Falta GPU real |
| 20. Benchmarks | 99 % | Contraste de acciones con filas de cada ensayo en validación |
| 21. Metas de rendimiento | 35 % | Objetivos por comprobar en teléfono y ordenador |
| 22. Web | 98 % | Linux, cuatro navegadores y segunda recarga aprobados en laboratorio 9. Pendiente hardware |
| 23. Dependencias | 94 % | Standalone 96 confirma caché y motores locales en alpha 91 |
| 24. QA | 98 % | CI 541 aprobó 71 Node y 56 Chromium |
| 25. Evidencias | 98 % | Siete imágenes verificadas por SHA en docs/compare |
| 26. GitHub | 97 % | bd312af confirmado en rama y PR #2 |
| 27. Documentación | 98 % | Requisitos y criterios V3 persistentes junto con los 32 estados |
| 28. Fases | 82 % | En validación y distribución, quedan pruebas físicas y de alojamiento |
| 29. Continuidad | 92 % | Requisitos enlazados en AGENTS, evidencia y commits verificados |
| 30. Aceptación | 62 % | Validación del propietario y rendimiento pendientes |
| 31. Informe | 93 % | Mediciones en software y distribución actualizadas. Faltan datos físicos |
| 32. Alojamiento | 94 % | Standalone 91 revisa manifiesto, cabeceras, caché y visitas locales. Falta HTTPS externo |

## Fases del Prompt Maestro V3

| Fase | Estimación | Avance comprobable y pendiente |
|---|---:|---|
| 0. Contexto | 100 % | Inventario, recuperación y referencia física V2 documentados |
| 1. Retirada de campaña | 100 % | Urban Legacy fuera del producto, recuperable con urban-legacy-stable-38decca |
| 2. Investigación | 86 % | Motores, licencias y referencias estudiados. Resta contrastar límites efectivos de la cuenta y medir proveedores |
| 3. Laboratorio | 81 % | Tres renderizadores, 54 cuerpos, capturas y mediciones en software. Falta una GPU física representativa |
| 4. Arquitectura | 100 % | ADR 0003 vigente. PlayCanvas 2.23.0, Rapier 0.19.3, WebGL 2 y distribución estática. Revisar solo ante evidencia nueva |
| 5. Destrucción | 93 % | Integridad, secciones, colisiones y sobrecarga. Revisar transiciones visuales y materiales |
| 6. Edificios y vehículos | 89 % | Cristales, paneles, pliegues y ejes desprendibles. Revisar las capturas en el teléfono |
| 7. Luz y efectos | 88 % | Cielo, sombras y humo con presupuesto. Faltan comparaciones de cerca y coste en móvil |
| 8. Audio | 91 % | PCM espacial de chapa y colapsos, límites y buses. Faltan escucha crítica en altavoz y auriculares |
| 9. Primera persona y controles | 90 % | Pulso 25, guante, tacto simultáneo, inversión y márgenes. Falta prueba física |
| 10. Optimización | 83 % | Mallas locales, reactivación, descarte de caras y ensayo prolongado. Falta P99 en Xiaomi |
| 11. Jugabilidad | 86 % | Dos mapas, Libre, 1.500 puntos, Trío y Corte aéreo desde el menú y la pausa. Pendiente evaluación del jugador |
| 12. Benchmarks | 98 % | Ocho casos más reparación, perfiles, sesión continua, JSON y CSV. Pendiente matriz térmica real |
| 13. Validación | 92 % | Recuperación WebGL, Chromium, Edge, Firefox y WebKit Linux. Faltan Android, Safari y GPU física |
| 14. Distribución | 90 % | HTML portátil y sitio dist en Actions. Sección 32 parcialmente validada. Falta HTTPS de prueba independiente |
| 15. Perfeccionamiento | 65 % | En curso. Contrastar cada iteración con capturas y pruebas de usuario |

## Base recuperada

- 4b41116, 62169fe y 2c6824b incorporaron ensayo de recuperación, oclusión y escombros elevados. 9819b38 añadió partida continua. 7e62da9 y 298cc30 renovaron vehículos y controles. 7faa862, 5c01101 y b69c05b cubrieron saturación, referencias débiles y liberación de recursos. 5ae5c70 conservó chasis dañados. 33a1af1 corrigió el cierre del reto. 9fcc9ae ajustó la caja abierta. 03b298e cerró el inventario.
- [CI 382](https://github.com/Alejolora25/juego-gta/actions/runs/51203737010) de 03b298e pasó 20 Node, 18 Chromium y auditoría con 0 vulnerabilidades notificadas. [Evidencia 14](https://github.com/Alejolora25/juego-gta/actions/runs/51203725097) verde. Puerto con 794 colisionadores y 110 lotes. Patio con 89 y 106. [Sesión corta](https://github.com/Alejolora25/juego-gta/actions/runs/51203725101) de 121,3 s con 60 ciclos, 20 derrumbes y 73 objetos VertexArray vivos en seis controles. El recuento bruto sobreestimaba la retención. Se desconoce la VRAM.
- [Ocho benchmarks del Xiaomi](PERFORMANCE.md) de V2 transcritos, sin archivos JSON originales. Puerto, Bajo, 557 × 213, semilla 25, Adreno 840, Chrome 159. Media comunicada de 59,85 FPS y P99 de reinicio de 73,2 ms. Ninguna certificación V3. Comparar mediante [BENCHMARKS.md](BENCHMARKS.md).
- [Laboratorio](lab/README.md) y [ADR](docs/adr/0003-v3.md). Las mediciones de software no justifican sustituir motores ni atribuir una ganancia de FPS a cambiar de alojamiento.

## Fase actual y siguiente tarea

Inspeccionar upright y uprightFocus y verificar PORTRAIT_OPTIC. Revisar la matriz 11 de perfiles y referencia, la regresión de preferencias gráficas y el paquete sin conexión de alpha 92.

### Superficies de la terminal · registro inicial 55920a4

detail.js y geometry.js reservan cuatro acabados dentro del atlas existente de 1024 px. Las ventanas conservan variantes frías y cálidas y los pisos distinguen borde y techo. Se mantiene la malla agrupada de cada celda. tools/capture.mjs añade dos cámaras a altura de jugador después de disiparse el humo. Comprobar las vistas breach e inside de Visual evidence y contrastar el recuento en PORT_COLLAPSE con CI 382.

### Revisión visual · 268978b

[Capturas 15](https://github.com/Alejolora25/juego-gta/actions/runs/51264871766). En la terminal se distinguían los techos, pero el número 25 se repetía en todas las paredes. Se retiró del acabado genérico, se centró una señal por planta, se añadieron armarios laterales y se alternó el detalle de servicio. Se mantienen elementos decorativos en el lote de su propio panel. Revisar que no queden objetos suspendidos tras los impactos.

### Fragmentos de impacto · interiores f5a2321

shards.js y world.js reemplazan los conos y bloques pequeños por prismas irregulares con instancias de vidrio, piedra, madera o metal. Los cuerpos Rapier siguen siendo independientes. Se omiten las sombras de los fragmentos pequeños. diagnostics.js exporta peakChipBatches y peakChips. Comprobar mallas, reinicio y coste del envío con CI antes de concluir sobre el rendimiento.

### Audio y pausa · fragmentos ecd47fb

CI 383 pasó 20 pruebas Node y 18 Chromium en 268978b. En [capturas 16](https://github.com/Alejolora25/juego-gta/actions/runs/51265552550) se distinguen armarios, techo, paredes interiores y astillas. Se retira la inferencia de madera por anchura y se marca el acabado de las cajas en city.js. audio.js varía el contacto según la caída virtual y distingue madera, metal, goma, piedra y cristal. La pausa desvanece el sonido y suspende el reloj de Web Audio. tests/audio.spec.js mide señal a la salida del compresor, pausa y reanudación. Confirmar CI y comprobar que el teléfono reanude el audio tras cambiar de pestaña.

### Distribución y laboratorio · audio 7df6a35

lab/README.md incorpora límites y condiciones de Vercel Hobby y Netlify Free. tests/isolation.spec.js comprueba COOP y COEP sobre la compilación estática local, memoria WASM compartida con Worker y un disparo que debe dañar el escenario. No se ha creado una cuenta ni desplegado una web alternativa. Falta contrastar las cabeceras efectivas y caché en previews independientes.

[CI 384](https://github.com/Alejolora25/juego-gta/actions/runs/51265565172) superó 20 pruebas Node y 18 Chromium. PORT_COLLAPSE de 383 a 384 conservó 38 escombros, 111 piezas destruidas y una fragmentación secundaria. Máximos de 97 a 63 llamadas de dibujo y de 44.796 a 42.940 triángulos con cuatro lotes de fragmentos. Media de 2,08 a 2,09 FPS en SwiftShader, sin evidencia de ganancia de fluidez en el teléfono.

### Impactos · laboratorio de6deea

effects.js ordena los planos translúcidos por profundidad sin cambiar el orden de reciclaje. La columna de humo combina un centro ascendente y remolinos laterales. Los trazos luminosos se enfrían y el coste de la ráfaga se adapta al límite de partículas. Se inicializa la velocidad de caída de los neumáticos. tools/capture.mjs incorpora soot después de 900 ms simulados del impacto. Comparar con flash y smoke, comprobar el presupuesto de efectos y revisar los tiempos de cuadro.

### Control de distribución · 130aece

[Visual 18](https://github.com/Alejolora25/juego-gta/actions/runs/51266884159) verde. En el Puerto se distinguen el pulso, una nube ascendente, la abertura permanente y el vehículo humeante. [Laboratorio 3](https://github.com/Alejolora25/juego-gta/actions/runs/51266883532) validó las tres escenas pero el botón de inicio de la URL de V2 permaneció oculto 25 segundos. Se amplía la evidencia de carga en lab/compare.spec.js con errores de red, estado, consola y captura. Comprobar la repetición sin intervenir en producción.

### Tacto · diagnóstico 3db548f

[CI 385](https://github.com/Alejolora25/juego-gta/actions/runs/51266215032) verde con 20 pruebas Node y 19 Chromium. Señal RMS tras el impacto de 0,0262 con el ambiente silenciado. [Laboratorio 4](https://github.com/Alejolora25/juego-gta/actions/runs/51267277180) pasó los cuatro casos. V2 en Pages inició la partida en 3318 ms y 2560 ms con caché fría y caliente en SwiftShader. No se reprodujo el fallo previo y su causa queda abierta. Sin aislamiento ni memoria compartida en Pages.

index.html, styles/sandbox.css y ui.js permiten apuntar arrastrando desde Disparar, omitir disparos al tocar la escena y correr al extender la palanca con indicación visual. Se conserva el modo manual por defecto. main.js, tests/distribution.spec.js y tools/capture.mjs incorporan validación de dos dedos y de cancelación de punteros. En el teléfono probar también el margen máximo, orientación horizontal, la palanca derecha y la alternancia entre caminar y correr.

### Caída progresiva · tacto 9366b9b

[CI 386](https://github.com/Alejolora25/juego-gta/actions/runs/51266894818) pasó 20 pruebas Node y 20 Chromium, incluido aislamiento local. [Visual 19](https://github.com/Alejolora25/juego-gta/actions/runs/51267557726) muestra carrera activa con la palanca derecha en emulación.

destruction.js y sections.js permiten una segunda caída del sector superior conectado. Al primer impacto el cuerpo mantiene su transformación y pierde solo los colisionadores inferiores. world.js y diagnostics.js registran stagedDrops y retainedPanels. tests/destruction.test.js y tests/instability.spec.js comprueban la partición y la recuperación. tools/capture.mjs distingue crest de rubble. Falta verificar CI y capturas antes de cerrar este tramo.

### Prueba de recuperación · 1b190ca

tools/soak.mjs alterna reinicios durante el derrumbe y después de la segunda caída. Comprueba que no queden grupos, instancias visibles, chips, contadores o colisionadores extras tras reparar la terminal. Comparar los controles de referencias vivas con la base de la misma ejecución. Las mallas reutilizables se crean en el primer impacto de cada material.

### Diagnóstico de reinicio · recuperación 1d3d0d8

[CI 388](https://github.com/Alejolora25/juego-gta/actions/runs/51267568908) verde con el gesto táctil doble. [Visual 20](https://github.com/Alejolora25/juego-gta/actions/runs/51268063866) muestra la sección original en drop1, el último piso en drop3 y los restos en rubble. El nombre crest indica una toma posterior al primer contacto y puede coincidir con el aterrizaje según la cadencia del navegador.

bench.html y matrix.js muestran perfil efectivo, resolución, API, adaptador e intervalo posterior al reinicio. diagnostics.js mide solo los sucesores disponibles. BENCHMARKS.md, tests/diagnostics.test.js y tests/matrix.spec.js cubren la interpretación y exportación. Pendiente validar en Xiaomi sin mezclar tiempos de CPU con presentación.

[Recuperación 4](https://github.com/Alejolora25/juego-gta/actions/runs/51268252338) pasó 90 ciclos en 120 s. De 30 derrumbes, 15 se interrumpieron y 15 completaron la segunda caída. Ocho controles con 74 VAO JS vivos y heap de 15,8 a 17,4 MB. Revisar retención de filas de diagnóstico en sesiones más largas.

### Evidencia y reparación de pruebas · medición a0e71dd

[CI 389](https://github.com/Alejolora25/juego-gta/actions/runs/51268074516) registró un grupo de 36 paneles, dos contactos y dos montones de escombros. Pasó 21 pruebas Node. En Chromium pasaron 19 de 20. Se agotó la espera de movimiento tras la primera lectura del cupé ya desplazado. tests/sandbox.spec.js mide desde la posición estacionada conocida y exige desplazamiento horizontal, un disparo y dos ruedas. La causa temporal es una hipótesis. Comprobar en el siguiente CI.

El ensayo de vida útil acumulaba sus propias métricas. tools/soak.mjs ahora solicita inventario sin historial en diagnostics.js. Verificar frameRows y evolución del heap. Se publican en la rama capturas reales de la ejecución visual 20 y se actualizan el diseño, la arquitectura, las pruebas y los créditos.

### Reanudación desde fc2743f

Se recuperó feat/zona-cero-v3 de GitHub sin diferencias con el PR 2. El entorno local previo no estaba disponible. [CI 391](https://github.com/Alejolora25/juego-gta/actions/runs/51269173618) pasó 22 Node y 20 Chromium. Desplazamiento del cupé 1,226 unidades, nueve intervalos posteriores al reinicio y máximo de 53,9 ms en SwiftShader. [Visual 21](https://github.com/Alejolora25/juego-gta/actions/runs/51269165240) verde. [Recuperación 5](https://github.com/Alejolora25/juego-gta/actions/runs/51269165224) registró 94 ciclos en 120,14 s con 16 caídas interrumpidas y 15 completas, cero filas de instrumentación, 74 VAO en ocho controles y heap de 15,71 a 16,80 MB. No es una prueba térmica ni certifica ausencia de fugas.

### Instancias en reposo · seguimiento 6ace926

shards.js omite matrices solo en dos cuadros dormidos consecutivos y si la pieza conserva su posición en el lote. world.js evita consultar la transformación en ese caso. diagnostics.js suma chipUploads y unchangedBatches para comparar con la política anterior de una transferencia por lote visible en cada cuadro. tests/instability.spec.js y tests/sandbox.spec.js cubren cambio de posición, despertar y una colisión real en Chromium. Comprobar CHIP_STREAM y regresión en la siguiente ejecución.

### Acabados de los vehículos · instancias b2a2143

geometry.js suaviza el contorno con ocho vértices por anillo y separa las luces, las molduras y el alerón del cupé. detail.js reserva media celda para lunas con horizonte, asientos y reflejos opacos. Se mantiene el atlas de 1024 y el mismo colisionador por modelo. tools/capture.mjs añade la vista frontal del cupé. Revisar encuadres del Puerto y comparar la geometría con fc2743f.

### Trío · carrocerías 8fcc55d

[Visual 23](https://github.com/Alejolora25/juego-gta/actions/runs/51975577565) muestra el cupé con franjas, lunas diferenciadas, pilotos y camioneta. Sin cambios en posición o colisión. El nuevo reto opcional de cinco pulsos premia alcanzar cristal, caja de madera y vehículo. Datos en world.js y challenge.js, presentación en ui.js, index.html y sandbox.css. Se conservan puntuación y modo libre. Verificar pruebas de último disparo, gestos y récords independientes.

### Selección directa · Trío 12ee1d0

El menú, la pausa y Ajustes comparten el modo. Libre sigue activo por defecto. tools/capture.mjs guarda el inicio de Trío y su HUD táctil. [CI 392](https://github.com/Alejolora25/juego-gta/actions/runs/51975365723) aprobó 22 pruebas Node y 21 Chromium. Con escombros visibles hubo 170 transferencias y 95 reutilizaciones en 265 cuadros. No se extrapola a FPS. Revisar el nuevo reto en Chromium y los acabados de suelo.

![Cupé en Chromium](docs/compare/garage-coupe.jpg)
![Vehículo del Puerto](docs/compare/garage-vehicle.jpg)
![Camioneta](docs/compare/garage-pickup.jpg)

### Zona de carga · menú a677c77

En geometry.js se distinguen el acceso al muelle, sentidos de circulación, rejillas y cajas de carga. Los detalles se integran en los lotes existentes y se retiran con sus objetos. Sin nuevos colisionadores o texturas. tools/capture.mjs añade la cámara apron. [CI 393](https://github.com/Alejolora25/juego-gta/actions/runs/51975587758) aprobó 22 Node y 21 Chromium en 8fcc55d. Pendiente comprobar la visibilidad y la nueva secuencia táctil.

### Sonido de derrumbes · muelle a314a10

[CI 394](https://github.com/Alejolora25/juego-gta/actions/runs/51975987247) aprobó 23 Node y 22 Chromium, con los tres objetivos de Trío en dos pulsos y récord independiente. En audio.js, effects.js, sections.js y world.js el aviso de inestabilidad, la separación y el choque tienen eventos distintos. El polvo sale de los paneles. Las cascadas ya no crean destellos de disparo adicionales. tests/instability.spec.js comprueba las tres voces con señal. Revisar DROP_CUES y la visibilidad durante el desprendimiento.

### Inicio y distribución · eventos 1dcdcc1

diagnostics.js separa red, menú, espera hasta Entrar y primer envío de render jugable. El resumen de la matriz conserva bytes y tiempos, sin exportar URL. BENCHMARKS.md detalla caché y limitaciones. Pruebas de datos opacos, archivo local y carga en subruta en tests/diagnostics.test.js, distribution.spec.js y matrix.spec.js. Validar el informe PORT_COLLAPSE y los tres eventos de audio. No se han publicado pruebas externas.

### Recuperación de arranque · métricas 49985bb

Se sustituye la entrada estática de index.html por importación con gestión de error. La versión portátil adapta el mismo punto de entrada. El menú ofrece reintentar sin perder parámetros de ruta ante un bloqueo de módulos o una carga de más de 20 segundos. tests/release.spec.js interrumpe PlayCanvas y después Rapier, y comprueba la recuperación final en Patio. No hay caché sin conexión. [CI 396](https://github.com/Alejolora25/juego-gta/actions/runs/51976634919) aprobó los cambios del muelle, 23 Node y 22 Chromium. [Capturas 27](https://github.com/Alejolora25/juego-gta/actions/runs/51976874363) muestran la sección girando y los escombros después de caer.

### Laboratorio de navegadores · arranque a16bb90

Nuevo flujo browser-lab.yml aislado del despliegue. lab/browser.mjs solicita Firefox y WebKit de Playwright bajo X11 con Mesa por software. Comprueba WebGL 2, WASM, Trío, avance, disparo, daños, reinicio y pausa en el Puerto. Inspeccionar BOOT y PLAY antes de declarar compatibilidad. Sin equivalencia a Safari, Android o una GPU real.

### Identidad de edificios · laboratorio 5a565d2

[Firefox y WebKit](https://github.com/Alejolora25/juego-gta/actions/runs/51977665970) superaron el ensayo del Puerto. WebKit indica Apple GPU bajo Mesa en Ubuntu, un identificador que no certifica hardware Apple. [CI 397](https://github.com/Alejolora25/juego-gta/actions/runs/51976882697) aprobó 23 Node y 22 Chromium, con 2 avisos, 2 separaciones y 4 contactos con señal de audio en dos derrumbes.

city.js, detail.js y geometry.js distinguen el Patio del Puerto y el hotel de los lofts con rótulos que se desprenden con el techo. Se reutiliza la mitad de la celda de metal acanalado. Revisar encuadre y lectura en el HUD móvil. tests/destruction.test.js verifica que el rótulo pertenece al panel del techo. tools/capture.mjs añade el hotel.

### Referencia reproducible · fachadas 1ebfeb1

bench.html y matrix.js ofrecen reproducir las condiciones de resolución de V2 desde el móvil. La vista previa se ajusta al espacio disponible sin cambiar la resolución interna elegida. diagnostics.js devuelve las columnas de referencia solo para pruebas compatibles. Las filas de V3 siempre salen del navegador actual. tests/diagnostics.test.js verifica los ocho P99 y rechaza combinaciones incompatibles. portable.spec.js mide las dimensiones reales. [CI 398](https://github.com/Alejolora25/juego-gta/actions/runs/51977223740) y [399](https://github.com/Alejolora25/juego-gta/actions/runs/51977513919) pasaron con 24 Node, 22 y 23 Chromium respectivamente. Pendiente validar el preset completo en hardware.

### Vegetación · serie Xiaomi 663817a

geometry.js reemplaza troncos rectangulares por horquillas y detail.js reserva media celda de escombros para hojas opacas. No se añaden transparencias ni colisiones. La cámara trees cubre la revisión junto al muelle y se aleja la del hotel para encuadrar el rótulo completo. matrix.js centra la vista de referencia en pantallas estrechas y conserva el indicador de validez en la columna Control. Revisar el resultado en capturas.

### Impactos durante la caída · base 8de8190

[CI 403](https://github.com/Alejolora25/juego-gta/actions/runs/51978516589) aprobó 26 Node, 23 Chromium y auditoría npm. [Visual 32](https://github.com/Alejolora25/juego-gta/actions/runs/51978508755) confirma troncos y lectura del hotel. Revisión remota, sin acceso al disco de la sesión interrumpida. PR #2 en borrador, V2 en 21d64ec. El ensayo portátil verificó el lienzo 557 × 213 y las ocho opciones. Siguen pendientes los datos físicos V3.

El disparo alcanzaba el cuerpo móvil pero la consulta de daños solo veía piezas estáticas. launcher.js entrega el colisionador a world.js. sections.js usa el marco local del grupo y cutIsland de destruction.js. Los grupos mantienen pose y velocidad, los fragmentos reciben velocidad inicial y no hay doble puntuación. main.js permite orientar un disparo de prueba con qa. diagnostics.js añade airHits y airPanels. Nuevas pruebas en destruction.test.js y sections.spec.js.

### Lectura del impacto · base 353eca9

En effects.js se reserva el final del búfer para el destello y el anillo. Se distinguen mejor la fase brillante y la de enfriamiento con el mismo techo de partículas. tools/capture.mjs añade tres vistas cenitales del Patio con gravedad de juego 2 y un disparo de QA desde arriba. Sin modificación del juego por la cámara de pruebas.

### Distribución autónoma, inspección previa · base 0a70662

El HTML ligero depende de dos descargas externas. El flujo aislado standalone.yml usa tools/standalone.mjs para verificar versión, licencia, integridad, entradas ESM y avisos disponibles antes de empaquetar. Sin instalar dependencias de ejecución adicionales ni modificar Pages.

### Copia sin CDN · base 754fd32

[Inspección de paquetes](https://github.com/Alejolora25/juego-gta/actions/runs/52022222896) completada. El modo opcional npm run build:offline verifica huellas fijas y ensambla los módulos oficiales sin instalar scripts, con ambas licencias. tools/offline-check.mjs desactiva la red y comprueba la entrada, un disparo, daños, reinicio y el arranque de la serie Xiaomi. El flujo standalone.yml solo conserva el artefacto si supera esas pruebas. Sin cambios en dist ni en main.

### Prueba sin conexión y revisión del tiro vertical · base d8ebe1d

Standalone #2 en d8ebe1d pasó en Chromium desconectado. HTML de 7.023.560 bytes, un tiro y 16 piezas. Visual #34 agotó el tiempo esperando el impacto en vuelo. El ensayo ahora define el vector vertical directamente y registra estado en caso de fallo. El jugador sigue usando la cámara.

### Cubierta en vuelo y rastros de impacto · base f6a672b

CI 404–405 fallaron por el disparo vertical de prueba. La corrección f6a672b pasó Visual #35, con la vista cenital antes del disparo, el corte y la caída del anillo. Se incorporan rastros con máscara procedural en un único lote, sin alterar la semilla de física. Comprobar límite y limpieza con Chromium.

### Enfoque y confirmación de daño · base 5fa4abe

[Visual #36](https://github.com/Alejolora25/juego-gta/actions/runs/52022917135) en 5fa4abe mostró el rastro bajo la brecha sin cubrir la carretera. La lupa y Q ajustan progresivamente el campo visual, la ganancia y el balanceo del instrumento. El indicador breve se alimenta de impactos reales, distingue el corte y se borra al reiniciar. Pendientes toma móvil y regresión.

### Sonido de movimiento y aterrizaje · base abfecef

[CI 408](https://github.com/Alejolora25/juego-gta/actions/runs/52022691760) en f6a672b pasó 27 Node y 24 Chromium. IMPACT_TEST confirmó 1 panel y 2 grupos acumulados, marcador 510 antes y después. 5fa4abe añadió huellas y abfecef el modo de precisión. Ahora la mezcla elige muestras para piso, asfalto, puente y canal. Detectar aterrizajes en el paso fijo evita perderlos entre fotogramas. Verificar Web Audio y escucha en móvil.

### Medición de estabilidad en el tiempo · base 002dcf7

[CI 409](https://github.com/Alejolora25/juego-gta/actions/runs/52022924568) pasó 27 Node y 24 Chromium. TRACE_BATCH 20 1 120 confirmó 20 marcas en una malla de 40 triángulos y el reinicio sin marcas. [Visual 37](https://github.com/Alejolora25/juego-gta/actions/runs/52023284311) muestra el Patio con enfoque y +80 tras ocho piezas. Partida continua compara medianas de tres ciclos iniciales y tres finales por carga y resolución. Sin lecturas físicas de V3.

### Caja de carga desprendible · base ced71a3

La revisión ced71a3 añadió el seguimiento por tipo de ciclo. El camión ahora reutiliza la misma malla de la caja en dos estados. La caja y el chasis dañado con cabina independiente colisionan por separado y consumen el presupuesto global. La prueba del camión cubre desplazamiento, conservación bajo saturación y reinicio.

### Sitio estático de un solo origen · base d5218ef

Tras el camión d5218ef, build:offline genera además dist-local con módulos locales versionados y sus avisos. El flujo independiente sirve /juego-gta/ en loopback con las reglas de _headers, comprueba dos tiros en contextos de caché fría y caliente, aislamiento y solicitudes. Pendiente verificación. No se desplegó en un proveedor.

### Alpha 3 · evidencias y distribución · base dccf46c

Fechas y orden exactos en Git de feat/zona-cero-v3, PR 2 borrador. 353eca9 y 0a70662 incorporaron impactos y efectos. Tras CI 404 a 407 fallidos por el disparo vertical, f6a672b y siguientes pasaron CI 408 a 412. CI 412 en ced71a3 confirmó 29 Node, 24 Chromium, auditoría limpia, una muestra de aterrizaje de 430 ms, mezcla audible y los tres ciclos con 794 colisionadores. [Visual #40](https://github.com/Alejolora25/juego-gta/actions/runs/52023984238) confirma la carga del camión d5218ef. [Standalone #3](https://github.com/Alejolora25/juego-gta/actions/runs/52024177439) en dccf46c probó el archivo offline, dos visitas independientes del sitio bajo /juego-gta/ y cero bytes de transferencia de motores en la segunda. Evidencia en README y PERFORMANCE. Se versiona como alpha.3 sin cambio de dependencias. El entorno local no estuvo disponible durante esta reanudación. El trabajo y pruebas están en la rama y en Actions.

### Terminal colgada de una única baldosa · base 639d00b

La rama coincide con el PR 2, sin cambios adicionales remotos al recuperar 639d00b. CI 413–415 y Standalone 4 pasaron. Se reprodujo un caso adicional con 75 piezas conectadas que la regla anterior dejaba fijas. La comparación lógica con la nueva regla separó un panel y un grupo de 67, conservando siete piezas de pared. Se añadieron regresiones Node y Chromium y las tomas joint, jointFall y jointRest. El entorno local sigue indisponible, las pruebas de navegador se ejecutan en Actions.

### Atardecer opcional y comparación controlada · base b12976d

Visual 41 de b12976d muestra el bloque desprendido y la calle tras caer. Luz seleccionable con ?light=dusk, ajustes y banco. Atlas emisivo compartido ligado a cada panel. CSV y JSON conservan el estado. La referencia Xiaomi fuerza día y las tendencias separan ambientes. Pendiente revisar la captura comparada y la matriz móvil.

### Control de resolución y letreros · base 32b419c

CI 416 aprobó 30 Node y 25 Chromium. Visual 42 de 32b419c confirmó el cambio de ambiente, con el texto de azotea lavado. Se sustituyó la banda encendida por letras. Escala dinámica opcional, hasta 20 % por eje sin bajar de 0,72 salvo escala manual inferior. Dos ventanas lentas para bajar, seis fluidas para recuperar. Se excluyen pausa, carga, reinicio y banco. Simulación JS previa correcta, falta validar ajuste y móvil.

### Corte aéreo en los dos mapas · base 8f47e30

CI 417 aprobó 30 Node y 25 Chromium. Visual 43 generó las comparativas tras ajustar las letras. El modo Corte aéreo libera una carga de Pulso 25 por caída, ralentiza el tiempo durante un máximo de 0,75 s simulados, requiere una colisión real con el grupo en movimiento, emite dos señales PCM propias y guarda la menor cantidad de pulsos por mapa durante la sesión. Se mantienen separadas las acciones del modo Libre. Prueba automatizada del Patio con desprendimiento inducido, proyectil real, audio y reinicio pendiente en CI.

### Luces de contacto del Puerto y Patio · base 19d609a

19d609a incorporó Corte aéreo. El manifiesto de ciudad confirma 12 farolas y 5 vehículos. Una malla aditiva opcional dibuja 22 huellas, se actualiza al cambiar la máscara de objetos activos y se libera al cambiar de mapa. No se añaden focos dinámicos. Prueba de daños, restauración y cambio de luz en tests/sections.spec.js. Pendientes capturas y CI.

### Ruta táctil desde el punto inicial · base e52e3ad

CI 418 aprobó 32 Node y 25 Chromium. Visual 44 confirmó el HUD y el corte en una escena inducida. Visual 45 confirmó faros y lámparas. Prueba adicional en tools/capture.mjs con entradas táctiles de Chromium, sin qaHit ni cambio de pose. Se usa gravedad 2 y se registra PLAYER_ROUTE para contrastar los impactos simulados en JS con el juego integrado.

### Identidad de compilación y tirones · base f2cab31

CI 419 y 420 verdes. La 420 comprobó 33 Node, 27 Chromium y el audio AIR_CHALLENGE 2 1 [190, 530]. Visual 45 confirma los haces sin luces por objeto. f2cab31 añadió la prueba con entradas de pantalla. static-site.mjs añade versión y revisión al compilar. diagnostics.js y matrix.js registran los intervalos largos y la racha máxima, con pruebas y guía en BENCHMARKS.md.

### Candidata alpha 4 · base 8c511e9

La ruta de Visual 46 en f2cab31 completó Corte aéreo en cuatro disparos desde el punto inicial con tacto emulado y gravedad 2. Nueve imágenes de Chromium en docs/compare y README. La candidata incluye 8c511e9, nueva prueba de carga sin conexión e identificación de build. Próxima comprobación de la distribución por Actions. Se conservaron main y el borrador.

### Distribución y ampliación de compatibilidad · base 678e4e3

[Standalone 5](https://github.com/Alejolora25/juego-gta/actions/runs/52029374615) verificó 678e4e3 en frío y en caliente. ZIP [HTML](https://github.com/Alejolora25/juego-gta/actions/runs/52029374615/artifacts/17943696715) y [sitio](https://github.com/Alejolora25/juego-gta/actions/runs/52029374615/artifacts/17943677785) con caducidad de 14 días. Visual 47 repitió touchCut. lab/browser.mjs amplía Firefox y WebKit a alternancia de iluminación, cambio de mapa, tiro y reinicio con el reto seleccionado. Sin cambios al juego empaquetado.

### Comparación de compresión de los motores · base 96287d9

CI 422 pasó con 34 Node y 27 Chromium. [Laboratorio de navegadores 2](https://github.com/Alejolora25/juego-gta/actions/runs/52029559313) sobre 96287d9 en Mesa pasó en WebKit y Firefox. Ambos detectaron un lote de 22 huellas en el Patio y restauraron la luz diurna. El laboratorio de motores 6 automático también pasó. tools/local-site-check.mjs prueba los mismos dos motores con identidad, gzip 6 y Brotli 5, en seis navegaciones aisladas por códec. Ningún proveedor externo ni cambio al producto.

### HUD compacto y transferencia local · base 19f7232

CI 425 y Standalone 6 verdes. Brotli 5 redujo los dos motores de 4 789 591 a 1 301 389 bytes codificados en frío. Medición en PERFORMANCE.md. Se reserva espacio para FPS, objetivo de Corte aéreo y precisión. Validación de 14 zonas y dos capturas pendientes.

### Carrocería abierta y arbolado · base ebbabdc

ebbabdc en Visual 48 muestra HUD compacto y vertical con FPS y Corte aéreo en cuatro pulsos táctiles. Ahora las carrocerías rotas dejan ver los asientos, bordes de vidrio, bujes y capó plegado. Follaje orientado por parcela con 112 triángulos adicionales por árbol en el mismo lote. Sin cambios a Rapier. Revisar en Visual 49.

### Derrumbes con punto de contacto · base efb79be

Visual 49 verificó efb79be. La vista cabin mostró un asiento oculto por el marco y trees puntas excesivas. Ajuste de posición, color y silueta. Las secciones ahora exigen contacto del solver antes de fragmentarse, aplican polvo rasante y modulan el audio por tamaño, caída y presencia de vidrio. Pendiente comprobar el impacto, presupuesto y reinicio.

### Banco recuperable y medición de contactos · base 7d4780b

CI 426 y 427 en verde. Visual 50 (7d4780b) capturó polvo en el contacto de Rapier, cabina y silueta corregidas, más el recorrido táctil. Banco con resúmenes por pestaña, columnas GPU y conteo de fracturas por contacto. Validación pendiente de CI.

### Terrazas y fragmentos con acabados propios · base 86f52c0

CI 428 en 7d4780b pasó 34 Node y 27 Chromium. El Patio localizó un contacto y el Puerto completó dos fracturas, 111 piezas dañadas, 38 restos y 52 partículas en SwiftShader. Se añaden toldos y jardineras ligados al panel, además de distintos perfiles de escombro en el lote existente. Revisar tomas cercanas.

### Preferencias y enfoque móvil · base 80472b4

80472b4 modificó la geometría. El enfoque tiene sensibilidad propia, el navegador conserva controles y mezcla y permite restablecerlos. QA y banco siempre parten de sus valores independientes. Prueba nueva de recarga y aislamiento en 360 × 740.

### Audio bajo cubierta y geometría oculta · base e36ade6

86f52c0 pasó CI 429 (35 Node, 27 Chromium), incluyendo recarga y exportación. Visual 52 en e36ade6 confirma terrazas, escombros, controles y tomas de impacto. La mezcla ahora sigue el techo sobre la cámara, con filtro y eco gradual. La instrumentación compara el filtro antes y después de abrir una brecha. Se omitieron tapas interiores de llantas, triángulos degenerados y copias por cuadro del HUD. Falta medir.

### Empaquetado alpha 5 y laboratorio de alojamiento · base ecab90c

CI 430 en e36ade6 aprobó 35 Node y 28 Chromium. El Puerto registró 47 540 triángulos máximos, 65 llamadas y dos contactos frente a 44 954 triángulos de CI 429. ecab90c elimina caras internas y adapta audio. Se añade medición contra URLs de prueba existentes con control de versión, warmup, recarga, aislamiento y Worker. Primera validación prevista en localhost. Ni despliegue externo ni sustitución de V2.

### Evidencias de alpha 5 recuperadas · base b26b62f

b26b62f pasó CI 432 con 36 Node, 28 Chromium y npm audit sin alertas. Visual 53 de ecab90c recuperado desde Actions, con 15 tomas en README. Standalone 7 comprobó ambos formatos y el ensayo local de caché. PERFORMANCE registra cifras y límites. PR 2 en borrador. La mezcla requiere escucha física.

### Índice de pisos supervivientes · base a3f89a4

a3f89a4 conserva la evidencia de alpha 5. El índice conserva referencias a los pisos y consulta celdas de 4 unidades sin invalidaciones al reparar. En V8 pasaron las tres comprobaciones de soporte y techo, con comparación exhaustiva en ambos mapas. En Puerto se contaron 459 576 lecturas del estado de losas antes y 22 138 después para 1 824 consultas de centro y bordes. Es coste lógico, no FPS. Falta CI integrada.

### Cantos de las piezas y pintura de vehículos · base e34cc9c

En Visual 53 las roturas se veían oscuras y la chapa tenía el mismo patrón que el hormigón. Separación en dos regiones del atlas actual, grano independiente, variación de luz en la base de cada fragmento y desgaste en el color propio del vehículo. Sin cambios en cuerpos físicos ni dimensiones de la textura. e34cc9c contiene el índice de pisos.

### Contacto secundario de vehículos · base c233111

c2331117 superó CI 433 con 37 Node y 28 Chromium. Visual 54 confirmó chapa azul y áridos claros en las mismas cámaras. Se extrae la consulta Rapier común para una reacción por vehículo o carga que alcance mobiliario ligero. El contador vehicleHits distingue estos contactos y se añadió audio PCM original. Prueba sintética en el Puerto en curso.

### Dos opciones táctiles y vuelo · base 8d43887

8d43887 incorpora contactos de vehículos. Visual 55 pasó. Se añade disparo sostenido y agachado con un toque, desactivados inicialmente, con liberación al cancelar o pausar. El vuelo limita el vector combinado, adapta el texto del botón y evita saltar al volver. Validación de Chromium pendiente.

### Calidad de mediciones y suspensión de pantalla · base 4f5321b

4f5321b ajusta los controles. El banco distingue la acción ejecutada de la validez de sus condiciones y separa series de distintas revisiones. La referencia de reinicios sigue en 73,2 ms P99 al reproducir las condiciones y se rechaza al variar ajustes en la prueba V8. Se pide mantener la pantalla activa durante la serie cuando el navegador lo permita y se libera al terminar. Pruebas pendientes en Actions.

### Alpha 6 · mezcla de humo y contacto reproducible · base 2a28032

CI 434 de 8d43887 pasó 37 Node y 28 Chromium, falló el ensayo de choque contra farola por timeout. Se fija únicamente la aproximación del chasis para verificar el contacto del solver sin un segundo impacto inyectado. 2a28032 incorpora validación del banco. Se añade iluminación local del humo, descarte de sprites fuera de profundidad sin detener su vida, medición particleSkips y paquete alpha 6. Sin publicación.

### Alpha 6 · punto de evaluación · base 39ddabc

39ddabc pasó [CI 435](https://github.com/Alejolora25/juego-gta/actions/runs/52113426852) con 38 Node, 32 Chromium y npm audit limpio. El chasis alcanzó la farola a z 17,53 y produjo un solo sonido. [Visual 56](https://github.com/Alejolora25/juego-gta/actions/runs/52113419361) pasó. Se guardaron cinco vistas en docs/compare y README. [Standalone 8](https://github.com/Alejolora25/juego-gta/actions/runs/52113419359) comprobó HTML autónomo y sitio comprimido en bucle local. PERFORMANCE y TESTING recogen mediciones. PR 2 en borrador. Sin validación en GPU física, sin URL de ensayo externa y sin cambios de producción.

### Ambiente de costa y respuesta del canal · base 809011f

809011f conserva las evidencias de alpha 6. Se separan maquinaria del Puerto y tránsito del Patio. El agua se atenúa y panea según la cámara. Nuevo impacto de Pulso 25 con gotas y PCM, sin modificar colisionadores, daño ni presupuesto de partículas. Falta comprobar con la prueba de dos disparos y cambio de mapa.

### Alpha 7 · canal y puente · base 3649eb8

CI 436 de 809011f confirmó las 38 pruebas Node y 32 Chromium. 3649eb8 añade el sonido y las salpicaduras. Un material con normales desplazadas sustituye las líneas estáticas del agua. Muelles con defensas, franjas reflectantes ligadas a las barreras y dos cámaras de inspección. Se comprueba la liberación del canal al cambiar de mapa en Firefox y WebKit. Sin ampliación del mapa. Ensayos en curso.

### Reanudación · validación alpha 7 · base ec13622

ec13622 pasó [CI 437](https://github.com/Alejolora25/juego-gta/actions/runs/52115369102) con 38 Node y 33 Chromium, sin alertas de npm. Se verificaron impactos en agua y puente, cambio de ambiente y liberación del sonido de orilla tras reiniciar. [Visual 57](https://github.com/Alejolora25/juego-gta/actions/runs/52115362465) muestra agua y salpicaduras. Firefox y WebKit de Linux mantuvieron un solo canal tras cambiar de mapa en [Browser lab 3](https://github.com/Alejolora25/juego-gta/actions/runs/52115362514). [Standalone 9](https://github.com/Alejolora25/juego-gta/actions/runs/52115362453) superó inicio, disparo, reinicio y diagnóstico sin solicitudes externas. La copia GitHub es la recuperada. Cloud figura desconectado, sin acceso al árbol local ni URL de prueba.

### Sombras de contacto y transición al caer · base 469b0d6

469b0d6 conserva las seis capturas de referencia. Sustitución de placas oscuras bajo los coches y cajas por dos lotes de contacto de bordes suaves. Los estáticos se reconstruyen al cambiar las piezas o pilas. El móvil sigue grupos y chasis. Sin colisionadores ni luces extra. Añadidas comprobaciones de retirada y restauración en Chromium.

### Caída de restos al abrir otro piso · base 56dca57

56dca57 superó Standalone 10 y Visual 58. Comparadas las vistas del Puerto, chasis y aterrizaje. Regresión 438 en curso al preparar el cambio. Los restos siguen el paso fijo al abrirse el piso, conservan la velocidad si vuelve a cambiar el destino y reutilizan la malla con una subida por lote móvil y cuadro. Las secciones visuales sin cuerpo vuelven a consultar el apoyo. Cuatro pruebas de rubble pasaron en V8, incluida la retirada durante una caída. Falta validar con PlayCanvas en CI.

### Serie comparable y recuperación · base 0faa3fd

0faa3fd superó Standalone 11 y Visual 59. Regresión 438 de 56dca57 aprobada con 38 pruebas de Node y 33 de Chromium. La serie de referencia ahora exige ocho casos únicos, nueve reinicios con su cuadro posterior y una carga homogénea. Prueba de datos sintéticos en V8 aprobada. Se retienen columnas CSV que solo figuren en filas posteriores. Se añade una comprobación de recuperación en Chromium.

### Frentes de vehículos y aceras · base c49517f

CI 439 en 0faa3fd aprobó 39 pruebas de Node, 33 de Chromium, 0 vulnerabilidades notificadas. UPPER_GROUP 20 2 1 1, SECOND_DROP 1 2, WRECK_SHADE 186 [184,3]. El comparador se guardó en c49517f. Se aprovecha el espacio antiguo del agua en el atlas. Prueba de generación de coches y suelo del Puerto en V8, 8 274 triángulos originales, 9 970 con bordillos individuales y 9 046 con juntas en textura y nuevos frentes. Sin nuevos lotes ni cuerpos. Verificar fotos y coste de renderizado en CI.

### Partículas laterales y penacho del Pulso · base 4752930

4752930 superó Visual 60 y Standalone 12. Inspeccionadas acera, cupé y vehículo. La nueva prueba de recorte conserva la simulación y descarta sólo el envío de quads lejos del borde lateral. En V8, usando la misma animación nueva con y sin recorte lateral durante 300 cuadros a paso fijo, una ráfaga lateral acumuló 3 534 partículas-cuadro vivas en ambos casos. Pasaron de 3 500 a cero envíos de quad en esa vista. Es una prueba lógica con dobles de WebGL, sin estimación de FPS. El humo se desvanece al cruzar la cámara y el atlas conserva el mismo tamaño.

### La carrocería se oye donde cae · base 6d5bcec

6d5bcec superó Visual 61 y Standalone 13. Inspeccionadas las tres etapas visuales en la terminal y el contacto de restos. Se separan el origen del golpe y la posición de la chapa mientras se desplaza. Una posición reutilizable por chasis sin retener cuerpos en el mezclador. La atenuación se mantiene sin StereoPanner. El ensayo de navegador mueve el chasis tras un impacto y comprueba el paneo de las dos voces.

### Evaluación de juego en el teléfono · base 2f7a867

2f7a867 superó Standalone 14. CI 440 de 4752930 validó la recuperación de la serie Xiaomi. 40 pruebas Node y 34 de Chromium. Se incorpora formulario voluntario de nueve categorías con perfil, mapa, escucha y revisión de juego. Descarga independiente de las métricas. Campos y datos del teléfono sólo para control manual. Prueba de exportación y borrado en emulación táctil pendiente.

### Recuperación del formulario y ensayo entre navegadores · base 074fc2c

CI 442 aprobado en 2f7a867. En 074fc2c pasaron Visual 63 y Standalone 15. La regresión 443 pasó las 40 pruebas Node y falló al borrar una valoración completa. La microtarea podía leer radios aún marcados durante la acción predeterminada de reset. Se limpia el estado de salida al pulsar y se recalcula en la tarea siguiente. Se refuerzan las comprobaciones de las selecciones y segunda valoración a 360 px. Laboratorio Firefox y WebKit recuperado con verificaciones de sombras, escombros, partículas y formulario.

### Laboratorio portátil y recorrido táctil de Corte aéreo · base 4ec5dc1

4ec5dc1 superó Standalone 16 y laboratorio 4 en Firefox y WebKit Linux. Visual 64 perdió la sección del Patio en el tercer disparo (14 piezas). El cálculo aislado en V8 predice tres paneles y una sección inestable cuando la trayectoria está libre. La causa de ese impacto concreto no consta. Se guarda lastPulse, se espera la desaparición natural de restos previos y se exige el corte con cuatro disparos reales por tacto emulado. Se añade un HTML separado del juego para automatizar los tres motores en el teléfono. Mantiene 54 piezas y 640 × 360, rota el orden y guarda tiempos individuales.

### Alpha 15 · continuar una referencia interrumpida · base 5405c9f

4ec5dc1 y 5405c9f superaron CI 444 y 445 con 40 Node y 37 Chromium cada una. Visual 65 confirmó corte táctil en cuatro pulsos contra puerta, dos paredes y sección móvil. 24 piezas, un derrumbe. Laboratorio 10 pasó sus cinco pruebas con un ciclo de tres motores en el HTML separado. La referencia Xiaomi se puede retomar tras una pausa o una recarga con validación de versión y carga. Marcamos ensayos añadidos y preservamos copias parciales. Se amplía la prueba de archivo sin conexión. Pendiente CI.

### Alpha 16 · Pulso 25 en movimiento · base 9d795c4

9d795c4 pasó Standalone 17, sin solicitudes HTTP ni excepciones. Chrome emulado recuperó Reposo tras recarga, midió Exploración a 557 × 213 y exportó el JSON. HTML autónomo de 7 281 056 bytes. Se sustituye la esfera por un pulso original con anillo y cuatro aletas, reutilizable entre disparos. Estela y malla siguen el mismo paso de simulación con origen individual. El barrido central de Rapier se conserva. Se elimina la fábrica de primitivas que ya no tiene usuarios. Prueba aislada con dos pulsos en V8 aprobada. Falta CI y captura real.

### Alpha 17 · cruces del Puerto y visibilidad con lupa · base b0f5679

b0f5679 superó Standalone 18 y la mitad V3 de Visual 67, incluido el reaprovechamiento de un pulso en cuatro disparos. V2 agotó 30 s de navegación al abrir el Patio. Ahora se conserva la respuesta de los módulos versionados de jsDelivr entre cámaras del mismo trabajo de evidencia. No afecta a las pruebas de red. La primera captura de vuelo mostró la mira delante del pulso al usar lupa. Se limita la elevación bajo aumento. En V8, para los seis tramos del Puerto, las bandas de desagüe que cruzaban intersecciones pasan de doce a cero y las UV del asfalto siguen el sentido de marcha en ambos ejes. Mallas de vías de 660 a 696 triángulos con los mismos lotes y colisiones. Falta inspección de las nuevas imágenes.

### Alpha 18 · aviso en la unión y audio durante la caída · base 23f4207

CI 446 superó 40 pruebas Node y 37 Chromium. Visual 68 y Standalone 19 aprobados en 23f4207. Inspeccionados encuadre con lupa, cruce y cupé. El aviso podía sonar en el primer muro superviviente en vez del contacto de juego. La reproducción aislada en V8 confirma dos avisos en la puerta de la terminal y liberación de 67 piezas tras 0,65 s simulados. Se añade polvo del atlas en esa unión y se mueve el origen de la rotura junto con el grupo, sin cambiar su pivote ni duplicar voces tras un corte. Pendiente CI.

### Alpha 19 · tiempo simulado y avisos visibles · base bd92b4b

bd92b4b superó Visual 69 y Standalone 20. La captura sift mostró que el dintel ocultaba parte del polvo. Se corrige el origen según la cara exterior del adorno y se añaden motas dentro del presupuesto de partículas. En CI 445, el ensayo de reinicios había contado 10 033 ms simulados por mezclar pasos fuera de la muestra. Ahora la simulación toma la muestra antes del paso siguiente y conserva el sobrante. Se descartan consultas GPU entre ciclos. En V8, con uno, dos, tres, cuatro, siete y nueve pasos por cuadro, se registraron 600 pasos medidos y 10 000 ms simulados. Tiempo real y GPU se informan aparte. Pendiente CI.

### Alpha 20 · daños progresivos en vehículos · base 5ef255b

5ef255b pasó CI 450 (41 Node, 37 Chromium), Visual 70 y Standalone 21. Se comprobaron los dos avisos junto al dintel, el corte, la voz móvil y los 600 pasos de reinicio en 10 000 ms simulados. El nuevo estado del chasis conserva qué par de ruedas se separó según el impacto. Un pulso directo sobre un chasis desprende el otro par una sola vez y deforma los paneles laterales. La copia original de la celda permanece intacta. Siguiente control con disparos reales, pose inicial controlada por QA, limpieza de colisionadores y captura.

### Alpha 21 · pérdida del contexto gráfico y evidencias · base ef373d9

ef373d9 pasó Visual 71 y Standalone 22. Inspección de las ruedas en wreck y stripped, sin cambiar la V2 pública. Se conservan 29 JPEG de las ejecuciones 70 y 71. Ante pérdida de WebGL se detienen pulso, audio y simulación. Solo la partida permite reanudar manualmente. El banco descarta el ensayo interrumpido y deja exportar los anteriores. Pendiente comprobar la extensión WEBGL_lose_context en Chromium y la regresión completa.

### Alpha 22 · foco móvil de daño y sonido de chapa · base aaf43e6

ef373d9 superó CI 451 con 41 pruebas de Node, 38 Chromium y cero avisos de npm audit. aaf43e6 pasó Standalone 23 y Visual 72. CI 452 en marcha. El capó solo se pliega al perder el eje delantero y el portón al perder el trasero. El sonido y el humo usan el último extremo dañado en el sistema de coordenadas del chasis. Una voz de 28 080 muestras mono a 24 kHz sustituye el doble sonido genérico al desprenderse el segundo eje. En V8 el banco genera 26 muestras y shear da RMS 0,142. Prueba añadida con giro de 180 grados y recuento de voces. Falta escucha y medición física.

### Alpha 23 · personalización del banco y texturas · base 8c58be0

aaf43e6 pasó CI 452 con 41 Node y 39 Chromium. WEBGL_lose_context confirma la vuelta a pausa, el chasis conservado, la reanudación y el descarte de una medición. 8c58be0 superó Standalone 24. Personalizado ahora fija los controles por serie y exporta el filtro pedido y efectivo, suavizado concedido y presupuestos. En juego se ajustan atlas y mapa de sombras sin cambiar de escena. El suavizado depende de la creación del contexto. Se conservan los preajustes de referencia. Pendiente prueba del perfil en navegador.

### Alpha 24 · apoyo de la carrocería · base d913af0

CI 453 en 8c58be0 confirma 41 Node, 39 Chromium, una voz de chapa y giro del foco en 180 grados. Visual 73 mostró el pliegue posterior pero también un hueco bajo el vehículo sin ruedas. Las ruedas que siguen montadas usan dos cilindros del mismo cuerpo. Al separarlas solo queda la envolvente de la carrocería hasta su base visible a −0,49. La captura grounded y la comprobación de altura aíslan una calle libre de fragmentos. d913af0 pasó Visual 74 y Standalone 25. Se añade comprobación de ajustes personalizados sin red. El entorno local previo figura eliminado. Trabajo sincronizado mediante el conector GitHub y pruebas en Actions.

### Prueba de capacidades después de medir · base aa42687

aa42687 pasó Standalone 26. HTML sin conexión con escala 0,8, filtro efectivo 4×, sin sombras ni AA. Motores de 4 789 591 bytes sin codificación, 1 490 071 en Gzip y 1 301 389 en Brotli. Cero bytes de motores en la segunda visita bajo /juego-gta/ local. Nuevo ensayo aislado para leer un píxel de WebGL 2 en Worker y el resultado de una operación WebGPU en la visita caliente, tras liberar el juego. No cambia la ruta principal. Pendiente ejecución.

### Alpha 25 · recuperación del puente · base e709a2a

Rama y PR verificados en e709a2a. CI 454–456 aprobados. CI 456 pasó 41 Node y 40 Chromium. Altura del chasis 0,488 y artefactos de Standalone 27 disponibles. El ensayo de WebGL 2 con Worker devolvió un píxel verde. WebGPU no obtuvo adaptador. El equipo local anterior figura eliminado. Se recuperó del historial el cambio pendiente de puente, con asfalto, juntas, marcas y reflectores en cada panel. En la comparación de geometría, tablero y barreras pasan de 914 a 796 triángulos. Se corrige la cámara obstruida en Visual 75 y la altura de los bujes.

### Alpha 26 · acceso occidental · base 4cc3962

Rama y PR en 4cc3962. Visual 76 confirma el tablero, los bujes y la falta de continuidad de la carretera. Standalone 28 pasó sin conexión. Se prolonga la calzada con dos naves fuera del área jugable y se comprueba el sonido de pisadas en el enlace. Prueba de geometría en V8 en ambos mapas, 282 triángulos adicionales finitos, UV completas y 8 puntos libres. Nueva vista de rotura de barandilla. Se desplaza la cámara del chasis para evitar una rueda desprendida.

### Alpha 27 · horizonte y calles · base 186be6c

186be6c verificado en rama y PR. Visual 77 confirmó muelle, barandilla rota y ambos bujes en el mismo plano. Standalone 29 pasó. CI 457 aprobó 41 Node y 40 Chromium para 4cc3962. Se separan las vistas de las avenidas y las torres de fondo, con cuatro fachadas en la misma celda del atlas y ventanas emisivas coincidentes. Nueve salidas decorativas. V8 pasó tres pruebas de superficie y límites. Geometría del perímetro en ambos mapas de 2016 a 1710 triángulos. Agrupar el fondo en celdas de 36 reduce las celdas totales de buildCity de 107 a 91 en Puerto y de 103 a 87 en Patio. No equivale a draw calls visibles ni a una medición de GPU.

### Alpha 28 · ondas del canal y cámara de evidencia · base 87f7bed

CI 458 aprobó 42 Node y 40 Chromium en 186be6c. 87f7bed verificado en rama y PR. Visual 78 confirma el horizonte de día y de tarde y la continuidad vial. Standalone 30 aprobado. El encuadre spray vacío reveló que la cámara de evidencia se aplicaba después de descartar las partículas. La siguiente vista de QA se prepara antes de empaquetarlas. Espuma dinámica de impactos y pasos en el agua, una malla bajo demanda y cuatro ondas simultáneas. Prueba en V8 con dobles de malla y seis entradas consecutivas, 768 índices en Bajo o 1536 en normal. Se verificaron recorte, caducidad y limpieza. Falta confirmar render y sonido en navegador.

### Alpha 29 · comparación rápida en el dispositivo · base e069eb6

e069eb6 confirmado en rama y PR con Standalone 31 correcto. Comparación opcional de Bajo, Medio y Alto a tamaño normal. Tres cargas por perfil, nueve registros. La tabla mantiene la referencia fija V2 separada. V8 comprobó un lote sintético y descartó muestras incompletas, orientación distinta, adaptador distinto y reinicios insuficientes. Se añade una ejecución aislada sobre el HTML portátil sin red, con exportación JSON y CSV en Chromium. Datos de software exclusivamente.

### Alpha 30 · contacto del chasis con el canal · base 0b37119

0b37119 verificado en rama y PR. CI 459 pasó 43 Node y 40 Chromium sobre 87f7bed. En Visual 79 ya aparecen espuma y salpicadura. Las ondas se perdían en los brillos de la superficie. Se han ensanchado y se ha reforzado la corona de gotas. El chasis y la carga pasan a evaluar su primer contacto tras la caída en el paso fijo, con sonido y efecto de superficie. Se conserva el límite de una rotura encadenada por paso. V8 comprobó índices y límites con las dos calidades. Se añade una caída controlada al canal y otra sobre el puente desde QA. El canal es una superficie de juego, sin simulación de flotación.

### Alpha 31 · continuidad del gesto táctil · base 7a7d6af

Rama y PR verificados en 7a7d6af. CI 460 aprobó 43 Node y 40 Chromium. La matriz 1 con 0b37119 guardó nueve casos completos de 600 pasos en Chromium sin red con SwiftShader y las exportaciones JSON y CSV. Resoluciones de laboratorio 311 × 164, 432 × 228 y 604 × 319. Cada prueba de reinicios registró las nueve muestras siguientes. Se separan los punteros del lienzo y el botón de disparo. Se conserva el movimiento más reciente del dedo secundario para evitar un salto. Opción de giro rápido fuera de la lupa, apagada por defecto. En V8, 140 píxeles en uno o 70 eventos dan el mismo giro. Prueba de dos contactos en Chromium pendiente.

### Alpha 32 · salpicadura lateral y sonido de carrocería · base b6061e2

b6061e2 confirmado en rama y PR. Standalone 33 y Visual 81 correctos. En wetCar, la carrocería ocultaba el primer contacto. La salpicadura de vehículos ahora sale del borde del contacto y cuenta con sonido de agua y chapa. Reutiliza el banco PCM propio, un intervalo de 320 ms entre golpes de agua y el límite de partículas. Se añade una segunda cámara y el control de una sola voz de agua para las caídas consecutivas sobre el canal y sobre la calzada. Pendiente Chromium.

### Alpha 33 · espuma visible por ambos costados · base 5cecdd1

5cecdd1 está en la rama y el PR. CI 464 aprobó 44 Node y 43 Chromium, incluidas la transición de dedos y una voz de agua entre dos caídas. La recuperación de ambos ZIP, capturas 83 y HTML sin conexión 35, fue satisfactoria. Se inspeccionaron wetCar y wetSide. La primera vista ocultaba todavía la espuma por nacer en el neumático opuesto. Se conserva el punto de Rapier para audio y ondas y se distribuyen las gotas según el giro de la carrocería o la carga, sin más partículas. V8 pasó cuatro pruebas de superficie y giro. El entorno anterior sigue eliminado, no se pudo inspeccionar su disco.

### Distribución · módulos con versión por contenido · base 5929fce

5929fce verificado en rama y PR. En la variante web con motores locales se identifica el conjunto de módulos y estilos por el contenido. Se añaden reglas de caché y medidas de bytes independientes de los dos motores. V8 distingue cero y ausencia de datos. El ensayo de servidor cuenta peticiones HTTP y comprueba la navegación al banco para identidad, Gzip y Brotli, con visita adicional a Diagnóstico tras Brotli. No hay cambios de proveedor ni despliegue público.

### Alpha 34 · una sola ficha restante · base 2556901

2556901 verificado en rama y PR. Portátil 37 correcto. Cinco impactos sintéticos en la terminal del Puerto dejaban nueve paneles de planta baja, un único contacto y una sola losa debajo de la parte superior. El recuento anterior requería cinco losas de la misma planta e ignoraba el grupo superior. Se comprueba el mínimo de cinco por conectividad desde el enlace. V8 aprobó 13 casos, incluyendo los grupos de 62 y 67 piezas y la espera de 0,65 s. Falta contacto físico en Chromium.

### Alpha 35 · grupos visuales con contacto · base ce79852

ce79852 comprobado en rama y PR. Standalone 38 verde. Visual 84 muestra la espuma en dos ángulos. Standalone 37 midió 28 módulos y estilos, 268 238 bytes de transferencia en frío y cero en la segunda visita con cada una de las tres codificaciones de los motores. En saturación los grupos que dejan Rapier heredan posición, giro y velocidad vertical actuales. Se consulta la esquina inferior rotada y el centro de cara. El golpe de material usa el presupuesto de efectos existente, sin iniciar cadenas. Los contactos visuales se exportan aparte de los contactos físicos. Sin integración angular ni colisiones mutuas tras el traspaso. Cinco pruebas de escombros correctas en V8. Falta prueba de navegador.

### Puerto · secuencia conservada y referencia de grúas · base 5755de6

5755de6 verificado en rama y PR. CI 465 y 466 correctos, 46 Node y 43 Chromium en 466. Visual 86 guardó 68 imágenes. Se conservan doce capturas de las comparaciones 75, 83, 84 y 86. La foto intermedia del derrumbe se disparaba en la separación. Se pasa a esperar desplazamiento vertical o contacto y se fija una cámara para comparar grúas de día y al anochecer.

### Alpha 36 · grúas del Puerto · base 8d46afb

8d46afb verificado en rama y PR. Las dos grúas de fondo reciben celosías de frente, pórtico, cabina, balizas al anochecer y carros a distinta altura, en las mismas celdas y atlas. V8 comprobó 572 triángulos entre ambas, índices, normales, UV y límite exterior z < −59,9. Son decorativas, sin cambios de colisión. Standalone 39 verde.

### Alpha 37 · enfriamiento del chasis · base 45c3f0a

45c3f0a verificado en rama y PR. CI 467 pasó 47 Node y 43 Chromium. SINGLE_TILE 67 y LAST_DECK 62 tuvieron contacto. El primer aterrizaje de una carrocería caliente en el canal detiene nuevas llamas y emite vapor decreciente durante 1,65 s. El siseo espacial reutiliza la ventana de 320 ms y el límite de voces. El puente, la carga y los chasis fríos quedan fuera. PCM propio de 39 120 muestras mono, RMS 0,186 y pico 1 en V8. Las otras 26 muestras conservaron su primer canal. Se añaden contadores y control de reinicio.

### Alpha 38 · corrección táctil fina · base 9f1ece4

9f1ece4 verificado en rama y PR. CI 468 verde, 48 Node y 43 Chromium con VISUAL_CONTACTS 2/2. El giro rápido opcional vuelve a sensibilidad precisa al invertir la dirección o alternar la lupa. V8 con 140 px y retroceso de 20 px dio 22,548° y 20,248°. Se sueltan los gestos en curso al rotar y se conservan las preferencias. Pruebas ampliadas con dos dedos.

### Alpha 39 · extremos del canal · base 17248ff

17248ff verificado en rama y PR. Standalone 42 correcto. Visual 88 y 89 muestran la sustitución de las grúas y el movimiento del techo. Visual 90 muestra vapor sobre el coche. El fondo terminaba en un corte recto del agua. Se prolonga el mismo plano hasta dos esclusas lejanas con contenedores, en lotes de horizonte. Se conservan el área jugable y las ondas. La prueba detectó un pie de grúa en una salida vial y se desplazó el pórtico. Las 5 pruebas de paso y 13 de destrucción pasan en V8. Al limitar el relieve frontal de contenedores a una sola cara pasamos de 1 440 a 840 triángulos adicionales. Pendiente inspección en Chromium.

### Alpha 40 · reanudación de la matriz de perfiles · base 804d4ce

804d4ce verificado en rama y PR. CI 469 y 470, Visual 91 y Standalone 42 verdes. La comparación de nueve pruebas admite reanudación desde una secuencia válida de la misma compilación. Validación compartida para nueve ensayos completos y prefijos. V8 comprobó prefijos de 1–9, cambios de orden, versión, DPR y casos incompatibles. La nueva prueba Chromium usa datos sintéticos al recuperar ocho y rechaza el noveno al rotar. Falta confirmación de CI.

### Alpha 41 · medidas de CPU y temporizador GPU · base 788b0c9

788b0c9 verificado en rama y PR. CI 471 confirmó un siseo, enfriamiento y vapor en canal, sin nuevas voces ni enfriamiento en el puente. Visual 92 confirmó continuidad del canal. En diagnóstico, el coste de actualización, sincronización y efectos queda separado de la medida GPU. Las consultas guardan su fila de origen y se descartan al pausar o detectar discontinuidad. V8 pasó 17 pruebas de diagnóstico incluyendo consultas retrasadas y una lectura válida de cero. Faltan navegador y dispositivo físico.

### Matriz portátil · prueba de recuperación · base 9e181f3

9e181f3 verificado en rama y PR. Se añade una interrupción automática tras la primera exploración y recarga del HTML sin red. La prueba exige un resumen sin cuadros y ocho ensayos nuevos con cronometraje. Este recorrido comprueba recuperación y no se usa como prueba térmica.

### Alpha 42 · recuperación confirmada y carga paralela · base a93d949

GitHub y PR #2 coinciden en a93d949. CI 476 aprobó 50 Node y 44 Chromium, sin alertas npm. STEAM dio un siseo en el canal y ninguno adicional en el puente. AIM_CORRECTION dio 2,30°. Matriz 2 en Chromium sin conexión y SwiftShader recuperó un resumen y completó del 2 al 9, con 600 pasos por caso y nueve muestras tras reinicios por perfil. Cero muestras GPU en los ocho ensayos reanudados. No son tiempos de GPU. Artefacto 18103658457 en ejecución 52425478977. El disco anterior está eliminado. Se reconstruyó desde el historial la modificación pendiente de precarga de ambos motores para dist-local y medición de bytes codificados de módulos con tres codificaciones en localhost. V8 pasó 17 pruebas. Pendientes comprobación de precarga, dispositivo y proveedores.

### Alpha 43 · distinguir muestras ausentes y sesiones interrumpidas · base c4293a4

c4293a4 verificado en rama y PR. Standalone 46 aprobó el HTML portátil pero falló el ensayo web al exigir initiatorType link. Chromium indicó other para los dos motores. La nueva prueba retiene main.js en una página aparte y exige las dos respuestas antes de soltarlo. Los picos de medición sin datos dejan de sustituirse por cero. Se separan el estado del ensayo y la disponibilidad GPU en JSON y CSV. V8 aprobó 18 pruebas de diagnóstico.

### Alpha 44 · preservar la última medición compatible · base d236cc5

d236cc5 verificado en la rama y en el PR #2. La misma validación de orden, carga, ventana y fotogramas protege los dos preajustes desde el primer ensayo, incluso antes de recargar. Una incompatibilidad deja intactos los resultados válidos. La exportación distingue el estado del conjunto y de cada ensayo, su posición, el objetivo, el número de registros y si incluye muestras. Las copias antiguas sin estado quedan como unknown. V8 aprobó las 18 pruebas de diagnóstico. Se añadieron comprobaciones en Chromium para descargar antes y después de reanudar.

### Alpha 45 · salto al aterrizar y al salir del borde · base 2eee007

2eee007 verificado en la rama y el PR. Ventanas de 120 y 80 ms con el reloj fijo de Rapier. V8 aprobó tres casos de consumo y caducidad. Prueba nueva con dos pulsaciones y caída en cámara lenta pendiente de Chromium. Standalone 47 verificó la precarga de los dos motores antes de main.js, la segunda visita sin transferencia de módulos y el archivo sin conexión.

### Evidencia persistente del Puerto y tiempos de recuperación · base 5ec84a6

5ec84a6 verificado en rama y PR. CI 477 aprobó 50 pruebas Node y 44 Chromium. Standalone 48 aprobó alpha 44. Guardados nueve JPEG de Visual 88 y 94 en docs/compare, enlazados desde README. PERFORMANCE registra las ocho mediciones nuevas de la Matriz 2, con el primer resumen separado, y los bytes de Standalone 47. Se conserva la referencia V2 por separado.

### Alpha 46 · paneles y caja de carga · base d7e811c

d7e811c verificado en la rama y en el PR. Paneles de puerta de carga, reflectantes, escalones, paso de rueda interior, suelo acanalado y portón de la camioneta. La baliza del camión sigue al techo hundido. Se reutilizan los lotes y los cuerpos actuales. Comprobación V8 de índices, atributos y valores finitos en los cinco vehículos intactos y destrozados. Diferencia total de 158 triángulos en la flota intacta del Puerto antes del descarte de cámara. Pendiente contraste visual. Standalone 49 pasó el salto integrado en la compilación, sin validar por sí solo la mecánica.

### Alpha 47 · contadores por cuadro · base 8d530bf

8d530bf verificado en rama y PR. Se detectó un desfase de un cuadro en triángulos y llamadas, independiente de las consultas GPU ya asociadas. El diagnóstico cuenta primitivas e instancias en la presentación actual y termina los ciclos después de postrender. Los intervalos del hilo principal y la cobertura GPU se informan por separado. Ver PERFORMANCE. V8 aprobó 19 pruebas de diagnóstico. Pendiente validación en Chromium.

### Alpha 48 · movimiento de secciones y ruedas separadas · base 4c6d0ce

4c6d0ce verificado en rama y PR. Standalone 51 verde. CI 478 de d236cc5 pasó 51 Node y 44 Chromium. Visual 99 confirmó paneles, caja y separación de carga. El corte aéreo ahora conserva la velocidad local de cada grupo y fragmento, incluida la rotación del bloque previo. Mismo criterio para la parte superior del derrumbe y el segundo eje. Se conserva el pivote visual. 14 pruebas de destrucción en V8, incluida una rotación que da resultados opuestos en ambos extremos. Falta integración Rapier en Chromium.

### Verificación de exportaciones sin conexión · base 72ff025

72ff025 comprobado en GitHub y el PR. CI 479 pasó 51 Node y 44 Chromium, incluidos el rechazo por cambio de ventana y las exportaciones. Se guardan cinco nuevas capturas de los vehículos de Visual 94 y 99. El flujo Mobile profile matrix ahora conserva el JSON anterior a la recarga y el recuperado para verificar igualdad, las nueve posiciones, las muestras de renderizado y la ausencia de tiempos GPU sustituidos en CSV.

### Alpha 49 · sonido detrás de paneles destructibles · base 16ace93

16ace93 verificado en rama y PR. CI 480 pasó 54 Node y 45 Chromium. En cámara lenta la segunda pulsación a 1,789 de altura se conservó hasta el aterrizaje y la cámara volvió a superar 2,4. El audio espacial consulta los paneles que sobreviven entre oyente y fuente. Filtro y nivel se actualizan por voz, como máximo tres voces en Bajo y seis en los demás, sin cambiar las acciones del jugador. Sin muestras sonoras externas. Verificación sintáctica V8. Nueva prueba de Web Audio y Rapier pendiente para la misma cola antes y después de abrir la puerta.

### Alpha 50 · iluminación y movimiento de las explosiones · base 77112a0

77112a0 verificado en rama y PR. Matriz 3 en 16ace93, ejecución 52482258345, artefacto 18128068952. La descarga inicial de 135 cuadros conservó el mismo resumen al recargar y terminar. Nueve ensayos de 600 pasos, orden y CSV correctos. La comprobación cubrió también llamadas y triángulos del último cuadro. Visual 101 muestra el hueco y el perímetro durante la caída. En las explosiones se ajusta el núcleo del atlas, la longitud de las estelas y la iluminación vertical del humo durante el giro. Se reutilizan la misma malla y el mismo número de partículas. Sintaxis V8 correcta, comparación de imagen pendiente.

### Alpha 51 · reinicio del banco en un paso reproducible · base 2509648

2509648 verificado en GitHub y el PR. CI 483 pasó 55 Node y 45 Chromium. La petición de reinicio diferido podía dejar que el fotograma ejecutara pasos adicionales del mundo anterior y perder la fracción de tiempo acumulada. La ruta automática ahora corta después del paso solicitado y guarda el remanente. Se añaden resetAfterStep, scheduledResets y una aserción sobre las nueve fronteras en Chromium. Las 19 pruebas de diagnóstico pasaron en V8. Sin cambios en el reinicio manual de juego.

### Alpha 52 · liberación de voces y recuperación continua · base e64b4b1

e64b4b1 verificado en GitHub y PR. CI 484 de 72ff025 aprobado con 56 Node y 45 Chromium. Cortes, contactos y ruedas confirmados con Rapier. El mezclador desconecta las voces canceladas en la misma operación aunque el reloj de audio esté suspendido. Continuous recovery comprueba al reiniciar que se mantienen los dos ambientes y dos filtros permanentes, sin voces de golpe, paneos ni filtros espaciales pendientes. Los contadores de nodos conectados no son una medición de memoria.

### Reanudación · verificación de recursos y memoria · base 701b8df

701b8df confirmado en la rama y PR #2. CI 489 aprobó 56 Node y 46 Chromium, puntuación 510 → 510, nueve reinicios programados y nueve intervalos posteriores. La frecuencia del filtro de puerta pasó de 1150 a 16428 Hz. Visual 104 cancelado, 105 y Standalone 56 correctos. Continuous recovery 6 (52483599020) completó 54 ciclos en 123,44 s con 18 derrumbes, 9 interrumpidos y 9 completos. Tras restaurar, 794 colisionadores, 0 voces, 0 paneos, 2 ambientes y 2 filtros. Se observaron 73 VAO vivos en cinco controles. El heap creció de 16 757 060 a 17 817 584 bytes. Se añade comparación de recuentos por clase en el runner de Chromium para investigar la tendencia. No se guardan volcados. La máquina local anterior ya no está accesible. Se trabaja con el conector GitHub y Actions. Guardadas ocho capturas reales de Visual 101 y 103.

### Alpha 53 · cantos de los forjados tras un impacto · base fd9fb34

fd9fb34 confirmado en la rama y PR. Los paneles vecinos conservan una máscara de cantos, incluso si pasan a una sección móvil. El reinicio limpia la máscara y recupera la malla original. Ensayo en V8 del impacto de la terminal en (0, 1.4, 0) con radio de juego 3,65. Cinco bordes expuestos añadieron 290 triángulos al lote, sin luces, cuerpos ni entidades adicionales. Pasaron las tres pruebas específicas de oclusión. Falta inspección de la captura en Chromium y contrastar el censo de memoria.

### Alpha 54 · integridad de los reinicios en exportaciones · base 8ae6ead

8ae6ead confirmado en GitHub y PR, Standalone 57 correcto. Continuous recovery 7 de fd9fb34 (52580437958) completó 64 ciclos en 121,08 s de Chromium, 21 derrumbes, 11 interrumpidos y 10 completos. Controles tras GC con 73 VAO vivos en los seis puntos, 238 buffers, 15 texturas y 8 programas al inicio y al final. Tras restaurar, 0 efectos, 0 paneos, 2 bucles y 2 filtros. Heap de 16 840 760 a 17 890 756 bytes. Mayor incremento por clase en el censo de V8, code +1 011 528 bytes superficiales. El número de bloques JSArrayBufferData se mantuvo en 316 con 196 608 bytes más. Son medidas distintas, no se pueden restar para descartar fugas. La validación de paso y orden de reinicio pasa del test al comparador y al informe. 20 pruebas de diagnóstico superadas en el entorno V8. Se amplía Mobile profile matrix para comprobar las tres secuencias y el CSV después de recargar.

### Alpha 55 · interacción con restos asentados · base eec0365

eec0365 sincronizado. CI 491 de 8ae6ead aprobó 57 Node y 46 Chromium con corte de techo 510 → 510. Visual 106 confirma los cantos desde la calle y en altura, comparativa en README. Standalone 58 y Mobile profile matrix 4 (52581398953) correctos para alpha 54. El primer resumen de 101 cuadros sobrevivió a la recarga del HTML. Se completaron los ocho restantes. Nueve ensayos de 600 pasos con 311 × 164, 432 × 228 y 604 × 319 en software. Las tres secuencias de nueve reinicios se validaron por paso, con celdas vacías donde faltaba GPU. El ensayo anterior de 135 cuadros corresponde a otra ejecución. En alpha 55 Pulso 25 puede volver a levantar restos asentados sin cuerpos nuevos ni otra recompensa. Seis pruebas de escombros aprobadas en V8, incluida la pérdida de suelo durante el salto. Se añade prueba de proyectil real en el Patio y cuatro tomas de la interacción.

### Alpha 56 · reinicio del eco y de restos en movimiento · base 231116b

231116b confirmado en la rama y PR #2. CI 490 terminó con 56 Node y 46 Chromium, sin vulnerabilidades. La desconexión de las voces no vaciaba las muestras ya recibidas por el retardo de 167 ms. Tras un efecto se retira la ruta de eco completa al restablecer y se conserva la de ambiente. El siguiente reinicio silencioso reutiliza el nuevo retardo. Prueba de conexiones con dobles de Web Audio en V8, 120 impactos y 240 reinicios. Se mantuvieron 2 fuentes, 1 retardo, 2 filtros y 0 paneos, y ninguno de esos nodos conectado después de destruir. La prueba real en Chromium verifica el cambio de mapa mientras el reloj está suspendido. Continuous recovery incluye un disparo tras cada derrumbe completado y comprueba al restaurar la ausencia de puntos, marcas, partículas y montones en vuelo. No equivale a escucha en el teléfono.

### Compatibilidad del segundo impacto · base 13af467

GitHub confirmó 13af467 en la referencia y en el PR, padre 231116b. La primera lectura devolvió la cabecera anterior. Se volvió a consultar sin repetir la escritura. Visual 108 produjo 76 tomas. Las cuatro del Patio muestran el fragmento frente al humo y el polvo al volver. En README se incluyen las imágenes de 231116b. Standalone 60 de 13af467 pasó sin errores de carga, HTML portátil de prueba en el artefacto 18171021286 y distribución web en 18171615374. El laboratorio incorpora la misma interacción de escombros y la limpieza tras reiniciar en Firefox y WebKit, ambos en Linux con Mesa.

### Alpha 57 · recuperar la copia anterior si no cabe la nueva · base b58ac29

b58ac29 confirmado en rama y PR. CI 492 aprobó 58 Node y 46 Chromium. Laboratorio de navegadores 5 (52583224346) aprobado en Firefox y WebKit Linux con Mesa. Ambos levantaron 10 piezas con el segundo disparo del ensayo de restos y mantuvieron 510 puntos. Tras reinicio, 89 colisionadores, cero puntos, montones y partículas. Continuous recovery 8 (52582830645) en 13af467 completó 85 ciclos en 121,16 s, 28 derrumbes y 14 impactos sobre restos. 73 VAO vivos en ocho comprobaciones, 106 escuchas DOM y 240 buffers al inicio y al cierre. Tras cada reinicio, 0 voces, 0 paneos, 2 ambientes, 2 filtros y 1 retardo. Memoria JS tras GC de 16 865 268 a 18 060 404 bytes con máximo observado de 18 109 516. Se amplía la recuperación de sessionStorage con escritura alterna y confirmación antes de retirar la copia anterior. En V8 se simularon fallos de escritura de datos, contador y clave activa. Se añade prueba de Chromium y segunda recarga del HTML tras nueve ensayos.

### Regresión aislada · impacto sobre escombros · base f8ab7ed

f8ab7ed confirmado en GitHub y PR. En CI 493 de 231116b, 59 Node aprobadas y 45 de 46 Chromium. La comparación del Patio leyó 510 y 520. Reproducción en V8 con buildCity y damage de la rama. El derrumbe deja 510, las 18 sondas de marcas rompen un objeto en (-11, 22) y suman 10 antes del disparo. El segundo impacto al centro mantiene 520. Se mueve el ensayo de marcas después de validar el segundo impacto. Se exigen 510 puntos y la misma cuenta de piezas rotas. No se cambia la lógica de puntuación. Los CI intermedios anteriores contienen la misma secuencia de prueba.

### Alpha 58 · comodidad en primera persona · base 45f946a

45f946a confirmado en rama y PR. El laboratorio Mobile profile matrix 5 de f8ab7ed (52583861441, artefacto 18172685131) mantuvo el resumen original de 151 cuadros y terminó ocho ensayos, FIELD_RELOADED 9 9 tras segunda recarga. Standalone 61 aprobado. CI 494 confirmó ECHO_RESET [1,1] → [1,2] al cambiar de mapa en pausa. Conserva el fallo previo de marcas en el ensayo de restos. Se añade vista estable y vibración táctil opcional ante un disparo aceptado. La vibración queda desactivada en los benchmarks. 20 pruebas de diagnóstico pasaron en V8. Se añade prueba móvil que simula el rechazo de la API sin bloquear el disparo. La emulación no verifica vibración física.

### Reanudación · dos generaciones del Puerto · base d7dd0e0

Rama y PR en borrador en d7dd0e0. CI 498 aprobó 59 Node y 47 Chromium, incluido rechazo de vibración y 510 → 510. Matriz 5 confirmó segunda recarga 9/9. Standalone 62 y Visual 111 correctos. Dos comparativas aún exigían 790 colisionadores a todas las versiones. Se conservan 790 en referencias históricas y se comprueban 794 en el Puerto actual, la restauración contra el inicio y el calendario V3. Tiempos de SwiftShader, sin atribuir cambios a una sola causa.

### Alpha 59 · comodidad visual independiente · base e89bcce

e89bcce confirmado. Nuevo ajuste de destellos. Atenúa fogonazo, onda y brillo, conserva el humo, los restos y el orden aleatorio, y apaga la luz local de impacto. Se comprueban preferencia del sistema, recarga, cuota agotada, ausencia de vibración y postura del lanzador durante un disparo en Chromium táctil. Prueba enviada a CI, pendiente de resultado.

### Alpha 60 · sombras y giro de escombros · base cb9b38c

cb9b38c confirmado en rama y PR. Las comparaciones 52683954141 y 52683953985 de e89bcce pasaron. Ver PERFORMANCE.md, con menor tiempo de reparación y menor FPS general de V3 en software. Los restos elevados giran y recuperan su pose al caer. Sus contactos se desvanecen sobre la superficie de destino dentro de las 40 sombras existentes. Se amplía la prueba de reimpacto y se registra softFlash entre los ajustes medidos.

### Alpha 61 · detalle por distancia · base 795015e

795015e confirmado en rama y PR. Standalone 64 y Visual 113 aprobados. Revisados heapArc y heapRest con la vista de Visual 111. En la geometría lógica del Puerto sin oclusión se contaron 21 696 triángulos de paredes y 12 896 de cristales. Ahora Bajo y Medio omiten únicamente los cantos delgados de adornos lejanos con un rango dentro del mismo buffer. Se mantienen ambas caras anchas, los cuerpos y las piezas desprendidas. El contador trimmedTriangles abarca todas las celdas, incluso fuera de cámara. La comparación real usa las llamadas WebGL del mismo encuadre. Pendiente CI.

### Alpha 62 · orden de copias y exportación · base 2d1a786

2d1a786 confirmado. CI 499 y 500 pasaron. En 500, 59 Node y 48 Chromium, COMFORT 13 0 false 91 1. Movimiento del lanzador nulo en los 13 cuadros observados, sin luz puntual, partículas visibles y un disparo. Se añade identificador de serie local e índice por resumen. Ante fila duplicada o ajena se recupera el prefijo íntegro. Las copias antiguas sin índices se migran en una segunda partición al continuar. CSV de cuadros y series incluyen softFlash. Pendiente repetir comparativa portátil tras el cambio de formato.

### Alpha 63 · mezcla de impactos y recuperación de audio · base 03939b2

03939b2 confirmado. Visual 114 aprobado, revisadas las dos vistas del hotel. Se separan impactos fuertes y eco del nivel de pasos, ambiente y recarga. La recarga tiene prioridad en el límite de voces. Un fallo al crear AudioContext deja la partida operativa y permite reintentar desde Reiniciar o Reanudar. Se comprueban los tres ajustes en el laboratorio Firefox/WebKit y se simula un bloqueo inicial del contexto en Chromium. Pendiente escucha real.

### Alpha 64 · desglose y mejores intentos · base f1f4723

f1f4723 confirmado. Laboratorio 6 en Linux aprobado en Firefox y WebKit. CI 501 aprobó 59 Node y 48 Chromium, RUBBLE_SHADE 10 → 0, RUBBLE_RETURN 510 → 510. Mobile profile matrix 6 (52685684096, alpha 62) recuperó el primer resumen de 101 cuadros y los nueve ensayos tras la segunda recarga. Puntuación con los mismos valores por pieza, derrumbe y vehículo, visibles por separado en pausa. Se conserva el récord por mapa y reto en juego ordinario. Laboratorios en memoria. Pruebas de disparos, cambio de mapa y recarga en curso.

### Llantas y ópticas por carrocería · alpha 65 · base bf65ab2

Se sustituyen cilindros interiores y cajas de luz por aros biselados, radios y lentes sobre la carrocería. El recuento de geometría de los cinco vehículos intactos del Puerto antes de ocultación pasa de 7778 a 6222 triángulos y de 10916 a 11068 vértices. No equivale a medir FPS. CI 502 comprobó por WebGL el recorte de molduras lejanas de 50764 a 48780 triángulos y restauración en proximidad. Portátil 68 aprobado.

### Intentos independientes · alpha 66 · base 140e541

140e541 verificado en rama y borrador. Los contadores de Trío y 1500 avanzan también en modo libre. La selección en pausa ahora muestra el récord del modo sin atribuirle puntos previos. Elegir otro reto y confirmar crea un intento limpio. Volver a la opción original antes de confirmar conserva el intento. Libre deja explorar los daños. Se añade la ruta táctil a la prueba Trío.

### Alpha 67 · aros compartidos y pausa móvil · base 693a8ba

693a8ba, CI 507 (59 Node, 51 Chromium), Visual 119 y portátil 70 aprobados. El PR #2 coincide con la rama. Tras la eliminación del entorno no es posible inspeccionar archivos sin commit. Se comprobó la pausa con 490 = 240 + 250, ayuda parcialmente fuera de pantalla. Ahora se comprueban los límites en 800×420, 660×350 y 480×270. La llanta conserva su diseño en vuelo. Puerto, cinco coches intactos antes de ocultación, 6222 → 6246 triángulos, 11068 → 9980 vértices. Nuevo laboratorio ABBA de geometría con 8 cuadros de calentamiento y 24 medidos por ejecución.

### Continuidad y medición de vehículos · alpha 67 · base 776daf4

776daf4 verificado en rama, base 21d64ec. Portátil 71 y [vehículos 1](https://github.com/Alejolora25/juego-gta/actions/runs/53001150226) correctos. Geometría estática 39.024 bytes menos, mismo atlas y 49 llamadas en la vista del cupé. Medición de software, GPU sin dato. Se conserva la referencia de las 32 secciones y sus criterios en V3_REQUIREMENTS.md.

### Alpha 68 · conservar el mapa pausado · base 530ae0e

530ae0e sincronizado con las 32 secciones y las capturas. En pausa, el escenario se selecciona sin destruir el mundo. Se aplica al confirmar. Volver a la selección inicial conserva puntuación, estado de ruedas, posición y daños. La prueba del eco comprueba que elegir provisionalmente no libera el efecto, y que el cambio confirmado sí lo libera. La recuperación de celdas se comprueba tras confirmar. En curso pruebas de Chromium e imágenes de selección.

### Alpha 69 · quinto pulso con disparo sostenido · base af7908f

af7908f confirmado en el borrador. Si el quinto pulso aún está en vuelo, hay inestabilidad o grupos en caída, la repetición automática en Trío y Puntos espera al resultado del reto. Se permite el sexto disparo deliberado y se conserva el comportamiento de Libre y Corte aéreo. Dos pruebas de reglas y recorrido táctil apuntando al cielo en Chromium. Sin cambios en los valores de la puntuación.

### Alpha 70 · inestabilidad de la terminal con cristales remanentes · base ed022a0

ed022a0 verificado. CI 508 y Visual 121 aprobados. En 1200 recorridos sintéticos del grafo de la terminal con semilla 25 se observaron 17 con más de 64 piezas, cuatro fichas de base o menos y sin aviso. Tras separar el recuento del vidrio elevado en este caso quedaron cero en la misma muestra. Prueba específica de dos avisos, plazo conservado, seis piezas y una isla de 67. Captura corners en validación. No es una medición de GPU.

### Recuperación de ruedas, carga y puntuación · base d5096cd

d5096cd verificado. Se añade el vehículo de carga al ensayo continuo de liberación de recursos. Cada ciclo compara bytes de mallas Block originales, colisionadores, fórmula de puntos, cuerpo de vehículo, dos ruedas, carga y estado de retos, además de audio y escombros. Sigue siendo un ensayo de vida de recursos, sin extrapolar a memoria gráfica total.

### Alpha 71 · primera expansión del humo y lectura del impacto · base bd59262

bd59262 confirmado. Los penachos tardan más en ocultar el núcleo. Se estrechan los extremos incandescentes y se gradúan los tonos de las llamas en la misma malla, sin otro material, luz ni partículas. El ajuste de destellos desactiva el realce. Se añaden ignition y cinders a la cámara original del coche y se conservan las capturas de la terminal y el chasis.

### Cambio de ambiente y prueba prolongada · base d369b88

CI 510 pasó 59 pruebas Node y 50/51 Chromium. El ensayo de sonido consultó salpicaduras ya vacías por el reinicio anterior. Se comprueban los dos bucles del Puerto al previsualizar y los del Patio al sustituir realmente la escena. Recuperación 9 (53002951296) completó 93 ciclos con 31 reinicios de camión y 31 derrumbes. Tras restablecer quedaron dos bucles, dos filtros, cero voces de efectos y 73 VAO vivos en las nueve muestras. Visual 123 confirma la caída completa de la sección en tres tomas.

### Récords entre pestañas · alpha 72 · base deb9ed5

deb9ed5 verificado en rama y PR. Cada mejora compara el último dato legible, ignora valores imposibles del Trío y distingue un récord de sesión cuando el navegador bloquea lectura o escritura. No se reintenta cada fotograma. Tres pruebas nuevas pendientes de CI. La comparación previa reduce el riesgo entre pestañas, sin transacción atómica entre procesos.

### Pulso 25 · alpha 73 · base aa725da

aa725da confirmado en GitHub. Aros indexados, iluminación de vértices continua, esmalte, ocular y tapa posterior en relieve. Carcasa y cartucho juntos pasan de 8.976 vértices, 4.368 triángulos y 169.824 bytes de atributos e índices a 6224 vértices, 4426 triángulos y 126140 bytes. Conteo de la función de geometría, sin contar el proyectil, sin materiales ni envíos adicionales. Pendiente evaluación visual con y sin lupa.

### Deshacer selección · alpha 74 · base 33c8c25

33c8c25 verificado en rama y PR. Deshacer cambio restaura mapa y modo a la vez con un toque. Se comprueban controles, récord y objetivos al deshacer en pausa y se añade una segunda pestaña a la prueba ordinaria. CI 511 y 512 confirmaron LAST_PULSE 5 true 6 finished. En ambas falló únicamente el control de ambiente anterior a deb9ed5. Standalone 76 y Visual 126 aprobados en aa725da.

### Reanudación · aislamiento de pestañas · base 93a8135

93a8135 verificado en la rama y el PR. CI 515–517 aprobados, el último con 65 Node y 52 Chromium. El 518 pasó 65 Node y 51 Chromium. La única excepción fue abrir una segunda pestaña en un contexto de página única de Playwright. Ahora se crea y cierra un contexto compartido explícito. Visual 128 confirma la tapa de Pulso con y sin lupa, Deshacer cambio a 480 × 270 y Corte aéreo con cuatro pulsos y 490 puntos. Standalone 78 correcto. El entorno anterior no está disponible para revisar ficheros locales.

### Ventanas e interiores · alpha 75 · base 11a1244

11a1244 confirmado en rama y PR. Se distinguen paneles laterales y traseros por su función. Persianas, cortinas y reflejos aprovechan el atlas existente. Las repisas y perfiles siguen al panel. Evaluación aislada de facade con los datos de buildCity, sin oclusión entre paneles, misma cuenta en estático y en movimiento. Puerto, 416 piezas, 69.394 → 70.562 vértices y 34.592 → 35.176 triángulos. Patio, 13 piezas, 2.864 → 2.912 y 1.432 → 1.456. Índices y atributos finitos. Sin cambios de colisionadores ni texturas nuevas. Revisar el impacto en pantalla.

### Lecturas GPU y recuperación · alpha 76 · base dea8a4a

dea8a4a verificado en rama y borrador. Standalone 79 aprobado. El temporizador recoge los resultados listos hasta la primera consulta pendiente, sin esperar al controlador. La tabla muestra cobertura y la serie exporta gpuMissingFrames. La recuperación conserva el prefijo si un campo opcional corrupto rompería el formato. Pasaron 13 comprobaciones aisladas de los dos nuevos casos en V8. Pendiente ensayo real en Chromium.

### Postura retenida por un techo · alpha 77 · base 5ae9f5e

5ae9f5e confirmado en rama y PR. El controlador usa el tamaño efectivo de la cápsula tras comprobar el espacio superior. Se conserva el descenso suave y se limita la cámara ante obstrucciones. Velocidad, pasos, balanceo e indicador táctil responden a la postura real. Se reutiliza la forma de consulta para levantarse. Prueba nueva en Chromium con mundo Rapier aislado, techo temporal, carrera y liberación. Falta resultado.

### Recarga y reflejos del sonido · alpha 78 · base 1490023

1490023 confirmado en rama y borrador. CI 519 superó 65 Node y 52 Chromium incluida la persistencia entre pestañas. Visual 129 (88 capturas) confirma cortinas, reflejos traseros e integración en la sección caída. Standalone 81 correcto. Recarga original de 9.600 muestras a 24 kHz, con deslizamiento y cierre en la misma voz. Comparación PCM aislada del canal 0 de cada clip, solo cambió cell. Pico absoluto de 1 a 0,86. Retorno del filtro de eco existente ligado a techo y distrito. Sin nuevos archivos de sonido ni voces. Falta verificar el filtro en Chromium y valorar la mezcla en el Xiaomi.

### Evidencia persistente y verificación de recuperación · base 059274c

059274c confirmado en rama y PR. Se conservan 12 capturas reales de Visual 124, 128 y 129 en docs/compare y se enlazan en README. El control de recursos vigila que el filtro de eco conectado tras cada reinicio sea uno y corresponda al Puerto. La matriz portátil contrasta el recuento y las ausencias GPU entre cuadros, tabla, CSV, copia y JSON.

### Polvo de asentamiento y recuperación · alpha 79 · base bf3f0d4

bf3f0d4 confirmado en rama y PR. CI 521 pasó 67 Node y 53 Chromium. Mobile profile matrix 7 conservó 144 cuadros del primer ensayo y recuperó nueve resúmenes. Continuous recovery 10 completó 64 ciclos, 21 vuelcos/reinicios de vehículo, 21 derrumbes y un solo filtro de retorno de 1430 Hz al restablecer el Puerto. Seis muestras de 73 VAO válidos. Son mediciones de software. Standalone 82 generó HTML y sitio de 059274c. Antes, 88 piezas de escombro disparaban 36 partículas de polvo secundario aunque el presupuesto personalizado fuera 30. Ahora todas las secciones de un cuadro comparten una cuota y se muestrea toda la huella con color y duración de cristal o losa. Prueba aislada V8 con tres grupos consecutivos, picos de 7, 12, 22 y 33 partículas para límites de 30, 52, 92 y 140. Pendiente comparación visual y Chromium con Rapier.

### Agachado táctil y pausa · alpha 80 · base 450b11c

450b11c confirmado en rama y borrador. CI 523 superó 67 Node y 54 Chromium, cero vulnerabilidades informadas. Rapier bajo techo mantuvo velocidad de 2,30 y altura de cámara 0,91. Al retirar el obstáculo recuperó 1,62. Antes, detener los gestos al pausar desmarcaba también la postura elegida con un toque. Ahora se conserva al pausar, deshacer un cambio o girar. Se libera al desactivar la opción, entrar en vuelo o reiniciar. Prueba de toque añadida a comfort.spec.js, pendiente Chromium.

### Cobertura independiente de navegadores · laboratorio 7 · base a393145

a393145 confirmado en rama y PR. CI 522 pasó 67 Node y 54 Chromium, Standalone 83 aprobado. Se incorpora el canal estable de Edge para Linux mediante Playwright a la matriz de navegadores. Se exige Edg/ en el agente y se registra el adaptador. La copia instalada queda en el runner. Pruebas de deshacer en pausa, puntuación exacta de 510 en el Patio y límite de polvo secundario en los tres navegadores. Falta ejecución, sin afirmar rendimiento de GPU física.

### Integridad de los ensayos prolongados · alpha 81 · base 1e2ce6b

1e2ce6b confirmado en rama y borrador. CI 527 pasó 67 Node y 54 Chromium, incluido agachado al deshacer en pausa y liberación de postura. Laboratorio 7, ejecución 53150508393, pasó tras reintentar solo Firefox por cancelación durante la descarga de dependencias. Edge estable 159 (SwiftShader), Firefox (Mesa) y WebKit en Linux con software solicitado y adaptador enmascarado. Los tres restauraron Puerto y Trío, 510 puntos, diez piezas levantadas, máximo de 12 partículas de asentamiento y 89 colisionadores tras reiniciar. Visual 133 confirma caída y polvo. Standalone 84 tiene ambos ZIP disponibles. Revisados los 12 archivos de evidencia de bf3f0d4. No se pudo recuperar el disco de la sesión anterior. El diagnóstico continuo ahora muestra y exporta la diferencia de medianas de P99. Omite ciclos interrumpidos o de otro adaptador y rechaza secuencias repetidas o desordenadas. Recuperación estricta de cobertura GPU incoherente. 22 pruebas lógicas ejecutadas en V8 con dobles de Node, pendiente CI de estos cambios.

### Copa continua y detalle por distancia · alpha 82 · base 533f269

533f269 confirmado en rama y PR. Standalone 85 aprobado. La copa de los 15 árboles comparte vértices y normales, con ramas claras en primer plano y una base cerrada en la distancia. Comprobación geométrica aislada del Puerto con V8, coordenadas finitas e índices válidos. 10.500 → 4.320 vértices, 3.990 triángulos de cerca en ambas revisiones. Hasta 1.680 triángulos de detalle se pueden omitir según distancia en Bajo y Medio. No se han medido FPS en móvil. La prueba en Chromium comprueba los rangos sobre la misma malla al acercarse y alejarse.

### Árboles desprendibles · alpha 83 · base d7d8469

d7d8469 confirmado en rama y PR #2. Standalone 86 aprobado. En lugar de borrar la copa se cambia una astilla por un cuerpo Rapier con dos formas y un lote gráfico sin rejilla ni detalle lejano adicional. Hasta dos árboles en Bajo y cuatro en los demás perfiles, dentro del presupuesto de escombros. Restablecer libera cuerpos y nodos. Nueva voz original de madera y follaje en el canal de impacto, 30.480 muestras mono a 24 kHz. En V8 los PCM anteriores coinciden muestra a muestra, pico del nuevo clip 1 y RMS 0,124. Se añaden capturas y prueba con proyectil del juego desde una posición de QA. Falta comprobar contacto, sonido, rotación y reinicio en Chromium.

### Textura lateral del arbolado · alpha 84 · base 684c9dc

684c9dc verificado en rama y PR. Al comparar las vistas trees de Visual 134 y 136 aparecían líneas verticales nuevas. La proyección superior comprimía el dibujo entre los dos anillos laterales. Se separan sus coordenadas sobre el mismo atlas. Prueba V8 del área UV normalizada de los 1.680 triángulos del núcleo sobre 15 copas, mínimo del doble del área de 0,015 a 0,099 y cero triángulos por debajo de 0,05 frente a 840. La malla completa conserva 4.320 vértices y 3.990 triángulos.

### Secuencia de la partida continua · alpha 85 · base a222dc6

a222dc6 confirmado. CI 528 pasó 67 Node y 54 Chromium. La cola de informes del mundo continuo retiene hasta ocho ciclos. Si se pierde uno, el contador podía marcar la serie completa de todos modos. Ahora se verifican el índice esperado, patrón, 360 pasos, acción, reinicio, tiempo acumulado y carga comparable antes de aceptar cada ciclo. Al recuperar se conserva el tramo anterior a una repetición. 23 pruebas de diagnóstico pasaron en V8. El ensayo táctil de tres ciclos ahora vuelve a abrir la copia y daña el último índice para comprobar que recupera solo los dos primeros.

### Verificación de la distancia con toma dirigida · base 3e578d3

3e578d3 confirmado en rama y PR. CI 529 falló al exigir detalle reducido al volver a la cámara inicial después de forzar todas las mallas completas. La primera celda con árbol estaba dentro del margen de dos unidades que evita parpadeos. En inicio se midieron 50.044 → 48.060 triángulos, igual que en CI 528 antes del arbolado. El nuevo ensayo mantiene esa medición y también aísla una celda de ramas, sale del margen y compara tres envíos WebGL en la misma vista con y sin su rango. Se exige igual número de llamadas, diferencia exacta de triángulos y restauración. Sin modificar distancias de juego. Visual 137 completó 90 tomas. La copa del árbol junto al contenedor gira, la vista desde el eje del tronco no muestra bien su apoyo. Visual 138 confirma que desaparecieron las franjas verticales.

### Caída de perfil en el Puerto · base 35bb094

CI 530 confirmó CANOPY_FALL con inclinación de la copa y un evento de madera. Pasaron 54 de 55 pruebas del navegador. Falló solo la comparación de distancia ya corregida en 35bb094. La cámara de perfil espera que se despeje la nube y registra la posición real antes de reiniciar.

### Verificación de la distribución web de prueba · base dd3352a

dd3352a confirmado en rama y borrador. Se genera un inventario SHA-256 fuera de dist-local. El verificador exige el conjunto exacto de archivos, sin enlaces ni restos de otras compilaciones. Compara las reglas de _headers y vercel.json, y consulta por HTTP la revalidación de las páginas y la caché de cada recurso. Pendiente ejecución en Standalone. No se ha publicado ni conectado un proveedor.

### Contacto de los neumáticos · alpha 86 · base 2f1c5e8

Visual 139 mostró que la sombra amplia se desvanecía antes del borde de las ruedas en coupeDetail. Se añaden cuatro apoyos por coche estacionado en Street shade, 40 triángulos en todo el Puerto, sin otra textura ni entidad. El ensayo de desprendimiento exige retirar los seis planos y recuperar la cuenta al reiniciar. Pendiente comparación de cámara fija y regresión.

### Recuperar controles táctiles tras una interrupción · alpha 87 · base 07d6caa

07d6caa confirmado en rama y PR. Visual 140 muestra la copa apoyada junto al contenedor y el tronco sobre el bordillo. Visual 141 muestra apoyos bajo las ruedas. Standalone 91 pasó con 40 archivos, 5.165.900 bytes, 30 recursos de aplicación a cero bytes transferidos en caliente. CI 529 a 532 fallaron solo por la cámara de distancia. CI 533 pasó 68 Node y 55 Chromium, incluidos techo, pausa, serie continua y vegetación. Al rotar o pausar se liberan explícitamente las capturas de puntero. Nueva regresión CDP con dos contactos y cambio simulado de orientación aún sin validar.

### Revisión reproducible de los JSON del teléfono · base 04d646b

04d646b confirmado en PR y rama. Standalone 92 pasó. La herramienta local tools/audit-series.mjs contrasta los cuadros con el resumen del mismo ensayo y separa copias resumidas, incluidas las recuperadas. Dos pruebas en V8 con datos de ensayo detectaron mezclas, índices repetidos, lecturas falsas de GPU y discrepancias de pasos, tiempos y reinicios. Falta confirmar en Node y en la serie real de Chromium antes y después de la segunda recarga.

### Alpha 87 · recuperación y comprobación entre navegadores · base dcd8226

dcd8226 confirmado en rama y PR. CI 538 verde con 70 Node y 56 Chromium. ROTATED_TRIGGER registró captura activa, liberación y dos disparos. WRECK_SHADE pasó de 206 a 200 apoyos fijos. Mobile profile matrix 8 en Chromium por software auditó ocho ensayos completos y un resumen recuperado, cero muestras GPU. La segunda recarga pasó con nueve resúmenes. Recuperadas las cinco imágenes de Visual 139–141 con los mismos identificadores de blob. Se amplía el laboratorio de exportación a Edge, Firefox y WebKit en Linux. Firefox usa contacto táctil sin emulación de navegador móvil.

### Alpha 88 · reacción de la vegetación al Pulso · base e0b816f

e0b816f confirmado en rama y borrador, incluidas las cinco fotos con sus SHA originales. En Visual 140 el fuego ocultaba el giro del tronco. Los impactos de árbol ahora disipan antes el humo y el fuego. Sustituyen las chispas por hojas con giro y deriva en el mismo atlas y lote. No cambian la cadencia, las reglas de daño ni el número de extracciones aleatorias. Se añade treeDrift en la misma cámara. Pendientes captura y prueba del presupuesto y del reinicio.

### Alpha 88 · auditoría de partidas continuas y del ritmo de fotogramas · base 4a52030

4a52030 confirmado en rama y PR. Standalone 93 pasó. En [laboratorio 9](https://github.com/Alejolora25/juego-gta/actions/runs/53302534340) los cuatro navegadores Linux recuperaron 1 resumen, recalcularon 8 ensayos y recargaron 9 resúmenes. Chromium 156 y Edge 159 con SwiftShader informaron 173 y 993 muestras del temporizador. Firefox 157 y WebKit 27.2 informaron cero. WebKit en el entorno de software dejó el adaptador sin identificar. No es validación de Safari ni de hardware. El verificador ahora revisa también los picos de CPU y geometría, intervalos, ciclos y tendencias. Tres pruebas V8 con datos controlados pasaron. En curso regresión de archivos reales.

### Alpha 89 · rotación con una orden pendiente · base 7beb8eb

7beb8eb confirmado en rama y borrador. Visual 143 y Standalone 93 verdes en alpha 88. La toma treeFall deja ver la copa y treeDrift distingue las hojas. Al girar se cancelan las órdenes en espera de recarga y salto incluso si ya se levantó el dedo. La simulación conserva los proyectiles en vuelo y la postura elegida. Pendiente verificar en Chromium el paso real de 740 × 360 a 360 × 740 con la orden en cola.

### Alpha 90 · pasos y balanceo a velocidad analógica · base de39afa

de39afa confirmado en rama y PR, Standalone 94 aprobado. Mobile profile matrix 10 verificó los picos de CPU, tiempos de cuadro y recuperación con Chromium, Firefox y Edge. WebKit sigue instalando dependencias. Ahora se acumula el avance real en suelo tras cada paso Rapier. Una inclinación corta de la palanca escala la cadencia y el balanceo. Los pasos se detienen al quedar bloqueado o volar. Se amplió la prueba de techo bajo con palanca al 35 %, recorrido libre, bloqueo y vuelo. Pendiente validación Web Audio y Rapier.

### Alpha 90 · evacuación de cuerpos y partículas en reinicios · base 60964d3

60964d3 confirmado en la rama y el PR #2. Se amplía el ensayo de duración para activar tres árboles del Puerto en un mismo intervalo. Deben permanecer dos copas como máximo en Bajo. Se comprueban los topes de 52 partículas y 38 escombros, el número de mallas, la memoria de geometría, los colisionadores y las voces después de reiniciar. Pendiente prueba sobre el paquete estático.

### Alpha 91 · preferencias gráficas de partida · base 31e97db

31e97db verificado en rama y PR. Continuous recovery 11 pasó 64 ciclos, 11 con tres árboles y 21 con camión. Volvieron a cero los efectos de audio activos y quedaron 74 VAO vivos en cada muestra estable. CI 540 pasó 70 Node y 56 Chromium con 10 hojas registradas. Standalone 95 aprobó 40 archivos. Siete imágenes verificadas en GitHub. La elección explícita de sombras ahora se conserva por perfil al cambiar entre ellos. Recordar gráficos guarda rangos personalizados, filtro, resolución de sombras, efectos y escala dinámica solo con consentimiento, aislados de enlaces de perfil, QA y diagnóstico. Se añadieron pruebas de recarga, aislamiento, olvido y escritura denegada.

### Alpha 91 · auditoría de acciones del banco · base 637f70d

637f70d confirmado en rama y PR. CI 541 pasó 71 Node y 56 Chromium. Standalone 96 verificó el HTML portátil, 40 archivos y segunda visita Brotli con cero bytes de transferencia para los 30 módulos y estilos. El verificador contrasta acciones, posiciones, paso simulado, cambios de perfil y picos de destrucción en cada archivo con cuadros disponibles. Tres pruebas de datos controlados pasaron en V8, incluidas nueve alteraciones nuevas. Se añade un trabajo de referencia independiente con las ocho acciones a la matriz Linux.

### Alpha 92 · Pulso 25 en vertical · base bd312af

bd312af verificado en rama y PR #2. CI 543 pasó 71 Node y 56 Chromium. La rotación canceló el cuarto disparo pendiente y permitió volver a disparar. La cadencia midió 0,35, 1, 0 y 0 con palanca parcial, avance completo, bloqueo y vuelo. Visual 145 mostró el ocular fuera del encuadre en 360 × 740. Se acerca el lanzador al centro y se baja el conjunto al estrecharse la pantalla. Misma malla, emisor solidario y rayo de juego intacto. Se comprueba la proyección del aro en vertical con y sin enfoque.
