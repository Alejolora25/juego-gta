# Banco de pruebas de Zona Cero V3

## Xiaomi 17 Ultra y PC

1. Abre la compilación de la rama V3 en Chrome con conexión. La URL de producción sigue en V2. Para probar en Android, abre el HTML del artefacto en Chrome tras extraerlo. Si el gestor de archivos bloquea JavaScript o la descarga, sirve dist en una red privada de confianza desde un PC mediante `python3 -m http.server 8000 --directory dist --bind IP_LOCAL_DEL_PC`. En el teléfono abre http://IP_LOCAL_DEL_PC:8000/bench.html con la IP de ese PC. Detén el servidor al terminar. Esta ruta HTTP no sirve para evaluar aislamiento o APIs que requieran contexto seguro.
2. Pon el teléfono en horizontal. Cierra otras aplicaciones, desactiva el ahorro de energía y deja la pestaña visible. Anota revisión, dispositivo, frecuencia de pantalla, navegador, temperatura aproximada y si la caché está caliente. Evita cargar el móvil durante la prueba térmica.
3. En el menú toca Diagnóstico. Primero elige Puerto industrial, Bajo, Rápida, una serie y las ocho casillas originales. Activa también la prueba opcional con daño previo. Pulsa Iniciar serie. Espera sin tocar la escena. Cambiar de pestaña detiene la serie.
4. Comprueba que cada fila indica OK. Guarda JSON y CSV antes de salir. Repite en Medio y Alto, juntos si prefieres. Selecciona dos o tres series para comparar variación. Ultra es opcional. Deja enfriar el móvil entre tandas. Si aparece Revisar, conserva ese archivo para investigar. No uses el resultado para certificar velocidad.
5. Para observar degradación, selecciona 15 o 30 minutos y un solo perfil. Esta modalidad repite ensayos en mundos nuevos y guarda resúmenes sin filas individuales. Comprueba el primer y último tercio con el mismo caso y resolución. No demuestra estabilidad de un único mundo persistente. Medición libre permite probar jugando y guardar muestras de una sesión corta.

## Interpretación

Semilla 25. La matriz calienta 60 pasos y programa 600 por ensayo, unos diez segundos simulados. El acumulador puede procesar varios pasos por cuadro. El tiempo real en un equipo lento puede ser mayor. Se corta a los 240 segundos por ensayo. Las pruebas son scripts. Reposo verifica ausencia de desplazamiento, exploración verifica movimiento y disparo y serie de disparos usan el lanzador del juego y comprueban daños. Brecha, derrumbe, saturación y reparación inyectan impactos para controlar el escenario. Reinicios solicita nueve reinicios sin daños. Reparación exige nueve restauraciones con fichas y celdas reparadas. Una serie controlada no sustituye la prueba táctil manual.

Para repetir un caso en el sitio servido añadir `?map=port&profile=low&seed=25&bench=repair&ticks=600&warmup=60` a la raíz y tocar Entrar. Casos válidos en orden histórico `idle walk shot burst partial collapse debris resets`, más `repair`. Perfiles `auto low medium high ultra custom`. La matriz usa los valores predeterminados de Personalizado. Para ajustar sus deslizadores, usa Medición libre. En PC, J descarga JSON. La pantalla muestra también CSV.

- Verifica initial, resolución interna, DPR, API, adaptador y aceleración. unknown no certifica GPU física. El perfil automático depende de tacto, memoria disponible y DPR.
- FPS usa cuadros divididos por tiempo real. P50, P95 y P99 son milisegundos por cuadro. physicsMs, playerMs y meshMs son tiempos acumulados de CPU en summary. El heap JS disponible no incluye toda la memoria WASM ni la gráfica.
- peakResetMs es el máximo de CPU sincrónica de reinicio. peakRestoreMeshMs cubre el cambio de mallas y peakResetFrameMs mide el intervalo de cuadro registrado con el evento. Examina también el siguiente cuadro. Un pico de CPU y el P99 de presentación son observaciones distintas.
- GPU usa consultas asíncronas opcionales EXT_disjoint_timer_query_webgl2. Los resultados pueden llegar en cuadros posteriores. Si no hay muestras válidas, gpuMeanMs queda nulo. Los triángulos cuentan envíos de dibujo, incluidas sombras.
- En la serie rápida el JSON contiene filas individuales y el CSV contiene un resumen por ensayo. Sin envío automático. Revisar identificadores de navegador y GPU antes de compartir.
