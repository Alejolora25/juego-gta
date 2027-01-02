# Banco de pruebas de Zona Cero V3

## Comparación corta en pantalla normal

Después de guardar la referencia V2, deja enfriar el teléfono. Abre Diagnóstico en horizontal y pulsa **Comparar Bajo, Medio y Alto** y **Iniciar serie**. Se miden exploración, derrumbe programado y reinicios en cada perfil. El orden es fijo. Mantén estable la orientación, el brillo y la energía. Guarda JSON y CSV antes de comenzar otra tanda. La tabla indica los píxeles internos de cada ensayo. El ancho y alto de la ventana se exportan en píxeles CSS.

El resumen señala la menor media de FPS de los tres casos y el mayor P99 por perfil. Se omite si cambia la ventana, falta un ensayo, cambia la configuración de un perfil o faltan muestras de los nueve reinicios. El calentamiento del teléfono puede afectar al último perfil. Repite ese perfil por separado tras una pausa antes de concluir. SwiftShader sirve para validar el flujo de prueba.

## Perfil Personalizado

En el banco, marca **Personalizado**. Ajusta escala sobre CSS, distancia, partículas, escombros, luz, efectos, filtro de textura, resolución de sombras y suavizado. Inicia la serie. Los parámetros quedan fijos al comenzar y solo afectan las filas de ese perfil. Cada ensayo crea un contexto nuevo, excepto en Partida continua. La opción de suavizado se solicita al crear WebGL y el navegador puede rechazarla.

En JSON revisa initial y summary. En CSV revisa filterLevel (solicitado), effectiveFilter (limitado por el adaptador), antialias (concedido), shadows y shadowSize (ignorar si shadows es falso), scale, width y height. Compara la misma escena, semilla y resolución real. Para reproducir la V2 el botón de referencia restablece el perfil Bajo y excluye las opciones personalizadas.

## Si se interrumpe la referencia del Xiaomi

Volver a la misma pestaña y pulsar **Continuar referencia Xiaomi**. Tras recargar, pulsar antes **Recuperar resúmenes**. El próximo ensayo arranca desde el principio. Se conservan los ensayos completos válidos que sigan el orden de referencia. El panel requiere la misma compilación identificada, navegador y DPR. Al incorporar cada ensayo se vuelven a verificar el adaptador, la resolución y los ajustes. Si falta el nombre de la GPU todavía se pueden guardar los resultados e iniciar otra serie. Los informes recuperados llevan summaryOnly y los añadidos llevan resumed. Los intervalos de pausa quedan fuera del tiempo de ejecución. Para evaluar temperatura usa una sesión continua sin interrupciones. Nunca se concatenan sesiones de resistencia.

## Xiaomi 17 Ultra y PC

1. Abre la compilación de la rama V3 en Chrome. El artefacto zona-cero-sin-conexion funciona sin solicitar motores externos. La URL de producción sigue en V2. Para probar en Android, abre el HTML del artefacto en Chrome tras extraerlo. Si el gestor de archivos bloquea JavaScript o la descarga, sirve el contenido del artefacto zona-cero-web-local en una red privada de confianza desde un PC mediante `python3 -m http.server 8000 --directory dist-local --bind IP_LOCAL_DEL_PC`. En el teléfono abre http://IP_LOCAL_DEL_PC:8000/bench.html con la IP de ese PC. Detén el servidor al terminar. Esta ruta HTTP no sirve para evaluar aislamiento o APIs que requieran contexto seguro.
2. Pon el teléfono en horizontal. Cierra otras aplicaciones, desactiva el ahorro de energía y deja la pestaña visible. Anota revisión, dispositivo, frecuencia de pantalla, navegador, temperatura aproximada y si la caché está caliente. Evita cargar el móvil durante la prueba térmica.
3. En el menú toca **Diagnóstico → Usar referencia Xiaomi V2 → Iniciar serie**. No cambies la selección. Espera sin tocar la escena. Cambiar de pestaña detiene la serie. Usa los ocho ensayos del Puerto en Bajo a 557 × 213, semilla 25, de día. La prueba de reparación y los demás perfiles se ejecutan después por separado.
4. Comprueba que cada fila indica OK. Guarda JSON y CSV antes de salir. Prueba en Bajo a resolución normal con la opción de reparación activada. Repite en Medio y Alto, juntos si prefieres. Selecciona dos o tres series para comparar variación. Ultra es opcional. Deja enfriar el móvil entre tandas. Si aparece Revisar, conserva ese archivo para investigar. No uses el resultado para certificar velocidad.
5. En **Serie por perfiles**, selecciona 15 o 30 minutos y un solo perfil. Esta modalidad repite ensayos en mundos nuevos y guarda resúmenes sin filas individuales. Comprueba el primer y último tercio con el mismo caso y resolución. No demuestra estabilidad de un único mundo persistente. Medición libre permite probar jugando y guardar muestras de una sesión corta.

## Una sola partida con daño y reinicio

Para detectar degradación en el mismo mundo, entra en Diagnóstico y cambia Modo a **Partida continua**. Deja solo Bajo marcado y elige Puerto industrial. Inicia la rápida primero. Deben aparecer tres filas OK en el orden brecha, brecha y derrumbe. Descarga JSON y CSV. Si funciona, repite con 15 minutos o 30 minutos. Prueba otro perfil en una sesión separada y registra los cambios térmicos y de resolución. Detener permite recuperar los ciclos cerrados. Salir de la pestaña interrumpe la medición.

Una sola aplicación recibe 60 pasos de calentamiento. Cada ciclo aplica daño sintético al inicio, solicita restauración en el paso 300 y cierra en el 360. La rápida mide tres ciclos. La prolongada suma los intervalos reales medidos después del calentamiento y termina en el primer ciclo completo que alcance la duración. Un equipo lento puede necesitar más tiempo. Los disparos y los controles manuales se prueban aparte.

- Cada fila resume un ciclo. Guardar antes de salir. El JSON omite las muestras individuales para limitar memoria. El CSV incluye cycle, pattern, totalElapsedMs, endHeap, endBatches, endColliders y peakBatches.
- Se comprueba que hubo reparación y que al final se recuperan los lotes de mallas y los colisionadores iniciales sin daños ni grupos sueltos. En cada tercer ciclo se exige también derrumbe y rotura secundaria.
- Comparar medianas de P95 y P99 para ciclos del mismo tipo entre primer y último tercio. Revisar memoria junto con reinicios y geometría. El heap puede variar por la recolección automática. Una celda vacía o nula indica dato no disponible.

## Interpretación

Semilla 25. La matriz calienta 60 pasos y programa 600 por ensayo, unos diez segundos simulados. El acumulador puede procesar varios pasos por cuadro. El tiempo real en un equipo lento puede ser mayor. Se corta a los 240 segundos por ensayo. Las pruebas son scripts. Reposo verifica ausencia de desplazamiento, exploración verifica movimiento y disparo y serie de disparos usan el lanzador del juego y comprueban daños. Brecha, derrumbe, saturación y reparación inyectan impactos para controlar el escenario. Reinicios solicita nueve reinicios sin daños. Reparación exige nueve restauraciones con fichas y celdas reparadas. Una serie controlada no sustituye la prueba táctil manual.

Para repetir un caso en el sitio servido añadir `?map=port&profile=low&seed=25&bench=repair&ticks=600&warmup=60` a la raíz y tocar Entrar. Casos válidos en orden histórico `idle walk shot burst partial collapse debris resets`, más `repair`. Perfiles `auto low medium high ultra custom`. La matriz usa los valores predeterminados de Personalizado. Para ajustar sus deslizadores, usa Medición libre. En PC, J descarga JSON. La pantalla muestra también CSV.

- Verifica initial, resolución interna, DPR, API, adaptador y aceleración. unknown no certifica GPU física. El perfil automático depende de tacto, memoria disponible y DPR.
- FPS usa cuadros divididos por tiempo real. P50, P95 y P99 son milisegundos por cuadro. physicsMs, playerMs y meshMs son tiempos acumulados de CPU en summary. El heap JS disponible no incluye toda la memoria WASM ni la gráfica.
- peakResetMs es el máximo de CPU sincrónica de reinicio. peakRestoreMeshMs cubre el cambio de mallas y peakResetFrameMs mide el intervalo de cuadro registrado con el evento. Examina también el siguiente cuadro. Un pico de CPU y el P99 de presentación son observaciones distintas.
- GPU usa consultas asíncronas opcionales EXT_disjoint_timer_query_webgl2. Los resultados pueden llegar en cuadros posteriores. Si no hay muestras válidas, gpuMeanMs queda nulo. Los triángulos cuentan envíos de dibujo, incluidas sombras.
- En la serie rápida el JSON contiene filas individuales y el CSV contiene un resumen por ensayo. Sin envío automático. Revisar identificadores de navegador y GPU antes de compartir.

## Diagnóstico de la recuperación

La tabla indica resolución interna, perfil efectivo y el intervalo máximo **Tras reiniciar**. El adaptador y la API aparecen al recibir el primer resultado. Una raya indica que faltan muestras. En el JSON y el CSV de la serie, postResetSamples cuenta los eventos con un cuadro posterior disponible y peakPostResetMs toma el máximo de esos intervalos. Contrastar con peakResetMs, peakResetFrameMs y P99 antes de atribuir la pausa a una causa concreta. Reinicios y Reparación deben producir nueve muestras cada uno en la serie rápida. En sesión continua se mide un reinicio por ciclo.

En el Puerto revisar stagedDrops, retainedPanels y secondary para distinguir el primer contacto del final de la segunda caída. peakChips y peakChipBatches miden respectivamente los fragmentos pequeños y los lotes visibles por material. Son máximos que pueden corresponder a cuadros distintos.

## Entrega y arranque

En una URL HTTP(S), ttfbMs llega hasta el primer byte de la navegación y htmlDownloadMs mide el resto de la respuesta HTML. htmlTransferBytes incluye cabeceras, htmlEncodedBytes y htmlDecodedBytes son tamaños de cuerpo. engineTransferBytes y engineDecodedBytes cubren los dos motores si ambos exponen sus tamaños. Un valor nulo significa sin datos suficientes. Un cero de transferencia con cuerpo visible puede indicar caché. playcanvasFetchMs y rapierFetchMs se pueden solapar. No sumarlos.

menuMs marca el montaje del diagnóstico, antes de mostrar el menú. firstPlayMs llega desde el inicio del documento al primer postrender en juego e incluye la espera del usuario. clickToPlayMs parte del clic en Entrar. Ambos marcan envío de render, no presentación en pantalla ni duración GPU. La matriz guarda estos datos en el resumen JSON y el CSV. La partida continua reutiliza la misma carga. El archivo portátil carece de tiempos HTTP para su HTML.

Para comparar proveedores con la misma revisión, ejecutar Reposo en ventana nueva sin caché previa y repetir en la misma ventana con caché habilitada. Repetir tres veces alternando el proveedor inicial, con idéntico perfil, mapa y dispositivo. Separar por resolución, navegador y adaptador. Un contexto nuevo no enfría la CDN. Comparar la mediana de carga separada del P95 de cuadro.

## Serie de referencia y sesiones prolongadas

En Diagnóstico, pulsa **Usar referencia Xiaomi V2** y después **Iniciar serie**. Conserva el perfil Bajo, Puerto, semilla 25, sin sombras y 557 × 213 internos. Las ocho columnas de resultados por caso se acompañan de lecturas V2 únicamente si coinciden las condiciones comprobables. Los datos antiguos son una transcripción del usuario. El banco no identifica que el teléfono sea el mismo. Guarda JSON y CSV. Repite con Medio y Alto a tamaño natural por separado.

Para buscar degradación elige Partida continua, un solo perfil y 15 o 30 minutos. Deja la pestaña visible. Se comparan, por patrón de brecha o derrumbe, dos medianas de tres ciclos válidos con dimensiones constantes. La última menos la primera se exporta en deltaFps, deltaP95Ms, deltaP99Ms, deltaPostResetMs y deltaHeapBytes. matchedCycles indica cuántos ciclos coinciden. Quedan en blanco sin suficientes ciclos o sin acceso a la métrica. La sesión rápida de tres ciclos no permite deducir tendencias. Un aumento de memoria JS puede incluir recolección pendiente. La prueba no mide temperatura ni memoria GPU.

## Revisión y regularidad

En la compilación, el campo build identifica la versión y los doce primeros dígitos de la revisión de origen. Si falta el historial se usa local. La página de fuentes sin compilar muestra source. En una solicitud de cambios el identificador apunta a la rama propuesta. Guarda el JSON de cada sesión y comprueba el identificador en la pantalla de resultados.

- longFrames cuenta los intervalos de más de 1000/30 ms. longestRun es la racha más larga.
- stalls cuenta los intervalos de 50 ms o más. worstMs conserva el más largo, aunque afecte a menos del 1 % de la serie.
- Son intervalos entre fotogramas. Las consultas GPU, cuando están disponibles, son una medida separada.
- Las matrices fijan la escala de imagen. Para comparar iluminación repite la misma serie con Luz en Día y Atardecer. El botón de referencia del Xiaomi selecciona Día. La escala dinámica es opcional durante el juego normal.

## Interrupción en el teléfono

En la misma pestaña, vuelve al banco después de recargar y pulsa **Recuperar resúmenes**. Exporta los ensayos completos antes de iniciar otra serie. El primer resultado nuevo reemplaza la copia anterior. La copia usa sessionStorage si el navegador lo permite, se marca con summaryOnly y omite las filas por fotograma. No recupera una partida física en curso. Para el detalle usa la descarga original antes de cerrar. Borrar copia local deja intacta la tabla actual.

La columna Contactos cuenta fracturas secundarias con un punto de contacto informado por Rapier. Las columnas GPU muestran media y P95 de muestras asíncronas válidas. Un guion indica que no hubo muestras. El navegador puede entregar las consultas con varios cuadros de retraso. Desde alpha 41 se registran en la fila que inició la consulta. Al pausar o cerrar, las consultas pendientes se descartan sin bloquear. Un resultado pendiente, inválido o ausente queda vacío. La última fila puede carecer de tiempo GPU.

### Comparabilidad y pantalla

La columna de estado avisa si cambiaste la resolución o ajustes durante un ensayo. En JSON, exercised indica si ocurrió la acción esperada. valid exige también estabilidad de resolución y de ajustes. La serie de disparos estándar requiere siete disparos. vehicleHits registra los impactos confirmados de vehículos sobre mobiliario. El navegador puede permitir que la pantalla permanezca activa durante la serie. Si no lo permite, ajusta temporalmente la suspensión automática antes del ensayo largo y vuelve a activarla después. Cambiar de pestaña detiene la medición y libera la solicitud.

## Lectura de la serie Xiaomi y de la valoración

La media aritmética usa una lectura de FPS por caso. El mayor P99 se muestra con su caso. La serie exige ocho casos únicos de una misma compilación y configuración, 60 pasos previos y 600 de medición, además de nueve muestras posteriores al reinicio. Una serie incompleta o inválida conserva sus filas sin emitir comparación global. El resumen recuperado en la misma pestaña se somete a estas comprobaciones. No contiene los cuadros individuales.

Los deltas de media FPS y P99 de reinicios se calculan frente a las lecturas transcritas de V2 únicamente si se informa Android, Adreno 840 y DPR 3 sin indicios de software. Esto no identifica el teléfono ni controla la temperatura o la versión de Chrome. Confirma las condiciones manualmente. Un P99 menor indica un intervalo más corto.

Tras jugar, abre **Valorar mi partida** al final del banco. Elige el mapa, el perfil y la escucha que usaste. Puntúa los nueve aspectos, descarga **Valoración JSON** antes de salir y conserva el archivo junto al JSON del banco. El formulario es voluntario, sin telemetría ni guardado automático. Los datos de prueba de Chromium son ficticios y nunca cuentan como una valoración del usuario.

## Límites de los ensayos desde alpha 19

El informe separa los pasos medidos (measuredSteps, steps por cuadro) del tiempo de pared de los cuadros completos. Tras 60 pasos previos, 600 pasos de medida equivalen a 10 000 ms simulados a 60 Hz. Cada ciclo continuo mide 360 pasos. El coste de CPU y el tiempo real de los cuadros que cruzan el calentamiento incluyen el cuadro completo. No se recortan esos tiempos para calcular FPS. Las consultas GPU no incluyen el calentamiento ni pasan pendientes de un ciclo a otro. Una muestra GPU ausente sigue siendo nula. El primer y último cuadro parcial pueden influir en la comparación de dispositivos lentos.

## Interrupción gráfica

Si el navegador pierde el contexto WebGL, el banco detiene la serie. Guarda los resultados anteriores o continúa la referencia Xiaomi desde el último resumen válido. El ensayo afectado debe repetirse. Los informes de diagnóstico manual indican lostContext si se perdió el contexto. Evita mezclar estos registros con mediciones continuas.

## Caché del sitio con motores locales

La distribución web de Standalone separa las páginas HTML de los módulos y estilos. Las rutas relativas de estos últimos incluyen una huella de su contenido. El servidor de ensayo aplica las reglas de `_headers` en la subruta. Un host que ignore ese archivo puede revalidar los recursos en cada visita. Para actualizar, subir primero las rutas versionadas y luego las páginas, conservar los directorios anteriores durante la transición y evitar una caché larga para HTML.

En JSON y CSV, appFiles cuenta las entradas versionadas de PerformanceResourceTiming. appTransferBytes y appDecodedBytes son respectivamente los bytes transferidos y el tamaño descomprimido informado. Un valor nulo indica que la medición falta o es incompleta. La descarga de los motores se mide aparte. La prueba con servidor local también comprueba el contador de solicitudes, la carga de Diagnóstico y el funcionamiento de las rutas relativas con /juego-gta/. El HTML portátil mantiene sus módulos integrados.

### Interrupción de la comparación de nueve ensayos

En la misma pestaña de la compilación, toca **Recuperar resúmenes** tras recargar y **Continuar comparación de perfiles**. Si solo detuviste la serie, basta con el segundo botón. Se conserva cada ensayo válido y el siguiente empieza desde cero. El navegador debe permitir sessionStorage para recuperar después de recargar. Conserva la orientación y el tamaño de la ventana, incluido el estado de las barras del navegador.

Si cambia la versión, el navegador, el DPR, el adaptador o la resolución de un mismo perfil, la serie no se combina. Descarga los datos que conserves antes de iniciar otra. Las filas recuperadas no tienen muestras individuales y los ensayos nuevos llevan resumed. Una sesión interrumpida no sirve para medir calentamiento continuo.

### Tiempo de actualización de CPU

Solo en diagnóstico, updateCpuMs mide desde el comienzo del bloque de pasos fijos hasta terminar los efectos. Incluye la simulación, el trabajo de los guiones sintéticos de prueba, syncCpuMs (sincronización de escena y posiciones) y effectsCpuMs (efectos y mezcla solicitada desde JavaScript). No suma la preparación anterior al bloque ni el dibujo posterior. No sumes campos que se solapan. Los máximos se exportan con el prefijo peak. La medida de reinicio sigue separada en resetMs y peakPostResetMs.

gpuTimerAvailable indica disponibilidad de la extensión WebGL. Comprueba gpuSamples antes de interpretar la media. Los tiempos de consultas asíncronas se asignan al fotograma de envío. No se deriva el tiempo GPU a partir del tiempo de CPU o del intervalo entre cuadros.

### Estado de cada medición

En JSON y CSV, status distingue manual, running, interrupted, incomplete y complete. Solo compara ensayos automáticos completos con valid y exercised verdaderos. Una pausa durante los pasos medidos invalida la continuidad. El temporizador GPU distingue unavailable (sin extensión), no-samples (sin consultas resueltas), sampled y context-lost. Las métricas sin observaciones son null en JSON y celdas vacías en CSV. Cero muestras válidas no equivale a cero milisegundos. El estado de aceleración unknown requiere verificar el dispositivo. El renderizado por software se indica por separado en acceleration.

### Comprobar una recuperación

El JSON contiene un arreglo de ensayos. seriesStatus describe el conjunto y status cada ensayo. seriesIndex comienza en 1. seriesCount indica cuántos resultados contiene la descarga. seriesTarget es el número planificado o null para duración abierta. Una ejecución detenida puede contener ensayos válidos ya terminados. El intento en curso no se guarda como terminado. En copias antiguas sin marcador, unknown evita atribuirles un final que no consta.

En la comparación por perfiles y la referencia Xiaomi, una ventana incompatible o un ensayo inválido detienen la secuencia antes de añadirlo. Vuelve a la misma pestaña, tamaño y orientación. Si acabas de recargar, pulsa recuperar y después continuar. Los registros summaryOnly carecen de muestras individuales. resumed distingue los ensayos nuevos tras reanudar. Descarga el JSON antes de cerrar la pestaña. No uses una sesión reanudada para medir degradación térmica.

La prueba Mobile profile matrix conserva interrupted.json, recovered.json, series.json, series.csv y summary.png. Verifica en Chromium sin conexión que el primer resumen no cambie, que el orden sea exacto y que las mediciones GPU ausentes sigan vacías. renderSamples cuenta los intervalos del hilo principal medidos entre prerender y postrender.

### Límite de los reinicios desde alpha 51

En Reinicios y Reparación las solicitudes usan los índices 60, 120 y así hasta 540, contados desde cero. Se dibuja el estado al terminar el paso correspondiente. El siguiente cuadro restaura el mundo antes de avanzar, conservando el tiempo pendiente del bucle fijo. resetAfterStep registra los pasos ya medidos en ese momento (61 a 541). Partida continua reinicia después del paso 301 de cada ciclo. Un reinicio manual durante un ensayo medido interrumpe la medición. No confundir resetMs con la duración del intervalo posterior. Al comparar con versiones previas hay que tener en cuenta el cambio del límite de paso.

Desde alpha 54, `resetScheduleValid` compara el número de pasos acumulados al inicio de cada cuadro de restauración con el paso registrado y con el guion del ensayo. Un desfase invalida la prueba aunque el total coincida. El campo es nulo si el ensayo no ha terminado o carece de reinicios previstos. Los resúmenes de comparación con reinicios necesitan las nueve solicitudes, los nueve intervalos posteriores y la secuencia verificada. Los informes anteriores se pueden descargar aunque no sirvan para continuar una serie de otra versión.

La copia de esta pestaña se reemplaza después de guardar el primer resumen de la nueva serie. Si el navegador rechaza la escritura, descarga los resultados en memoria antes de recargar. El último conjunto confirmado queda disponible en la pestaña mientras el navegador mantenga su almacenamiento. Si falta una fila o su formato es ilegible, se recuperan solo los resúmenes consecutivos anteriores y la serie se identifica como interrumpida. No se rellenan huecos. El archivo completo sigue siendo necesario para conservar las mediciones por fotograma.

## Identidad y recuperación de serie

Conservar seriesId y seriesIndex al manejar los resúmenes persistidos. La prueba portátil verifica el primer resumen, el orden de los ocho restantes y una segunda recarga con los nueve intactos. En el banco las preferencias son independientes. Distinguir peakScore y peakCarsBroken de los récords del jugador. Revisar steadyView, softFlash, softImpact y pulseTouch antes de comparar. Un gpuMs vacío en CSV o null en JSON indica que falta la medición.

## Cobertura del temporizador GPU

La tabla cuenta los fotogramas con tiempo GPU y el total observado. Un valor de 0 / 90 significa que faltan las 90 lecturas. Una lectura real de 0 ms sí cuenta. JSON y CSV de la serie incluyen gpuSamples y gpuMissingFrames. Las consultas WebGL se recogen por orden de emisión hasta la primera no disponible. Las que aún están pendientes al terminar siguen sin medición. Los percentiles GPU describen únicamente las muestras recuperadas. No sustituyen la cadencia ni los tiempos de CPU y física. Si una fila de la copia tiene tiempos ilegibles, solo se recupera el prefijo válido.

### Continuidad de la partida prolongada

Cada ciclo nuevo debe completar 360 pasos y un reinicio programado. La secuencia de dos brechas y un derrumbe se verifica antes de guardar cada resumen. Si faltan ciclos, se repiten, cambia la resolución entre ciclos o el motor no ejecuta la acción, la serie se interrumpe y conserva el tramo válido. Tras recargar se pueden exportar resúmenes anteriores. Inicia una partida nueva para medir otra sesión continua.

## Verificar el archivo recibido del móvil

Para una exportación JSON de **Usar referencia Xiaomi V2** o **Comparar Bajo, Medio y Alto**, ejecuta en el equipo de revisión `node tools/audit-series.mjs ruta/al/archivo.json` desde la raíz con Node 22. El teléfono solo necesita un navegador. La revisión es local y no transmite el archivo. Usa la revisión de código que generó los datos.

El verificador comprueba serie, posición, carga de trabajo, dispositivo y reinicios. En los ensayos con cuadros recalcula FPS, percentiles y tiempos de física, jugador, geometría y GPU. `verified` cuenta esos ensayos. `summaryOnly` cuenta los que solo conservan el resumen, sin posibilidad de recalcular cada fotograma. `gpuSamples` contabiliza las consultas disponibles declaradas, incluidas las de los resúmenes. La ausencia de muestras no equivale a un tiempo de cero. Un código de salida 1 pide revisar el archivo antes de comparar.

El análisis comprueba coherencia. No demuestra procedencia ni certifica el hardware. Conserva los originales de las series interrumpidas. Las valoraciones humanas se revisan por separado.

El mismo comando acepta **Partida continua**. Estos ciclos solo guardan resúmenes para limitar la memoria durante 15 o 30 minutos. Comprueba la secuencia brecha, brecha y derrumbe, reparaciones, lotes, colisionadores y tiempo real acumulado. Recalcula el cambio entre la mediana de los tres primeros y los tres últimos ciclos de cada patrón. Menos de seis ciclos comparables dejan el cambio sin dato. Un cambio no identifica por sí mismo su causa térmica. Confirma la duración observando `comparison.elapsedMs`. Una serie interrumpida no se une a otra distinta.

Con fotogramas se contrasta también la acción de cada prueba con las posiciones, pasos, impactos, colapsos, contactos y reinicios. Por ejemplo, una fila marcada como paseo sin desplazamiento no valida el ensayo. Las filas recuperadas siguen disponibles para comparar resúmenes, sin poder revisar el movimiento fotograma a fotograma. La tarea reference en Mobile profile matrix graba las ocho acciones de referencia en Chromium sin conexión y conserva el JSON como artefacto de prueba. No lo uses para certificar el Xiaomi.
