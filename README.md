# Lora25 · Zona Cero V3

Versión de desarrollo del sandbox de destrucción en primera persona. La [versión pública](https://alejolora25.github.io/juego-gta/) continúa en V2. El PR de V3 requiere aprobación del propietario antes de publicar.

## Probar la candidata

La forma más sencilla de evaluar la rama es descargar **zona-cero-sin-conexion** desde una [ejecución correcta de Standalone candidate](https://github.com/Alejolora25/juego-gta/actions/workflows/standalone.yml?query=branch%3Afeat%2Fzona-cero-v3). Inicia sesión en GitHub, extrae el ZIP y abre Zona-Cero-V3.html en Chrome. El menú incluye Diagnóstico. Si Android abre un visor que restringe JavaScript, usa el sitio HTTP **zona-cero-web-local** siguiendo [BENCHMARKS.md](BENCHMARKS.md). Ambos incluyen los motores. Para generarlos ejecuta `npm ci` y `npm run build:offline` con Node 22, npm, tar y acceso al registro durante la compilación.

En la ejecución verde de Game regression tests de esta rama, descargar **abrir-en-navegador**, descomprimir y abrir Zona-Cero-V3.html en Chrome con Internet. El archivo incluye el código del juego y carga PlayCanvas y Rapier desde jsDelivr. Los visores de archivos que bloquean JavaScript no son compatibles. El artefacto **zona-cero-v3** contiene el sitio estático para HTTP.

Con Node 22 y Python 3 en una copia de la rama ejecutar

```sh
npm ci
npm run build
python3 tools/serve-site.py
```

Abrir [el juego](http://127.0.0.1:4173/juego-gta/) o [las series automáticas](http://127.0.0.1:4173/juego-gta/bench.html). Consulta [las instrucciones del Xiaomi](BENCHMARKS.md). No hay servicio de cuentas ni subida automática de resultados.

## Vegetación y vehículos del Puerto

[Secuencia de juego 140](https://github.com/Alejolora25/juego-gta/actions/runs/53240270331) en Chromium con renderizado por software. La última vista cambia de cámara para ver el contacto del árbol después de disiparse las partículas.

| Antes | Impacto | Vista lateral tras la caída |
|---|---|---|
| ![Árbol junto al contenedor](docs/compare/port-standing.jpg) | ![Pulso en el árbol](docs/compare/port-impact.jpg) | ![Tronco apoyado en el bordillo](docs/compare/port-fallen.jpg) |

[Visual 143](https://github.com/Alejolora25/juego-gta/actions/runs/53302751071) conserva el ángulo del impacto y registra otro fotograma tras la recarga. Los instantes de simulación pueden diferir entre ejecuciones.

| Destello más corto · alpha 88 | Giro y hojas en suspensión |
|---|---|
| ![Tronco visible en el impacto](docs/compare/port-burst.jpg) | ![Copa y follaje en movimiento](docs/compare/port-drift.jpg) |

| Contacto anterior · Visual 139 | Cuatro apoyos en el mismo lote · Visual 141 |
|---|---|
| ![Coche antes](docs/compare/tyres-before.jpg) | ![Coche tras ajustar el contacto](docs/compare/tyres-after.jpg) |

## Evidencias de juego

Chromium con SwiftShader, perfil bajo y semilla 25. Los enlaces abren las capturas originales del [ensayo 124](https://github.com/Alejolora25/juego-gta/actions/runs/53003265873), [128](https://github.com/Alejolora25/juego-gta/actions/runs/53004499444) y [129](https://github.com/Alejolora25/juego-gta/actions/runs/53148378442).

| Pulso 25 con lupa · antes | Con bisel y reflejos |
| --- | --- |
| ![Alpha 71](docs/compare/alpha71-focus.jpg) | ![Alpha 74](docs/compare/alpha74-focus.jpg) |

| Ventanas del Puerto | Parte posterior |
| --- | --- |
| ![Persianas y cortinas](docs/compare/alpha75-windows.jpg) | ![Terminal desde el muelle](docs/compare/alpha75-rearQuay.jpg) |

| Inicio | En movimiento | Después |
| --- | --- | --- |
| ![Remanente](docs/compare/alpha75-corners.jpg) | ![Caída](docs/compare/alpha75-cornersFall.jpg) | ![Escombros](docs/compare/alpha75-cornersRest.jpg) |
| ![Impacto](docs/compare/alpha71-flash.jpg) | ![Estelas](docs/compare/alpha71-smoke.jpg) | ![Humo residual](docs/compare/alpha71-soot.jpg) |

[Desglose de puntos](docs/compare/alpha74-touchScore.jpg) · [Cambio reversible de escenario](docs/compare/alpha74-changeMap.jpg). La pantalla táctil está emulada. La medición del Xiaomi queda pendiente.

## Partida en pausa

Al elegir otro mapa o reto, **Deshacer cambio** recupera las dos selecciones y mantiene la pausa. El cambio de escenario o nuevo reto se aplica al pulsar el botón naranja. Pasar a Libre en el mismo mapa conserva las ruinas. Volver a un reto después de jugar en Libre abre un intento nuevo. El indicador **Récord de sesión** identifica una marca que no se pudo guardar en el navegador.

## Vehículos y pausa táctil

[Requisitos y aceptación V3](V3_REQUIREMENTS.md) · [Medición de buffers y dibujos](PERFORMANCE.md) · [Capturas 120](https://github.com/Alejolora25/juego-gta/actions/runs/53001150181)

| Antes | Alpha 67 |
|---|---|
| ![Cupé en alpha 64](docs/compare/alpha64-coupe.jpg) | ![Cupé con llantas diferenciadas](docs/compare/alpha67-coupe.jpg) |
| ![Detalle en alpha 66](docs/compare/alpha66-coupeDetail.jpg) | ![Contornos compartidos](docs/compare/alpha67-coupeDetail.jpg) |
| ![Pausa en alpha 66](docs/compare/alpha66-touchScore.jpg) | ![Ayuda completa](docs/compare/alpha67-touchScore.jpg) |
| ![Corte aéreo en alpha 66](docs/compare/alpha66-touchCut.jpg) | ![Pausa a 480 por 270](docs/compare/alpha67-pauseCompact.jpg) |

Chromium con renderizado por software y entrada táctil emulada. En el Patio, 24 piezas y un derrumbe suman 490 puntos. El segundo impacto corta dos paneles ya contabilizados. El reto guarda cuatro pulsos como marca de ese mapa.

## Impacto y corte aéreo

Capturas de Chromium en perfil bajo, Puerto y semilla 25. El disparo de inspección es sintético. Las dos primeras tomas corresponden a cuadros consecutivos de captura, sin garantizar una sincronía exacta entre ejecuciones. El humo se observa tras al menos 900 ms simulados.

| [Visual 101 · alpha 48](https://github.com/Alejolora25/juego-gta/actions/runs/52482070622) | [Visual 103 · alpha 50](https://github.com/Alejolora25/juego-gta/actions/runs/52483022632) |
|---|---|
| ![Destello anterior](docs/compare/alpha48-flash.jpg) | ![Núcleo luminoso y estelas](docs/compare/alpha50-flash.jpg) |
| ![Expansión anterior](docs/compare/alpha48-smoke.jpg) | ![Giro del fuego](docs/compare/alpha50-smoke.jpg) |
| ![Residuo anterior](docs/compare/alpha48-soot.jpg) | ![Humo ascendente](docs/compare/alpha50-soot.jpg) |

En el Patio, [corte de la cubierta](docs/compare/alpha48-roofCut.jpg) y [descenso del borde que permanece conectado](docs/compare/alpha48-roofFall.jpg). El proyectil viaja por la escena tras la preparación sintética. La prueba de CI 489 registró 510 puntos antes y después del corte.

## Segundo impacto en el Patio

El primer derrumbe se prepara con el guion de prueba. Pulso 25 dispara después contra los restos desde una posición controlada. Capturas de [Visual 108](https://github.com/Alejolora25/juego-gta/actions/runs/52582298889) en Chromium.

| En reposo | Nuevo impacto |
|---|---|
| ![Patio tras el derrumbe](docs/compare/alpha55-heapStill.jpg) | ![Segundo impacto](docs/compare/alpha55-heapPulse.jpg) |
| **Fragmento en vuelo** | **Regreso al suelo** |
| ![Fragmento frente al humo](docs/compare/alpha55-heapArc.jpg) | ![Caída entre el polvo](docs/compare/alpha55-heapRest.jpg) |

## Terminal después del impacto

La misma cámara en Chromium una vez que se dispersa el humo. Los cantos se generan solo donde falta la losa vecina. Al reiniciar se recupera la superficie intacta.

| Antes · Visual 103 | Después · Visual 106 |
|---|---|
| ![Borde liso](docs/compare/before53-breach.jpg) | ![Cantos rotos](docs/compare/alpha53-breach.jpg) |

[Vista desde arriba](docs/compare/alpha53-trace.jpg)

## Vehículos del Puerto

| Antes · Visual 94 | Después · [Visual 99](https://github.com/Alejolora25/juego-gta/actions/runs/52481399997) |
|---|---|
| ![Caja anterior](docs/compare/alpha41cars-pickup.jpg) | ![Camioneta con portón y piso acanalado](docs/compare/alpha46-pickup.jpg) |
| ![Camión anterior](docs/compare/alpha41cars-freight.jpg) | ![Nuevos cierres y reflectantes](docs/compare/alpha46-freight.jpg) |

[Carga y ruedas desprendidas durante el impacto en Chromium](docs/compare/alpha46-cargo.jpg)

## Puerto · desde el muelle hasta la terminal

| [Visual 88](https://github.com/Alejolora25/juego-gta/actions/runs/52423564211) | [Visual 94](https://github.com/Alejolora25/juego-gta/actions/runs/52425348622) |
|---|---|
| ![Grúa anterior](docs/compare/ref88-hoist.jpg) | ![Grúa con celosía y carga](docs/compare/alpha41-hoist.jpg) |
| ![Atardecer anterior](docs/compare/ref88-hoistDusk.jpg) | ![Grúa con luz baja](docs/compare/alpha41-hoistDusk.jpg) |
| ![Entrada del coche al canal](docs/compare/alpha41-wetCar.jpg) | ![Vapor y ondas tras el contacto](docs/compare/alpha41-steam.jpg) |

La última fila muestra dos momentos del mismo ensayo de Visual 94. En CI 476 el chasis caliente produjo un siseo al tocar el agua y ninguno sobre la calzada del puente. Falta escucharlo en el Xiaomi.

[Esclusa](docs/compare/alpha41-lock.jpg) · [Controles en Chromium táctil emulado](docs/compare/alpha41-mobile.jpg) · [Techo en caída durante la prueba de la última losa en Visual 88](docs/compare/ref88-lastDrop.jpg)

## Puerto · pruebas de contacto y derrumbe

Cámaras de inspección de Chromium con SwiftShader, perfil bajo y semilla 25. Las miniaturas están guardadas aquí aunque caduquen los artefactos de Actions. No miden rendimiento físico.

| Antes | Después |
|---|---|
| ![Canal en alpha 24](docs/compare/alpha24-waterfront.jpg) | ![Calzada y depósito en alpha 33](docs/compare/alpha33-waterfront.jpg) |
| ![Agua oculta al otro lado del coche en alpha 32](docs/compare/alpha32-wetCar.jpg) | ![Espuma de contacto visible en alpha 33](docs/compare/alpha33-wetCar.jpg) |
| ![Horizonte de alpha 24](docs/compare/alpha24-duskQuay.jpg) | ![Horizonte de alpha 33](docs/compare/alpha33-duskQuay.jpg) |

[Segundo ángulo del coche](docs/compare/alpha33-wetSide.jpg) · [Baranda tras el disparo](docs/compare/alpha33-railBreak.jpg) · [Chasis sin ruedas](docs/compare/alpha33-grounded.jpg) · [Ejecución 84](https://github.com/Alejolora25/juego-gta/actions/runs/52421963413)

En la [ejecución 86](https://github.com/Alejolora25/juego-gta/actions/runs/52422759991) se aplican cinco impactos sintéticos en la terminal. La segunda foto captura la liberación del grupo de 62 piezas, todavía cerca de su altura inicial.

| Última losa | Liberación | Tras el contacto |
|---|---|---|
| ![Aviso](docs/compare/alpha34-lastDeck.jpg) | ![Inicio de caída](docs/compare/alpha34-lastDrop.jpg) | ![Escombros](docs/compare/alpha34-lastRest.jpg) |

## Comparación V2 y V3 en Chromium

[Captura 70](https://github.com/Alejolora25/juego-gta/actions/runs/52202003152) · V2 y V3 alpha 19 · vista de 800 × 420, semilla 25, perfil bajo. La cámara de pruebas aísla los impactos mediante QA. Los tiempos de captura de las partículas y las caídas pueden diferir. El tacto es emulado. Para comparar fluidez usa el [banco](BENCHMARKS.md).

| Escena | V2 | V3 |
|---|---|---|
| Menú | ![Menú en V2](docs/compare/v2-run70-menu.jpg) | ![Menú en V3](docs/compare/alpha19-menu.jpg) |
| Puerto | ![Puerto en V2](docs/compare/v2-run70-dock.jpg) | ![Puerto en V3](docs/compare/alpha19-dock.jpg) |
| Vehículo | ![Vehículo en V2](docs/compare/v2-run70-vehicle.jpg) | ![Vehículo en V3](docs/compare/alpha19-vehicle.jpg) |
| Terminal | ![Terminal en V2](docs/compare/v2-run70-facade.jpg) | ![Terminal en V3](docs/compare/alpha19-facade.jpg) |
| Impacto | ![Impacto en V2](docs/compare/v2-run70-flash.jpg) | ![Impacto en V3](docs/compare/alpha19-flash.jpg) |
| Humo | ![Humo en V2](docs/compare/v2-run70-smoke.jpg) | ![Humo en V3](docs/compare/alpha19-smoke.jpg) |
| Inicio de caída | ![Inicio de caída en V2](docs/compare/v2-run70-drop0.jpg) | ![Inicio de caída en V3](docs/compare/alpha19-drop0.jpg) |
| Durante la caída | ![Durante la caída en V2](docs/compare/v2-run70-drop2.jpg) | ![Durante la caída en V3](docs/compare/alpha19-drop2.jpg) |
| Escombros | ![Escombros en V2](docs/compare/v2-run70-rubble.jpg) | ![Escombros en V3](docs/compare/alpha19-rubble.jpg) |
| Patio táctil | ![Patio táctil en V2](docs/compare/v2-run70-mobile.jpg) | ![Patio táctil en V3](docs/compare/alpha19-mobile.jpg) |

[Polvo en la unión](docs/compare/alpha19-sift.jpg) · [Antes](docs/compare/alpha19-joint.jpg) · [Caída](docs/compare/alpha19-jointFall.jpg) · [Después](docs/compare/alpha19-jointRest.jpg) · [Pulso en vuelo](docs/compare/alpha19-flight.jpg) · [Corte táctil](docs/compare/alpha19-touchCut.jpg)

### Daño en dos etapas

[Captura 71](https://github.com/Alejolora25/juego-gta/actions/runs/52299597104) · alpha 20. QA prepara la posición del chasis antes del segundo impacto. El proyectil recorre el mundo de Rapier.

| Vehículo | Primer impacto | Segundo impacto |
|---|---|---|
| ![Original](docs/compare/alpha20-vehicle.jpg) | ![Un eje](docs/compare/alpha20-wreck.jpg) | ![Sin ruedas](docs/compare/alpha20-stripped.jpg) |

## 3.0.0-alpha.11 · Explosiones en la terminal

[HTML autónomo](https://github.com/Alejolora25/juego-gta/actions/runs/52152476691/artifacts/17993660723) · [Paquete web](https://github.com/Alejolora25/juego-gta/actions/runs/52152476691/artifacts/17992954300) · [Visual 61](https://github.com/Alejolora25/juego-gta/actions/runs/52152476674)

Misma cámara del Puerto, semilla 25 y perfil Bajo. Los fotogramas capturados pueden variar en tiempo simulado.

| α10 | α11 |
|---|---|
| ![Destello antes](docs/compare/alpha10-flash.jpg) | ![Destello después](docs/compare/alpha11-flash.jpg) |
| ![Llama antes](docs/compare/alpha10-smoke.jpg) | ![Llama después](docs/compare/alpha11-smoke.jpg) |
| ![Humo antes](docs/compare/alpha10-soot.jpg) | ![Humo después](docs/compare/alpha11-soot.jpg) |

| Piso intermedio | Contacto con el suelo |
|---|---|
| ![Restos sobre losa](docs/compare/alpha11-upper.jpg) | ![Caída y polvo](docs/compare/alpha11-landing.jpg) |

## 3.0.0-alpha.10 · Puerto y diagnóstico

[HTML autónomo](https://github.com/Alejolora25/juego-gta/actions/runs/52151951549/artifacts/17992234658) · [Paquete web](https://github.com/Alejolora25/juego-gta/actions/runs/52151951549/artifacts/17992887721) · [Visual 60](https://github.com/Alejolora25/juego-gta/actions/runs/52151951583)

El resumen de referencia requiere ocho ensayos distintos y nueve reinicios medidos. Confirma modelo, navegador y condiciones antes de interpretar diferencias. En otros adaptadores, el banco muestra resultados propios sin atribuirlos al Xiaomi.

| Cupé | Acceso a la terminal |
|---|---|
| ![Cupé del Puerto](docs/compare/alpha10-coupe.jpg) | ![Acceso](docs/compare/alpha10-apron.jpg) |

## 3.0.0-alpha.9 · Escombros entre plantas

[HTML autónomo](https://github.com/Alejolora25/juego-gta/actions/runs/52151174398/artifacts/17991594211) · [Paquete web](https://github.com/Alejolora25/juego-gta/actions/runs/52151174398/artifacts/17991384441) · [Regresión 439](https://github.com/Alejolora25/juego-gta/actions/runs/52151181480)

En el Puerto activa Vuelo y Lenta, abre la planta superior y deja caer los restos sobre el piso intermedio. Al abrir otro hueco debajo se puede seguir el descenso. Reiniciar debe dejar la fachada limpia.

## 3.0.0-alpha.8 · Contacto con el suelo

[HTML autónomo](https://github.com/Alejolora25/juego-gta/actions/runs/52150317144/artifacts/17992910239) · [Paquete web](https://github.com/Alejolora25/juego-gta/actions/runs/52150317144/artifacts/17992840641) · [Visual 58](https://github.com/Alejolora25/juego-gta/actions/runs/52150317133)

En Bajo se aprecia el borde difuminado bajo los coches y el apoyo del poste en la acera. En movimiento, sigue la sombra del chasis después del impacto. Las capturas de caída muestran instantes distintos.

| Antes · α7 | Después · α8 |
|---|---|
| ![Chasis antes](docs/compare/alpha7-vehicle.jpg) | ![Chasis después](docs/compare/alpha8-vehicle.jpg) |
| ![Puerto antes](docs/compare/alpha7-dock.jpg) | ![Puerto después](docs/compare/alpha8-dock.jpg) |
| ![Vegetación antes](docs/compare/alpha7-trees.jpg) | ![Vegetación después](docs/compare/alpha8-trees.jpg) |
| ![Derrumbe antes](docs/compare/alpha7-landing.jpg) | ![Derrumbe después](docs/compare/alpha8-landing.jpg) |

## 3.0.0-alpha.7 · Canal y sonido por mapa

[HTML autónomo](https://github.com/Alejolora25/juego-gta/actions/runs/52115362453/artifacts/17978766814) · [Paquete web](https://github.com/Alejolora25/juego-gta/actions/runs/52115362453/artifacts/17978716317) · [Regresión 437](https://github.com/Alejolora25/juego-gta/actions/runs/52115369102)

En el Puerto, gira a la izquierda desde el inicio. Avanza hacia el canal. Compara el impacto sobre agua con el del puente, cambia al Patio y escucha el ambiente. Los artefactos de ec13622 requieren iniciar sesión en GitHub y caducan el 10 de enero de 2027.

| Canal y puente | Impacto |
|---|---|
| ![Canal](docs/compare/alpha7-waterfront.jpg) | ![Agua](docs/compare/alpha7-spray.jpg) |

## 3.0.0-alpha.6 · Prueba en Xiaomi

[Descargar HTML autónomo](https://github.com/Alejolora25/juego-gta/actions/runs/52113419359/artifacts/17977512304) · [Paquete para servidor web](https://github.com/Alejolora25/juego-gta/actions/runs/52113419359/artifacts/17977706714) · [Evidencia visual 56](https://github.com/Alejolora25/juego-gta/actions/runs/52113419361)

Los ZIP de 39ddabc requieren sesión en GitHub y caducan el 10 de enero de 2027. Después, usa una ejecución reciente o compila esa revisión. Para comparar con el teléfono abre **Diagnóstico → Usar referencia Xiaomi V2 → Iniciar serie**. Exporta JSON y CSV. Repite en Medio y Alto con resolución normal por separado. Consulta [las condiciones del ensayo](BENCHMARKS.md).

| Destello | Humo | Derrumbe |
|---|---|---|
| ![Destello en el Puerto](docs/compare/alpha6-flash.jpg) | ![Luz en el humo](docs/compare/alpha6-smoke.jpg) | ![Polvo y piezas en la calle](docs/compare/alpha6-landing.jpg) |

| Cabina dañada | Corte aéreo en cuatro pulsos con tacto emulado |
|---|---|
| ![Vehículo](docs/compare/alpha6-cabin.jpg) | ![Corte aéreo](docs/compare/alpha6-touchCut.jpg) |

En Ajustes prueba **Agacharse con un toque** y **Repetir al mantener Disparar**. Al cancelar el gesto o pausar se suelta el disparador. Un chasis o su carga pueden romper mobiliario ligero una vez por cada cuerpo en movimiento.

[Comparativa de materiales en Chromium](https://github.com/Alejolora25/juego-gta/actions/runs/52111478556). Mismas cámaras de ensayo, capturas de instantes de simulación distintos.

| Estado | Hormigón | Chapa |
|---|---|---|
| Alpha 5 | ![Antes del ajuste](docs/compare/alpha5-landing.jpg) | ![Cabina anterior](docs/compare/alpha5-cabin.jpg) |
| Superficies V3 | ![Áridos](docs/compare/surface-landing.jpg) | ![Nueva chapa](docs/compare/surface-cabin.jpg) |

[Detalle de la caída](docs/compare/surface-chips.jpg)

## 3.0.0-alpha.5 · Prueba en el Xiaomi

[Paquetes con motores y avisos](https://github.com/Alejolora25/juego-gta/actions/runs/52056827077) de b26b62f. Descarga mientras estén retenidos o regenera con los pasos anteriores. Comprueba el ajuste de sensibilidad al enfocar, la restauración de preferencias, el cambio de ambiente al perder el techo y el impacto de las secciones desprendidas. En Diagnóstico elige la referencia Xiaomi V2, inicia la serie y guarda JSON y CSV. Al recargar la pestaña se recuperan los resúmenes terminados si hay almacenamiento de sesión.

### Comparación de Chromium

[Visual 53](https://github.com/Alejolora25/juego-gta/actions/runs/52056574666) en ecab90c. El empaquetado posterior conserva estas escenas. Las capturas de V2 son de la referencia anterior. Los instantes de caída son muestras de la secuencia y pueden diferir entre versiones.

| Vista | V2 | V3 alpha 5 |
|---|---|---|
| Menú | ![V2 menu](docs/compare/v2-menu.jpg) | ![V3 menu](docs/compare/alpha5-menu.jpg) |
| Puerto | ![V2 dock](docs/compare/v2-dock.jpg) | ![V3 dock](docs/compare/alpha5-dock.jpg) |
| Vehículo | ![V2 vehicle](docs/compare/v2-vehicle.jpg) | ![V3 vehicle](docs/compare/alpha5-vehicle.jpg) |
| Terminal | ![V2 facade](docs/compare/v2-facade.jpg) | ![V3 facade](docs/compare/alpha5-facade.jpg) |
| Destello | ![V2 flash](docs/compare/v2-flash.jpg) | ![V3 flash](docs/compare/alpha5-flash.jpg) |
| Humo | ![V2 smoke](docs/compare/v2-smoke.jpg) | ![V3 smoke](docs/compare/alpha5-smoke.jpg) |
| Derrumbe inicial | ![V2 drop0](docs/compare/v2-drop0.jpg) | ![V3 drop0](docs/compare/alpha5-drop0.jpg) |
| Caída | ![V2 drop2](docs/compare/v2-drop2.jpg) | ![V3 drop2](docs/compare/alpha5-drop2.jpg) |
| Restos | ![V2 rubble](docs/compare/v2-rubble.jpg) | ![V3 rubble](docs/compare/alpha5-rubble.jpg) |
| Tacto emulado | ![V2 mobile](docs/compare/v2-mobile.jpg) | ![V3 mobile](docs/compare/alpha5-mobile.jpg) |

| Terraza | Cabina | Aterrizaje |
|---|---|---|
| ![Hotel](docs/compare/alpha5-terrace.jpg) | ![Daño](docs/compare/alpha5-cabin.jpg) | ![Polvo](docs/compare/alpha5-landing.jpg) |

Emulación en pantallas [compacta](docs/compare/alpha5-compact.jpg) y [vertical](docs/compare/alpha5-upright.jpg).

## 3.0.0-alpha.4 · Qué probar

- En **Patio de pruebas** elige **Corte aéreo**. Prueba con gravedad 2. Provoca un derrumbe y espera a que aparezca la barra turquesa. Apunta al bloque en movimiento y dispara de nuevo. El récord por escenario se consulta al pausar.
- En **Puerto industrial** activa **Atardecer en el distrito**. Comprueba las ventanas, los faros y la calle al mover un vehículo. La luz también se elige en el banco.
- En perfil Medio prueba **Escala dinámica** junto con Mostrar FPS. El banco de medición fija la escala. Consulta [BENCHMARKS.md](BENCHMARKS.md) para repetir la referencia del Xiaomi.

### Capturas de Chromium

| Puerto de día | Puerto al atardecer | Faros y farolas |
|---|---|---|
| ![Día](docs/compare/alpha4-dayQuay.jpg) | ![Tarde](docs/compare/alpha4-duskQuay.jpg) | ![Calzada](docs/compare/alpha4-lamps.jpg) |

[Visual 45](https://github.com/Alejolora25/juego-gta/actions/runs/52028409315) usa la misma cámara en las dos primeras vistas.

| Sección inestable | Separación | Tras la caída |
|---|---|---|
| ![Un enlace](docs/compare/alpha4-joint.jpg) | ![Caída](docs/compare/alpha4-jointFall.jpg) | ![Restos](docs/compare/alpha4-jointRest.jpg) |

[Visual 44](https://github.com/Alejolora25/juego-gta/actions/runs/52028084393) prepara los daños de la terminal con impactos sintéticos. El reto también se prueba de dos maneras. Las primeras dos imágenes de abajo usan un desprendimiento inducido y un disparo de prueba. La tercera es una partida distinta en [Visual 46](https://github.com/Alejolora25/juego-gta/actions/runs/52028861426) con cuatro pulsos táctiles desde la cámara del jugador y gravedad 2. Es emulación en Chromium.

| Ventana de disparo | Acierto inducido | Partida táctil |
|---|---|---|
| ![Aviso](docs/compare/alpha4-aimWindow.jpg) | ![Corte](docs/compare/alpha4-cutWin.jpg) | ![Cuatro pulsos](docs/compare/alpha4-touchCut.jpg) |

## 3.0.0-alpha.3 · Evidencias anteriores

En el Patio usa Q o la lupa para reducir el campo de visión y seguir un objetivo. Con **Lenta** puedes ver el proyectil y la separación de piezas. En el Puerto busca el camión amarillo al otro lado de la avenida. Tras el impacto, comprueba si puedes desplazar la caja con otro pulso. Reinicia con R o desde Pausa.

Capturas de Chromium con semilla 25 y perfil bajo. Las tres primeras filas proceden de [Visual 37](https://github.com/Alejolora25/juego-gta/actions/runs/52023284311). La vista cenital usa impactos de preparación y un tiro vertical de prueba. El resto del techo cae alrededor del hueco. La última fila muestra el camión en [Visual 40](https://github.com/Alejolora25/juego-gta/actions/runs/52023984238).

| Antes | Acción | Resultado |
|---|---|---|
| ![Techo del Patio](docs/compare/alpha3-roofBefore.jpg) | ![Corte en vuelo](docs/compare/alpha3-roofCut.jpg) | ![Techo abierto](docs/compare/alpha3-roofFall.jpg) |
| ![Vista normal](docs/compare/alpha3-mobile.jpg) | ![Enfoque táctil](docs/compare/alpha3-focus.jpg) | ![Impacto y puntos](docs/compare/alpha3-feedback.jpg) |
| ![Destello](docs/compare/alpha3-flash.jpg) | ![Pluma](docs/compare/alpha3-smoke.jpg) | ![Huellas en el Puerto](docs/compare/alpha3-trace.jpg) |
| ![Camión en reposo](docs/compare/alpha3-freight.jpg) | ![Caja en rotación](docs/compare/alpha3-cargo.jpg) | La carga y el chasis conservan colisiones propias. |

## Evidencias anteriores

[Registro por fase](V3_PROGRESS.md) · [Secuencia original del ensayo en Chromium](https://github.com/Alejolora25/juego-gta/actions/runs/51268063866)

Puerto, Bajo y semilla 25 en 1b190ca. Las capturas se obtuvieron durante impactos de diagnóstico. En la segunda línea se ven los paneles que aún permanecen unidos al caer. En la última fila, el Patio con la opción de carrera al extender la palanca y el botón de disparo invertido.

| Terminal | Impacto | Dispersión |
|---|---|---|
| ![Puerto](docs/compare/v3-latest-facade.jpg) | ![Destello](docs/compare/v3-latest-flash.jpg) | ![Nube](docs/compare/v3-latest-smoke.jpg) |
| ![Sección](docs/compare/v3-latest-drop1.jpg) | ![Segundo tramo](docs/compare/v3-latest-drop3.jpg) | ![Restos](docs/compare/v3-latest-rubble.jpg) |
| ![Humo](docs/compare/v3-latest-soot.jpg) | ![Brecha abierta](docs/compare/v3-latest-breach.jpg) | ![Interior](docs/compare/v3-latest-inside.jpg) |
| ![Chasis](docs/compare/v3-latest-wreck.jpg) | ![Carrera táctil emulada](docs/compare/v3-latest-sprint.jpg) | [Cómo medir en el teléfono](BENCHMARKS.md) |

## Antes y después

Capturas de Chromium sobre SwiftShader, perfil bajo, semilla 25. La sesión V2 usa 21d64ec. La V3 de esta comparación es 17df18a con el nuevo cielo y las ruedas separables. Las tomas de acción usan impactos de diagnóstico. Las secuencias ilustran la evolución de la escena en cuadros sucesivos, sin asegurar el mismo instante físico.

| Vista | V2 | V3 |
| --- | --- | --- |
| Menú | ![V2 Menú](docs/compare/v2-menu.jpg) | ![V3 Menú](docs/compare/v3-menu.jpg) |
| Puerto y Pulso 25 | ![V2 Puerto y Pulso 25](docs/compare/v2-dock.jpg) | ![V3 Puerto y Pulso 25](docs/compare/v3-dock.jpg) |
| Fachada | ![V2 Fachada](docs/compare/v2-facade.jpg) | ![V3 Fachada](docs/compare/v3-facade.jpg) |
| Vehículo | ![V2 Vehículo](docs/compare/v2-vehicle.jpg) | ![V3 Vehículo](docs/compare/v3-vehicle.jpg) |
| Destello | ![V2 Destello](docs/compare/v2-flash.jpg) | ![V3 Destello](docs/compare/v3-flash.jpg) |
| Humo y fragmentos | ![V2 Humo y fragmentos](docs/compare/v2-smoke.jpg) | ![V3 Humo y fragmentos](docs/compare/v3-smoke.jpg) |
| Sección en caída | ![V2 Sección en caída](docs/compare/v2-drop0.jpg) | ![V3 Sección en caída](docs/compare/v3-drop0.jpg) |
| Fragmentación | ![V2 Fragmentación](docs/compare/v2-drop2.jpg) | ![V3 Fragmentación](docs/compare/v3-drop2.jpg) |
| Restos | ![V2 Restos](docs/compare/v2-rubble.jpg) | ![V3 Restos](docs/compare/v3-rubble.jpg) |
| Patio con tacto emulado | ![V2 Patio con tacto emulado](docs/compare/v2-mobile.jpg) | ![V3 Patio con tacto emulado](docs/compare/v3-mobile.jpg) |

[Diseño y controles](GAME_DESIGN.md) · [Arquitectura](ARCHITECTURE.md) · [Destrucción](DESTRUCTION.md) · [Laboratorio](lab/README.md) · [Rendimiento](PERFORMANCE.md) · [Pruebas](TESTING.md) · [Continuidad](ROADMAP.md) · [Licencias](THIRD_PARTY_NOTICES.md)

## Revisión de vehículos, controles y derrumbes

Capturas reales de la revisión 298cc30 en Chromium con SwiftShader. Las vistas de vehículos y piso alto usan la cámara de diagnóstico. La configuración invertida se probó con entrada táctil emulada.

| Camioneta abierta | Camión de carga |
| --- | --- |
| ![Caja y cabina de la camioneta](docs/compare/pickup.jpg) | ![Camión con puertas y herrajes](docs/compare/freight.jpg) |
| **Restos sobre un piso que resistió** | **Palanca a la derecha** |
| ![Escombros de la planta superior](docs/compare/upper.jpg) | ![Controles invertidos](docs/compare/southpaw.jpg) |

![Chasis después del impacto, con rueda separada y humo en el Puerto](docs/compare/wreck.jpg)

El vehículo dañado corresponde a 2d04b5c. La captura se tomó durante un impacto de diagnóstico. En el reto, consulta tu mejor intento del mapa en la pausa. Si el último pulso sigue viajando, espera a que se resuelva antes de volver a disparar.

Elige **Diagnóstico → Partida continua** para medir una misma partida con ciclos de brecha, derrumbe y reinicio. Consulta [cómo medir en el Xiaomi](BENCHMARKS.md).

## Recuperación

La campaña histórica se retiró de la distribución. La [restauración verificada](https://github.com/Alejolora25/juego-gta/actions/runs/51067294368) conserva la etiqueta del juego anterior. Recuperar en directorios separados sin modificar ramas compartidas.

```sh
git fetch origin --tags
git worktree add --detach ../zona-cero-v2 21d64ec66609b139942d3c2f4409268a47f4ea21
git worktree add --detach ../urban-legacy urban-legacy-stable-38decca
git -C ../urban-legacy rev-parse HEAD
```

La última línea debe devolver 38deccab5dad48030ff937e5f26727416db02d1f. Servir el directorio deseado con HTTP. Para descartar una prueba V3 basta con cerrar su copia y volver a la URL pública. Si se autoriza publicar más adelante, registrar el SHA anterior y revertir el commit de integración en una rama nueva con PR y validación de Pages. No forzar main.
