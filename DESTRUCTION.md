# Integridad de juego y persistencia

Las piezas tienen identificadores estables y enlaces entre caras de un mismo edificio. La búsqueda espacial en columnas de 8 unidades filtra candidatos. El contacto en una esquina no cuenta como enlace. El recorrido solo examina grupos tocados.

V2 mantenía una sección suspendida si quedaba siquiera un camino al suelo. En V3 una banda de al menos seis fichas de pared, puerta o vidrio que conserva como máximo el 28 % de su colección inicial, con piso o cubierta encima, entra en estado inestable. Tras 0,65 segundos de simulación se retiran las fichas restantes de esa banda y se recalculan islas. Un desprendimiento previo cancela el temporizador obsoleto. La regla solo tiene sentido para el mapa del juego.

Los estados de edificio son intact, damaged, unstable y collapsed. Los fragmentos separados conservan la malla como una unidad con varios colisionadores. Contacto y pérdida de velocidad o atasco provocan la fragmentación secundaria. Una colisión puede generar otro evento de juego. Hay un límite de 4 u 8 secciones y de 20 a 120 escombros activos según perfil. Hasta 12 lotes de restos decorativos mantienen la huella de las caídas. No constituyen obstáculos. Las secciones jubiladas por límite también dejan restos.

La destrucción permanece discretizada. Se deben revisar las caídas sobre pisos altos y la retirada de grupos al saturar el presupuesto. Los ensayos de apoyo usan daños inyectados, separados de las pruebas de disparo y cruce de brechas.
