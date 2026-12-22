# Diagnóstico de la campaña y rendimiento

Referencia **38decca**, antes del sandbox. El inventario de GitHub contiene 417 entradas incluyendo directorios. Hay 44 GLB, nueve glTF, 19 fuentes Blender, texturas, vídeos de referencia y decodificadores Basis y Draco. No hay pistas de audio independientes. El README histórico describe Three.js pero index.html arranca Stage4Bootstrap, PlayCanvas 2.23.0 y Rapier 0.19.3 por CDN.

Se conserva la campaña y su piloto de cuatro distritos y 83 edificios, con los cinco personajes, controles táctiles, cámara en tercera persona, misiones, diálogos, HUD y combate. Las mallas del piloto se separan de las huellas estáticas. El controlador actual resuelve el movimiento horizontal y los disparos desaparecen al chocar. Reutilizar esas huellas enteras impediría atravesar un muro perforado. La nueva escena necesita cuerpos independientes y geometría que se pueda retirar. Se reutilizan el motor, la infraestructura de físicas y las pruebas, manteniendo las reglas de campaña aisladas.

CI [#317](https://github.com/Alejolora25/juego-gta/actions/runs/50927176352) pasó sin cambios. [#320](https://github.com/Alejolora25/juego-gta/actions/runs/50928051131) pasó siete pruebas Chromium incluida la medición con servidor local en el runner Ubuntu. A 800 × 450 y en la entrada normal, 3333 ms de navegación a inicio del capítulo, 4,48 FPS en 20 intervalos requestAnimationFrame y percentil 95 de 233,4 ms. Se genera campaign.png. Muestra corta con WebGL sin GPU dedicada garantizada, no representa un Samsung ni acredita 60 FPS.

Deuda detectada durante la medición. El CSS oculta #loading desde el principio y #play puede recibir clics antes de tener manejador. La primera medición falló dos veces por esta condición. El test espera el manejador. La prueba sintáctica histórica cubre solo ocho archivos. La carga por CDN añade variabilidad. Stage4PerformanceBudget calcula recomendaciones pero no garantiza su aplicación ni mide tiempos de cola de GPU.

## Zona Cero

En [#331](https://github.com/Alejolora25/juego-gta/actions/runs/50930988876), Chromium sin aceleración dedicada confirmada, 800 × 450, 20 intervalos en el puerto quieto por perfil. Menú listo en 1151 ms. Calidad normal con sombras, 1,18 FPS y p95 de 950 ms. Calidad reducida a 0,72 de resolución relativa sin sombras, 2,43 FPS y p95 de 617 ms. La prueba falló posteriormente al esperar un giro de cámara. No se comparan con la campaña como si fuera la misma escena. La ejecución #330 miraba al cielo y se excluye.

La primera abertura del puerto eliminó 16 paneles. El límite de escombros redujo los 64 cuerpos de la toma normal (#327) a 38. Se conservan hasta 100 en modo normal y 140 partículas reutilizables. La pausa solicita redibujado al cambiar ajustes o escenario. Las capturas del menú y del impacto se guardan en docs/sandbox. No se midieron memoria residente, latencia táctil ni FPS sostenidos en hardware de usuario. Pendiente perfilado de sombras y escombros en una GPU real antes de ajustar presupuestos o afirmar 60 FPS.

## Zona Cero V2

Los trabajos [335](https://github.com/Alejolora25/juego-gta/actions/runs/50975631970) y [336](https://github.com/Alejolora25/juego-gta/actions/runs/50975638605) confirman ANGLE Vulkan SwiftShader en WebGL 2 para la referencia instrumentada anterior a la conectividad. En la muestra baja del 335, 1 ms de física frente a 211,6 ms de cuadro en reposo. No es una medida de tiempo GPU. No sabemos qué dispositivo usaron #333 y #334.

| CI | FPS reposo normal / reducido | p95 normal / reducido en ms | Menú ms |
|---|---|---|---|
| 335 | 1,94 / 4,60 | 566,8 / 266,7 | 812 |
| 336 | 2,33 / 6,12 | 500 / 200 | 708 |
| 343 | 1,30 / 2,69 | 833,4 / 500 | 948 |
| 344 | 1,20 / 2,17 | 1083,3 / 616,7 | 841 |

Los [343](https://github.com/Alejolora25/juego-gta/actions/runs/50976949152) y [344](https://github.com/Alejolora25/juego-gta/actions/runs/50976956743) pasaron 77 pruebas de Node y 12 Chromium sobre dist. 20 intervalos por perfil a 800 × 450 CSS y 576 × 324 internos en baja. Diferentes máquinas y variación elevada, sin evidencia de aumento de FPS global. En la vista inmóvil normal pasamos de 155 llamadas en una muestra del 340 a 56 en la muestra del 343 al evitar regenerar sombras por microdesplazamientos. En 343 se contaron 38.364 triángulos por cuadro en esa vista. No equivale a la geometría única de todo el mapa.

Derrumbe en Puerto, semilla 25 y 270 pasos a 600 × 360 CSS en baja. En 343 hubo 45 intervalos, 13.525,5 ms reales, 4.500 simulados y 3,33 FPS. p50/95/99 de 260,7 / 636,7 / 908,9 ms. Acumulados de 104,2 ms de física, 21,4 de control y 22,1 de reconstrucción y alta de grupos. En 344 se registraron 3,56 FPS y p95 de 557,8 ms. Un grupo de 74 piezas con una rotura secundaria en ambos. No se demostró daño en cadena en esos recorridos.

Comparativa aislada V8 del índice de daño. Mismos 100 centros de tests/destruction.test.js repetidos diez veces sin modificar el mapa por lote, alternando lista e índice, reloj Date.now. Puerto, tres lotes de lista 434/406/402 ms e índice 65/60/64 ms, 2.900 roturas por lote. Patio 57/61/53 y 8/7/8 ms, 840 roturas. No incluye construcción del índice, colisiones, buffers o GPU. El valor principal es reducir el trabajo por consulta. No explica el bajo rendimiento en reposo.

Ver [BENCHMARKS.md](BENCHMARKS.md). Sin certificación de 30 o 60 FPS, estabilidad térmica, memoria o GPU física. El límite de dt del motor puede ser inferior a 150 ms. Vigilar tiempo perdido antes de modificar el reloj.
