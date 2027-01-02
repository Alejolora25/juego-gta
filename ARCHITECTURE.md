# Arquitectura V3

index.html usa un import map y módulos ES. sandbox.html conserva enlaces de diagnóstico. La entrada principal crea PlayCanvas 2.23.0 en WebGL 2 y una instancia Rapier 0.19.3 compat WASM. El servidor solo entrega archivos. Se conservan dos adaptadores compartidos de infraestructura, sin los controladores de campaña.

| Módulo en src/sandbox | Responsabilidad |
| --- | --- |
| main, config | Ciclo, paso fijo a 60 Hz con acumulador, cámara, iluminación, límites de perfil y actualización de sombras |
| ui, player | Entrada multitáctil, ratón y teclado, movimiento cinemático y estado de sesión |
| launcher, world | Rayo barrido por paso, colisiones, impactos, ruedas, fragmentos y restauración localizada |
| city, detail, geometry, sky | Descriptores de escena, atlas procedural, mallas por celda y cielo |
| destruction, sections | Índice espacial, conectividad, temporizador de integridad y cuerpos compuestos |
| effects, audio | Pulso 25, atlas de partículas, mezcla Web Audio, muestras originales, panorámica y distancia |
| diagnostics, matrix | Captura opcional, consultas GPU asíncronas, ejecución en iframe del mismo origen y exportaciones |

La distribución de HTTP copia únicamente entradas web, estilos y src. El HTML portátil reescribe los imports locales mediante un mapa de módulos embebidos. No incluye los motores de comparación. Ambos formatos necesitan acceso a jsDelivr. No se requiere WebGPU, aislamiento entre orígenes, servicio de sesión ni base de datos.

Una restauración dentro del mapa conserva terreno, índices, materiales y colisionadores sin cambios. Libera las piezas móviles, restaura las piezas muertas, vacía el temporizador, reinicia el personaje y reactiva la malla inicial de cada celda dañada. Durante la partida cada celda conserva hasta dos mallas, original y variante actual. Se destruye la variante anterior al sustituirla. Un cambio de escenario libera el mundo anterior. Ver [decisión](docs/adr/0003-v3.md).

El generador city.js define los anillos de cada chasis en coordenadas locales. geometry.js comparte las secciones de carrocería con la envolvente convexa de Rapier creada en world.js. La envolvente toma también el contorno de la base, los neumáticos y la caja del camión. Los coches y camiones usan una envolvente. La camioneta usa cinco formas para que el espacio superior de su caja quede abierto. Son base, cabina, dos paredes laterales y portón. Cada una identifica la misma pieza del juego y las cinco pasan juntas a un único cuerpo móvil cuando recibe daño. Los neumáticos expulsados tienen sus propios cuerpos temporales.

Los ensayos continuos conservan la instancia del juego y del mundo. diagnostics.js agrega un ciclo en el marco del juego. matrix.js copia el resumen hacia la página principal, libera las muestras y mantiene una tabla exportable. La serie por perfiles sigue creando una instancia separada por ensayo.

## Tramo de impacto

destruction.js calcula la partición sobre las conexiones originales. sections.js mantiene la asociación entre paneles y colisionadores hasta terminar la caída. world.js conserva el inventario de cuerpos y entrega transformaciones a shards.js. El búfer de cada material se reutiliza entre reinicios y se libera al cambiar de mapa. effects.js mantiene los planos translúcidos ordenados por profundidad en una sola malla, independiente de la lista de reciclaje. audio.js prepara las muestras PCM y suspende su contexto tras el fundido de pausa. Los tiempos del mezclador son independientes del reloj de simulación.

## Alpha 3

El proyectil entrega a world.impact el colisionador alcanzado por el barrido. sections.hit transforma el contacto a coordenadas de la malla, recorta la pieza y conserva las componentes conectadas. El mundo emite una confirmación breve desde el impacto. La interfaz no toma decisiones sobre el daño.

La máscara de suelo se genera una vez por mundo. scorchField conserva 20 quads en un buffer circular y agrupa las escrituras de cada fotograma. El chasis y la caja comparten material y atlas, con geometría separada al soltar la carga. El controlador acumula el mayor aterrizaje entre fotogramas para que el mezclador de audio lo consuma una sola vez.

## Iluminación, resolución y reto

El cambio de hora comparte los lotes del mundo y modifica cielo, luz direccional, relleno, niebla y emisión. El atlas de emisión se crea bajo demanda por dispositivo. lightPools.js dibuja huellas aditivas sobre el suelo del mapa en una malla sin colisionadores y actualiza sus índices visibles al cambiar los vehículos o farolas. No calcula reflejos físicos. Las huellas asumen la calzada plana y la orientación de los vehículos estacionados.

resolution.js observa intervalos de presentación y propone un límite de resolución a main.js. El paso fijo de Rapier se conserva. challenge.js gestiona el reto y su ventana en tiempo simulado. El sonido de disponibilidad y confirmación se genera en audio.js con el presupuesto de voces del mezclador.

## Alpha 5

Rapier envía el punto de contacto del solver a la capa audiovisual. La cobertura del oyente consulta los mismos pisos supervivientes que los restos. Los ajustes de usuario persisten por separado de QA y las series de medición.

## Alpha 6

El índice espacial restringe las consultas de suelo y oclusión acústica a las losas próximas. La consulta final comprueba daño y bordes. El contacto del solver se comparte entre la caída y el choque de vehículos, siempre con Rapier como única fuente física. El descarte en profundidad afecta al envío de partículas al renderizador y deja avanzar su vida.

## Ciclo de vida y chasis · alpha 22

En juego el evento webglcontextlost silencia el mezclador, cancela la entrada y detiene los pasos de Rapier. PlayCanvas gestiona los recursos gráficos. Tras la restauración se solicita un cuadro y solo el jugador reanuda. Un ensayo interrumpido termina como inválido. Los identificadores de consulta GPU del contexto perdido se descartan.

La carrocería dinámica recibe una copia del descriptor original con máscara de ruedas. Cada eje se desprende una vez. El segundo cambio de malla conserva el cuerpo y la pose. El anclaje móvil de chapa usa coordenadas locales transformadas a mundo. Sonido y nuevas emisiones de humo lo comparten. Las partículas ya emitidas conservan su posición en el mundo.
