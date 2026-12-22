# Arquitectura

La entrada histórica index.html arranca Stage4Bootstrap. Sus dominios, recursos, Rapier y PlayCanvas se conservan. sandbox.html es otra entrada estática. La navegación entre páginas permite liberar el contexto WebGL y el audio de cada modo. Los imports relativos funcionan en el subdirectorio de GitHub Pages.

En src/sandbox, main.js inicializa PlayCanvas, reutiliza configureStage4Lighting y PhysicsWorld y acumula pasos de 1/60 s con límite de recuperación de 150 ms. ui.js mantiene eventos del DOM y ajustes. player.js separa cápsula cinemática y cámara de vuelo. launcher.js consulta el primer impacto en cada tramo recorrido y excluye al jugador. config.js centraliza magnitudes ficticias.

city.js describe cajas y detalles relativos. geometry.js une caras con color por vértice en celdas de 18 m para que el motor descarte sectores fuera de vista. world.js sincroniza los colisionadores, fragmentos y marcas. destruction.js decide daño y estabilidad sin depender del renderizador. effects.js separa el arma en una capa con profundidad propia, agrupa partículas en una malla dinámica y sintetiza audio.

Elegimos paneles compuestos frente a vóxeles densos o cortes de malla en caliente por el coste acotado y la correspondencia directa entre abertura y colisión. Los detalles decorativos viajan con el panel. El movimiento y los rebotes se calculan en Rapier. No se guardan daños entre sesiones. La reconstrucción libera mundo y geometría anterior. Sin nuevo framework, empaquetador ni servidor de aplicación.

## Actualización V2

La [decisión 0002](docs/adr/0002-destructible-sections.md) conserva WebGL 2 y Rapier. El [grafo](DESTRUCTION.md) sustituye al recuento global por planta. destruction.js calcula los cambios puros y la consulta espacial. world.js retira piezas y conserva colisionadores de elementos fijos. sections.js gestiona cuerpos compuestos antes de sincronizar el cuadro. geometry.js comparte la generación de mallas estáticas y locales. Un coche desprendido usa una malla agrupada, con ruedas poligonales.

diagnostics.js observa WebGL y tiempos solo con parámetros de diagnóstico. El generador de física se separa del de partículas. El perfil automático usa entrada táctil y capacidades comunicadas por el navegador. No es un regulador continuo de resolución. La cámara estable reutiliza sombras hasta un cambio de pose o actividad física.
