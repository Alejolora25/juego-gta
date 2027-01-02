# Rendimiento medido

## Referencia física V2 aportada por el propietario

Xiaomi 17 Ultra, Adreno 840, Chrome 159, ANGLE sobre OpenGL ES, WebGL 2, DPR 3. Puerto industrial, semilla 25, perfil bajo sin sombras y 557 × 213 internos durante aproximadamente diez segundos por ensayo. Transcripción del informe, sin los JSON originales. No hay medición de V3 en este teléfono todavía.

| Caso | FPS | P95 ms | P99 ms |
| --- | ---: | ---: | ---: |
| Reposo | 60,09 | 17,6 | 18,3 |
| Exploración | 60,27 | 17,6 | 19,1 |
| Disparo | 60,01 | 18,2 | 26,4 |
| Serie | 59,98 | 18,3 | 20,4 |
| Brecha | 59,86 | 17,9 | 20,3 |
| Derrumbe | 60,19 | 19,2 | 27,0 |
| Saturación | 60,02 | 18,2 | 27,7 |
| Reinicios | 58,40 | 17,9 | 73,2 |

Promedio comunicado de 59,85 FPS. Física de 0,71 a 1,11 ms por cuadro. Hasta 111 piezas destruidas, una fragmentación secundaria, 38 escombros, 52 partículas, 102 envíos de dibujo y 40.202 triángulos. Nueve reinicios. Menú de 173 a 359 ms. Objetivos pendientes de medir en V3 de unos 60 FPS en bajo o medio y 30 en alto.

## Reinicio intacto en Chromium con SwiftShader

[Ensayo comparativo](https://github.com/Alejolora25/juego-gta/actions/runs/51122534750) sobre el mismo servidor con orden ABBA, V2 21d64ec, V3 8f00032. Puerto, semilla 25, perfil bajo 557 × 213, DPR 3, 600 pasos, nueve reinicios por pase y 790 colisionadores al terminar. Sin daño previo, 100 cuadros por pase. CPU y renderizado por software comparten recursos. La resolución interna reproduce la informada para el móvil, el hardware es distinto.

| Pase | FPS | P50 ms | P95 ms | P99 ms | Mediana intervalos con reinicio ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| V2 primera | 3,83 | 204,8 | 621,8 | 765,2 | 237,1 |
| V3 primera | 3,03 | 294,1 | 586,3 | 714,3 | 315,8 |
| V3 segunda | 3,82 | 249,7 | 355,8 | 545,5 | 272,2 |
| V2 segunda | 5,26 | 178,5 | 306,0 | 472,5 | 218,3 |

La mediana del intervalo con reinicio fue peor en ambas pasadas V3. El P99 cambió de dirección y hubo mucha variación. El reinicio síncrono V3 costó como máximo 1,2 y 1,1 ms por pase. V2 no medía esa región de CPU por separado. V3 envió hasta 46.736 triángulos y 61 llamadas por cuadro. Sin muestras válidas de tiempo GPU. No hay evidencia para afirmar que se resolvió el P99 del Xiaomi. Separar carga de renderizado, tiempo de lógica y latencia de presentación al repetir en hardware.

## Restauración del Puerto tras daño

[Control en ec5c043](https://github.com/Alejolora25/juego-gta/actions/runs/51122896259) con dos derrumbes y vuelta al mapa inicial. El coste de CPU de reiniciar fue de 12,3 y 12,1 ms. El perfil bajo en otra prueba de esa ejecución mostró una sección de 74 piezas, 111 piezas retiradas, un segundo evento de fragmentación y restos persistentes. El pico observado fue de 38 escombros, 52 partículas, 97 llamadas y 47.732 triángulos, 432 × 259 internos. Estos resultados son de la prueba corta de Chromium.

Desde 17df18a se conserva la malla original por celda y se elimina la variante dañada al reiniciar. El trueque es memoria gráfica adicional mientras haya daños. El límite es una variante adicional por celda. [Estudio con daño previo](https://github.com/Alejolora25/juego-gta/actions/runs/51124970416) con cuatro restauraciones en cada uno de los cuatro pases de Chromium y una comprobación separada de nueve reparaciones.

Resultados del [artefacto de laboratorio](https://github.com/Alejolora25/juego-gta/actions/runs/51124970416/artifacts/17573668988) del commit 54f9e97. Misma máquina, orden anterior, optimizada, optimizada, anterior. 640 × 360 CSS, Bajo, semilla 25. Cada ensayo vuelve a habilitar 108 piezas tras fragmentación secundaria. Los 16 regresaron a 790 colisionadores y cero montones.

| Variante | CPU de reinicio en ms, 8 muestras | Mediana CPU ms | Mediana del intervalo del cuadro de reinicio ms |
| --- | --- | ---: | ---: |
| ec5c043 | 12,6 / 8,6 / 8,4 / 8,9 / 12,1 / 10,4 / 11,6 / 10,6 | 10,50 | 341,45 |
| Caché de originales | 5,0 / 2,4 / 4,4 / 2,3 / 3,8 / 2,2 / 2,3 / 2,1 | 2,35 | 304,05 |

Reactivar las mallas iniciales costó 0,1 a 0,2 ms en estas muestras. Se redujo el coste síncrono de recuperar piezas en esta secuencia. El intervalo total incluye renderizado por software y esperas del navegador. No extrapolar los cambios de esos intervalos a un dispositivo físico. En la prueba separada repair se repararon 16 piezas por ciclo con 9 reinicios válidos, 5,1 ms de CPU máxima de reinicio y 0,6 ms de reactivación máxima. Se ejecutó a 345 × 230 internos y 3,51 FPS de software. Sin datos de tiempo GPU.

## Distribución y siguientes mediciones

La suma de tamaños de blobs versionados pasó de 211.765.703 a 401.777 bytes justo tras la limpieza de la campaña. Excluye historial y dependencias de red. En ffd1b33 la suma fue 1.280.374 bytes, incluidos 778.719 bytes de comparativas. Las capturas y el laboratorio posteriores no se incluyen en dist. En CI 368 du -sb informó 137.103 bytes para el árbol dist y 445.640 para preview. ZIP de Actions de 57.107 y 188.853 bytes respectivamente. Medir con du -sb dist preview después del build y verificar el tamaño de red en DevTools. Los motores siguen remotos. Para tiempos de caché y comparación de proveedores consultar [laboratorio](lab/README.md). Seguir [el protocolo del teléfono](BENCHMARKS.md) con el mismo ángulo, perfil y resolución antes de comparar. Si la resolución difiere, mantener categorías separadas.

## Caras ocultas y recuperación continua

El recuento de la malla estática completa, incluido el suelo, pasó de 55.886 a 50.932 triángulos en Puerto y de 16.862 a 16.596 en Patio entre 4b41116 y 2c6824b. Se ejecutaron buildCity, structureIndex y appendPart sobre las dos escenas y se dividió la longitud de los índices entre tres. Los vehículos de 7e62da9 añaden 632 triángulos en cada mapa. El recuento completo difiere de los envíos de una cámara concreta.

En el ensayo PORT_COLLAPSE de Chromium, WebGL 2 por SwiftShader a 432 × 259, el máximo enviado bajó de 47.732 en [CI 375](https://github.com/Alejolora25/juego-gta/actions/runs/51198869883) a 43.952 en [CI 376](https://github.com/Alejolora25/juego-gta/actions/runs/51199636834). Tras añadir los vehículos, [CI 378](https://github.com/Alejolora25/juego-gta/actions/runs/51201183138) midió 44.448. Las tres muestras tuvieron 97 llamadas de dibujo máximas, 111 piezas y 38 escombros de pico. El tiempo de GPU no estuvo disponible. Cambiaron el ejecutor y la representación de los restos. No inferir una ganancia de FPS en hardware.

La [prueba de 15 minutos](https://github.com/Alejolora25/juego-gta/actions/runs/51198857390) de 4b41116, anterior a los últimos cambios gráficos, duró 900,68 s en el mismo Puerto en Bajo. Terminó 686 ciclos con 228 derrumbes. Tras cada restauración recuperó 110 celdas y 790 colisionadores, sin pérdida de contexto. Entre el ciclo 6 y el último, el heap JS tras recolección pasó de 15.828.372 a 17.867.040 bytes con bajadas intermedias. Incluye el registro de muestras de QA. Se observaron 246 búferes, 11 texturas y 5 programas en los dos extremos. No se midió la VRAM.

El saldo de altas menos borrados explícitos de VertexArray creció de 109 a 4.185. [PlayCanvas 2.23.0](https://github.com/playcanvas/engine/blob/v2.23.0/src/platform/graphics/webgl/webgl-vertex-buffer.js) desvincula el VAO individual al destruir el búfer. El navegador puede recuperar la envoltura sin llamar desde JS a deleteVertexArray. La segunda versión del ensayo guarda referencias débiles y registra liveArrays en una tarea posterior a la recolección. Solo mide envolturas JS alcanzables.

En la [verificación de 121,4 s](https://github.com/Alejolora25/juego-gta/actions/runs/51201884851) de 5c01101 se completaron 59 ciclos, 19 con derrumbe. En los seis puntos con recolección quedaron **73 VAO visibles mediante WeakRef** mientras el contador bruto pasó de 109 a 423. Esta muestra descarta interpretar el contador bruto como fuga confirmada. No prueba estabilidad térmica, memoria total del controlador ni el resultado con otras GPU.

## Impactos y lotes de V3

Puerto industrial, semilla 25, Bajo, 432 × 259, 270 pasos y 45 intervalos en Chromium con SwiftShader. Máximos de la prueba de derrumbe. Los resultados son ejecuciones distintas en runners de GitHub y no permiten atribuir una diferencia de FPS a una sola modificación.

| Revisión | Piezas destruidas | Escombros | Llamadas | Triángulos | FPS medios |
|---|---:|---:|---:|---:|---:|
| [268978b](https://github.com/Alejolora25/juego-gta/actions/runs/51264883354) | 111 | 38 | 97 | 44.796 | 2,08 |
| [ecd47fb](https://github.com/Alejolora25/juego-gta/actions/runs/51265565172) | 111 | 38 | 63 | 42.940 | 2,09 |

La segunda revisión usó hasta cuatro lotes de fragmentos. No hubo muestras de tiempo GPU. En [recuperación 4](https://github.com/Alejolora25/juego-gta/actions/runs/51268252338) el mismo mundo completó 90 ciclos en 120 s. Se interrumpieron 15 derrumbes y otros 15 completaron ambas etapas. En ocho puntos de control había 74 VAO accesibles y el heap JS pasó de 15,8 a 17,4 MB. El ensayo recogía filas de diagnóstico durante toda la sesión. La siguiente revisión desactiva ese historial solo al solicitar inventario con QA. Medir de nuevo antes de concluir si hay retención anómala.

## Ensayo local de distribución dccf46c

[Standalone candidate 3](https://github.com/Alejolora25/juego-gta/actions/runs/52024177439) ejecutó dos navegaciones HTTP locales con la misma caché, Chromium móvil emulado de 540 × 320 CSS, Bajo, Puerto, semilla 25, 90 pasos, WebGL 2 sobre SwiftShader. Los dos ensayos validaron el disparo y crossOriginIsolated. Valores de una pareja de ensayos cortos.

| Caché de motores | Bytes transferidos de motores | TTFB ms | Menú ms | Clic a envío ms | FPS | P95 ms | P99 ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| Fría | 4.790.191 | 6,50 | 486,71 | 239,96 | 7,20 | 274,71 | 274,71 |
| Caliente | 0 | 1,50 | 239,42 | 203,88 | 7,37 | 271,86 | 271,86 |

El servidor atendió dos solicitudes de módulos entre ambas cargas. La cantidad decodificada fue 4.789.591 bytes en cada navegación. Es una comprobación del uso de caché local. Para comparar proveedores se necesitan varias repeticiones y HTTPS en los dominios de prueba. La pareja carece de potencia para comparar FPS. El Xiaomi de referencia sigue con ocho valores V2 transcritos.

[CI 412](https://github.com/Alejolora25/juego-gta/actions/runs/52023798133) registró una malla y 120 índices para las 20 marcas. Los tres ciclos continuos terminaron con 110 lotes y 794 colisionadores cada uno. En el tercero se repararon 108 piezas y se registraron dos fragmentaciones secundarias. Una sesión de tres ciclos no caracteriza una sesión térmica de media hora.

## Escala dinámica opcional

La escala se limita primero por el DPR del navegador. Los perfiles alto y ultra usan como referencia 30 FPS y los demás 60. Si al menos el 25 % de intervalos excede el presupuesto en más de 24 % durante dos ventanas sucesivas de un segundo, la escala baja en pasos del 10 % del techo por eje. Para recuperar un paso se requieren seis ventanas estables. Tras un ajuste se deja un segundo de margen. El mínimo es el mayor entre 0,72 y el 80 % del máximo efectivo, siempre respetando un techo manual inferior.

La opción no se ofrece en Bajo ni durante mediciones controladas. Una pausa o un intervalo de 250 ms interrumpe la racha. La prueba sintética cubre la recuperación y el límite. Pendiente comparar consumo, tirones y nitidez en el Xiaomi. Un cambio de resolución puede no ayudar si el límite es la CPU.

## Alpha 4 · 678e4e3

[Standalone 5](https://github.com/Alejolora25/juego-gta/actions/runs/52029374615) registró en localhost y Chromium con SwiftShader, vista 540 × 320, perfil bajo y disparo de 90 ticks, los siguientes valores en un par de visitas. La primera descargó ambos motores, la segunda los reutilizó. El servidor de ensayo aplicó las cabeceras de aislamiento en ambas visitas.

| Caché | Transferencia de motores | Menú ms | Clic a primer render ms | FPS |
|---|---:|---:|---:|---:|
| Fría | 4.790.191 B | 495,4 | 239,9 | 6,89 |
| Caliente | 0 B | 237,5 | 194,6 | 7,72 |

La muestra es corta y usa renderizado por software. No permite atribuir cambios de FPS a la caché ni comparar proveedores. El HTML autónomo mide 7.105.456 B antes de comprimir. Arrancó sin solicitudes HTTP, disparó, reinició y abrió la matriz de 557 × 213.

### Compresión de los módulos de motor · 19f7232

[Standalone 6](https://github.com/Alejolora25/juego-gta/actions/runs/52029859490), Chromium con SwiftShader en localhost. Dos navegaciones por codificación. Las dos dependencias decodificadas suman 4 789 591 bytes.

| Content-Encoding | Bytes codificados en frío | Transferencia de motores en caliente (bytes) | Menú frío / caliente (ms) |
|---|---:|---:|---:|
| identity | 4 789 591 | 0 | 462,56 / 261,33 |
| gzip 6 | 1 490 071 | 0 | 444,67 / 270,13 |
| br 5 | 1 301 389 | 0 | 443,21 / 277,39 |

Preferir Brotli negociado por el servidor para estos módulos, con gzip e identidad como alternativas. La muestra solo permite comparar tamaños y verificar reutilización. No mide latencia de proveedores ni tiempo de GPU.

## Alpha 5 en Actions

[CI 432](https://github.com/Alejolora25/juego-gta/actions/runs/52056833763) midió el derrumbe sintético de Puerto en Chromium WebGL 2 sobre SwiftShader a 432 × 259. En 45 intervalos hubo 111 piezas rotas, dos contactos de aterrizaje, dos fracturas secundarias, picos de 38 escombros, 52 partículas, 65 llamadas y 46 724 triángulos. Media 3,98 FPS y P95 353,3 ms. No hubo muestras GPU. CI 430 daba 47 540 triángulos antes de eliminar caras. La reducción de 816 triángulos no demuestra mejora de FPS.

[Standalone 7](https://github.com/Alejolora25/juego-gta/actions/runs/52056827077) ejecutó el sitio en el bucle local del runner con Brotli, 557 × 213, aislamiento, Worker y memoria compartida. En frío y al recargar se transfirieron respectivamente 1 301 989 y 0 bytes de motores. Tiempo hasta jugar 904,61 y 603,19 ms, una pareja de observaciones. Para medir dos alojamientos de prueba con la misma revisión usa `HEADED=1 npm run test:hosting -- "$A" "$B"` en un ordenador con pantalla. Faltan mediciones de proveedor y GPU física.

## Alpha 6

En 1.824 consultas de suelo y cubierta sobre 304 losas del Puerto, el índice redujo las comprobaciones de daño de 459.576 a 22.138 en un ensayo de lógica V8. Se muestrearon centro y dos esquinas opuestas de cada losa para ambas consultas. Esta cuenta no mide FPS.

[Standalone 8](https://github.com/Alejolora25/juego-gta/actions/runs/52113419359) ejecutó 39ddabc en Chromium SwiftShader sobre bucle local con aislamiento, memoria compartida y worker. En una pareja fría y caliente a 557 × 213, primera partida en 945 y 642 ms, menú en 428 y 222 ms, motores transferidos 1.301.989 y 0 bytes. Sin extrapolación a CDN ni a móvil. Pendiente medir el P99 de reinicios frente a 73,2 ms en Xiaomi V2.

En el ensayo sintético PORT_COLLAPSE de CI 435, 45 cuadros en SwiftShader dieron 3,58 FPS, P95 360,1 ms y P99 637,5 ms. Máximos de 65 llamadas de dibujo, 46.724 triángulos, 111 piezas rotas, 38 escombros y 52 partículas. Dos fracturas secundarias y dos contactos. Tiempo GPU no disponible. No comparar estos valores con los del dispositivo físico.

## Alpha 20 · ef373d9

[CI 451](https://github.com/Alejolora25/juego-gta/actions/runs/52299604991) en Chromium con ANGLE y SwiftShader. Las dos pruebas usan resoluciones distintas.

| Ensayo | Resolución | Tiempo real / simulado (ms) | FPS | P50 / P95 / P99 (ms) | Máx. llamadas / triángulos |
|---|---|---|---|---|---|
| Derrumbe | 432 × 259 | 9043,3 / 4500 | 4,98 | 178 / 405,7 / 499,6 | 63 / 48400 |
| Reinicios | 360 × 223 | 10158,7 / 10000 | 22,44 | 44,4 / 48,6 / 51,4 | 52 / 19534 |

Derrumbe de 270 pasos. 111 piezas, dos fragmentaciones secundarias con dos contactos, máximos de 38 escombros y 52 partículas. Física acumulada de CPU de 73,6 ms sobre 45 cuadros. Cero muestras de GPU. Los nueve reinicios sobre 600 pasos alcanzaron 1,2 ms de restauración y un máximo de 48 ms en los cuadros de reinicio. El P99 global incluye otros cuadros. CI 450 registró 88,4 ms de P99 global en el mismo ensayo de reinicios. No se atribuye esa diferencia al cambio de chasis ni se extrapola al Xiaomi.

## Recuperación de perfiles y coste de distribución

[Matriz 2](https://github.com/Alejolora25/juego-gta/actions/runs/52425478977) · a93d949 · Chromium con SwiftShader sin red, 432 × 228 CSS, DPR 1,5, Puerto, día, semilla 25. Tras recargar el HTML se conservó el primer resumen de exploración en bajo. Las ocho filas con muestras nuevas son las siguientes. Cada caso tuvo 600 pasos. CPU es el pico de actualización de la lógica, incluye físicas y excluye el trabajo asíncrono de GPU. Sin muestras de GPU. Cada perfil completó nueve reinicios con nueve intervalos posteriores.

| Perfil | Ensayo | FPS | P95 ms | P99 ms | Pico CPU ms | Máx. llamadas | Máx. triángulos |
|---|---|---:|---:|---:|---:|---:|---:|
| Bajo 311 × 164 | Derrumbe | 20.34 | 54.8 | 60.0 | 9.70 | 62 | 49166 |
| Bajo 311 × 164 | Reinicios | 18.45 | 58.4 | 60.1 | 1.30 | 54 | 49166 |
| Medio 432 × 228 | Exploración | 11.67 | 96.3 | 100.6 | 1.50 | 55 | 49182 |
| Medio 432 × 228 | Derrumbe | 12.34 | 92.5 | 98.0 | 10.80 | 62 | 49166 |
| Medio 432 × 228 | Reinicios | 10.64 | 98.6 | 102.6 | 1.50 | 54 | 49166 |
| Alto 604 × 319 | Exploración | 5.36 | 205.1 | 214.6 | 4.80 | 150 | 111090 |
| Alto 604 × 319 | Derrumbe | 5.65 | 195.1 | 202.7 | 13.20 | 160 | 108444 |
| Alto 604 × 319 | Reinicios | 6.12 | 170.1 | 178.3 | 1.60 | 150 | 111090 |

[Standalone 47](https://github.com/Alejolora25/juego-gta/actions/runs/52480313265) · d236cc5 · Chromium, localhost bajo /juego-gta/. Con main.js bloqueado en una página de control se recibieron ambos motores. Las visitas normales transfirieron los 28 recursos de aplicación una vez y reutilizaron la caché en la visita caliente. Tamaños codificados en bytes sin cabeceras.

| Compresión | Motores | Módulos y estilos |
|---|---:|---:|
| Sin compresión | 4789591 | 271124 |
| Gzip | 1490071 | 102326 |
| Brotli | 1301389 | 98483 |

Estos datos son del servidor de pruebas. No estiman la latencia de un CDN ni el rendimiento físico. En los archivos nuevos, status corresponde al ensayo y seriesStatus al conjunto. Los resúmenes recuperados conservan sus tiempos agregados, pero carecen de rows. No rellenar cuadros ni promediar intervalos separados por una recarga.

## Alcance de los contadores desde alpha 47

Cada fila se vincula a la actualización actual antes de renderizar. Entre prerender y postrender se cuentan llamadas WebGL y triángulos enviados, incluidas instancias y pasadas de sombras. El último cuadro de un ciclo se cierra después del dibujo. Antes de esta revisión los contadores podían reflejar el cuadro anterior.

renderCpuMs mide tiempo transcurrido en el hilo principal durante ese tramo, incluida la posible espera del controlador gráfico. No equivale a tiempo activo del procesador ni latencia de presentación. physicsMs forma parte de updateCpuMs. ms sigue siendo el intervalo entre dos actualizaciones, que puede incluir la presentación anterior. gpuMs solo se completa si la consulta asíncrona del propio cuadro se pudo leer sin disyunción. Al cerrar un ciclo se descartan las consultas pendientes sin esperar una respuesta. Consultar gpuSamples y renderSamples antes de comparar agregados. No comparar directamente los picos de renderCpuMs con compilaciones anteriores.

## Puerto · comparativa e89bcce

[Reparación](https://github.com/Alejolora25/juego-gta/actions/runs/52683954141) en Chromium por software. Ocho restauraciones manuales por versión, 108 piezas reparadas en cada una. Mediana de resetMs de 12,45 ms en ec5c043 y 2,85 ms en e89bcce. El ensayo sintético de nueve reparaciones también terminó válido. El intervalo del fotograma incluye otros costes.

[Reinicios sin daños](https://github.com/Alejolora25/juego-gta/actions/runs/52683953985) en orden ABBA. Puerto, semilla 25, Bajo, 557 × 213, nueve reinicios por pasada, 100 cuadros por pasada en SwiftShader. FPS y p95 en ms en orden de ejecución.

| Versión | FPS | p95 |
|---|---:|---:|
| V2 | 2,56 | 776,3 |
| V3 | 2,19 | 614,0 |
| V3 | 2,25 | 666,7 |
| V2 | 3,15 | 412,6 |

Ambas pasadas V3 fueron más lentas en promedio que V2. Las colas varían incluso entre pasadas de la misma versión. Cambiaron la geometría y el reloj de reinicios. Se verificaron 790 colisionadores en las referencias, 794 en la actual y los nueve pasos y muestras posteriores en V3. Queda medir en Adreno, especialmente el p99 de reinicio. Estos datos preceden a los cambios de luz y restos de alpha 59 y 60.

## Vehículos · [comparativa 1](https://github.com/Alejolora25/juego-gta/actions/runs/53001150226)

El laboratorio sirvió la misma alpha 67 (776daf4) con el módulo de geometría de 693a8ba en A y el actual en B. Cámara del cupé del Puerto, 576 × 302 internos, Bajo, semilla 25, sin sombras dinámicas. En cada pasada se descartaron ocho cuadros y se conservaron 24. El script registra el valor central superior para las series pares. El JSON conserva las muestras originales.

| Orden | Vértices estáticos | Bytes estáticos | Envíos por cuadro | Triángulos enviados | Cuadro ms | Envío CPU ms | Física ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| A | 122738 | 4782672 | 49 | 43056 | 343,6 | 1,0 | 0,9 |
| B | 121650 | 4743648 | 49 | 43088 | 235,8 | 1,0 | 0,9 |
| B | 121650 | 4743648 | 49 | 43088 | 232,8 | 0,9 | 0,8 |
| A | 122738 | 4782672 | 49 | 43056 | 240,0 | 0,8 | 0,9 |

Los 99 lotes estáticos conservan un material y un atlas de 1024 × 1024. Se suman los bytes declarados de los buffers únicos de índices y vértices de esos lotes. Se excluyen texturas, recursos temporales y memoria del controlador. Los envíos y triángulos corresponden al cuadro entero, incluido el recorte por cámara. La iluminación se mantuvo fija. Las normales suavizadas del aro usan el canal de brillo del material, sin añadir una pasada de reflejos.

El recuento geométrico separado de los cinco vehículos antes de ocultación pasa de 7778 triángulos y 10916 vértices en alpha 64 a 6222 y 11068 en alpha 65–66, y 6246 y 9980 en alpha 67. Se aceptan 24 triángulos adicionales respecto de 66 por el contorno redondeado. Renderizado por software, sin tiempos GPU. La dispersión de A y el tamaño de muestra no permiten sostener una ganancia de FPS.

Por separado, [CI 502](https://github.com/Alejolora25/juego-gta/actions/runs/52685333456) verificó 50764 → 48780 triángulos en la vista de arranque al recortar molduras lejanas y la recuperación de detalle al acercarse.
