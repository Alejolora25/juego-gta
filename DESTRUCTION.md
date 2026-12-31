# Integridad de juego y persistencia

Las piezas tienen identificadores estables y enlaces entre caras de un mismo edificio. La búsqueda espacial en columnas de 8 unidades filtra candidatos. El contacto en una esquina no cuenta como enlace. El recorrido solo examina grupos tocados.

V2 mantenía una sección suspendida si quedaba siquiera un camino al suelo. En V3 una banda de al menos seis fichas de pared, puerta o vidrio que conserva como máximo el 28 % de su colección inicial, con piso o cubierta encima, entra en estado inestable. Tras 0,65 segundos de simulación se retiran las fichas restantes de esa banda y se recalculan islas. Un desprendimiento previo cancela el temporizador obsoleto. La regla solo tiene sentido para el mapa del juego.

Los estados de edificio son intact, damaged, unstable y collapsed. Los fragmentos separados conservan la malla como una unidad con varios colisionadores. Contacto y pérdida de velocidad o atasco provocan la fragmentación secundaria. Una colisión puede generar otro evento de juego. Hay un límite de 4 u 8 secciones y de 20 a 120 escombros activos según perfil. Hasta 12 lotes de restos decorativos mantienen la huella de las caídas. No constituyen obstáculos. Las secciones jubiladas por límite también dejan restos.

La destrucción permanece discretizada. occlusion.js evita emitir caras solo si un vecino vivo cubre el panel en la misma celda o si el detalle está incrustado. Al dañarse la celda se reconstruyen los bordes expuestos. Los restos visuales de rubble.js se apoyan en el piso superviviente más alto bajo cada muestra. Al perder ese piso solo se vuelven a colocar los restos afectados.

Al superar el límite de grupos Rapier, las islas de menos piezas mantienen su malla y descienden visualmente hasta el nivel de apoyo estimado. No reciben nuevos impactos ni provocan reacciones físicas en esta transición. Se conserva el giro de salida y la velocidad vertical descendente. El cálculo del espacio libre usa la posición inicial de los paneles y puede aproximar mal una caída inclinada. El límite adicional es de 4 grupos visuales en Bajo y 8 en el resto. Una saturación aún mayor convierte el grupo visual más pequeño en restos directamente. Reiniciar libera las dos listas. groups, visualGroups y visualSettled separan los contadores. Los ensayos de apoyo usan daños inyectados, separados de las pruebas de disparo y cruce de brechas.

## Dos contactos en el Puerto

Una sección física de 24 paneles o más puede conservar en el primer contacto el mayor conjunto conectado de la última planta. Debe incluir al menos ocho paneles y dejar al menos seis en el grupo que se deshace. Son umbrales de juego. Los paneles sueltos restantes pasan a escombros. El sector retenido usa el mismo cuerpo Rapier, pivote, posición y giro con una malla nueva. Se quitan los colisionadores que ya no corresponden y se dejan 140 ms simulados para despejar el contacto. Solo se admite una separación adicional por grupo. Un techo aislado y los grupos exclusivamente visuales conservan el comportamiento anterior.

Los fragmentos de material comparten geometría y se dibujan por instancias en hasta cuatro lotes. Las colisiones se aproximan con cajas individuales. Los fragmentos pequeños no proyectan sombras. Los restos asentados siguen siendo una representación visual. Ninguna regla del juego calcula estabilidad real.

## Corte de islas en vuelo

Solo las islas con cuerpo físico admiten cortes. La geometría de saturación visual sigue su descenso sin un nuevo colisionador. Tras identificar pieza y punto local, cutIsland separa paneles por alcance de juego y recorre únicamente los enlaces del grupo restante. Se retira el cuerpo previo y cada componente hereda pivote, rotación y velocidades. Los fragmentos que salen consumen el presupuesto habitual. airHits y airPanels separan estos eventos de los daños iniciales. El recorte no concede de nuevo los puntos ya otorgados. En el Patio, una cubierta de nueve piezas pierde el centro y conserva un contorno de ocho. El tiro vertical de QA evita una orientación degenerada de cámara.

La carrocería dañada del camión conserva cabina y plataforma sobre un cuerpo compuesto. La caja de carga usa otro cuerpo. Ambos pueden dormir y recibir nuevos impulsos. El reemplazo de escombros prioriza los fragmentos pequeños. Al reiniciar se quitan todos los cuerpos temporales y se vuelve al volumen inicial.

## Un único contacto de tablero

En la terminal, cinco impactos de prueba dejaban 75 piezas unidas a una única baldosa de enlace. El recuento anterior incluía siete fragmentos de pared que ya no tocaban el tablero. Ahora, si cinco o más baldosas de la misma banda conservan un solo enlace de tablero distinto, el reloj de juego separa únicamente los contactos de esa baldosa. La regla de banda casi vacía conserva prioridad. Ambas usan el mismo aviso de 0,65 segundos y la misma cola de grupos. Una inspección repetida no prolonga el aviso.

## Último enlace y corte

En una banda que ya perdió paneles, integrityClock revisa si todas las conexiones restantes de esa banda con la cubierta llegan a una sola baldosa y quedan al menos cinco baldosas del mismo tipo. La ventana de inestabilidad separa los paneles de contacto sin borrar las paredes aisladas. Una banda con pocas piezas sigue usando la regla anterior. Es una convención de juego. En la terminal una regresión comprueba que se libera un grupo de 67 y que el reinicio restaura 794 colisionadores.

Corte aéreo lee airHits de sections.hit. Solo el rayo de un proyectil contra un colisionador de un grupo activo puede marcar el corte. Un impacto cercano, la rotura por contacto y las piezas decorativas no otorgan el récord.

## Alpha 5

El polvo de llegada se ubica en el contacto del solver. Los restos consultan las losas que sobreviven bajo cada pieza y vuelven a descender si se destruye su apoyo.

## Alpha 6

La prueba de chasis 39ddabc separa la destrucción inicial del coche de la colisión secundaria. Tras el primer impacto, QA posiciona el chasis en movimiento hacia la farola. El juego consulta el punto de contacto de Rapier y registra vehicleHits cuando se rompe el objeto ligero. La prueba no determina la frecuencia de esa trayectoria en juego libre.


## Alpha 34 · último enlace

Una sola losa puede seguir conectada a un grupo grande en altura. El umbral lúdico de cinco piezas se comprueba desde el enlace por conectividad, incluyendo piezas superiores. El caso de la terminal del Puerto con cinco impactos sintéticos comprueba una sección de 62 piezas. Se mantiene el aviso de 0,65 s y el control de grupos pequeños.

## Alpha 48 · separación en movimiento

El corte de una sección, la segunda etapa de un derrumbe y la separación del eje de un vehículo guardan el movimiento del cuerpo antes de retirar sus colisionadores. Cada fragmento hereda la velocidad en su propia posición, incluida la rotación. El centro de la nueva pieza puede estar desplazado respecto al pivote de la malla. La puntuación, las conexiones y el número máximo de cuerpos no cambian.

## Segunda interacción con escombros

Al tocar el suelo, una sección deja fragmentos persistentes agrupados. Un impacto posterior de Pulso 25 puede levantar hasta 10 fragmentos cercanos en perfil bajo o 22 en los demás. El arco vertical se calcula en pasos fijos y aprovecha el mismo lote de vértices. El origen de la pieza y el piso que la sostiene se conservan. Si el piso desaparece en pleno salto, el objetivo de caída se vuelve a buscar desde la altura original. Es un efecto visual, sin colisionadores nuevos ni incremento de puntuación por levantar material ya contabilizado. En gravedad reducida, el retorno del efecto usa un mínimo de 10 unidades de juego por segundo al cuadrado. Los derrumbes automáticos no realimentan el efecto.

## Piezas de base y cristales

En los edificios modulares una misma banda puede contener un zócalo y un vidrio por hueco. Cuando solo queda una cuarta parte o menos de las fichas iniciales de base en conjuntos de al menos seis, y queda una cubierta conectada, el reloj de juego también puede declarar inestable la primera banda. Se mantienen los dos avisos y el período de gracia existente. La regla no cambia los puntos ni la detección de islas. La prueba de terminal distingue seis fichas vivas en la banda, de las que solo cuatro empezaron en el suelo. El grupo desprendido conserva 67 piezas.
