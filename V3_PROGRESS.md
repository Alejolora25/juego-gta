# V3 · Registro de desarrollo y recuperación

Rama feat/zona-cero-v3 · [PR #2 en borrador](https://github.com/Alejolora25/juego-gta/pull/2). V2 sigue publicada desde main en 21d64ec. No fusionar, desplegar ni contratar servicios. El historial detallado está en [ROADMAP.md](ROADMAP.md). Antes de reanudar, verificar la cabecera remota y las acciones de esa revisión. Los porcentajes son estimaciones de alcance, no notas de calidad ni tiempos restantes.

## Fases del Prompt Maestro V3

| Fase | Estimación | Avance comprobable y pendiente |
|---|---:|---|
| 0. Contexto | 100 % | Inventario, recuperación y referencia física V2 documentados |
| 1. Retirada de campaña | 100 % | Urban Legacy fuera del producto, recuperable con urban-legacy-stable-38decca |
| 2. Investigación | 80 % | Motores, licencias y referencias estudiados. Faltan comprobaciones comerciales de proveedores |
| 3. Laboratorio | 65 % | Tres renderizadores, 54 cuerpos, capturas y mediciones en software. Falta una GPU física representativa |
| 4. Arquitectura | 100 % | ADR 0003 vigente. PlayCanvas 2.23.0, Rapier 0.19.3, WebGL 2 y distribución estática. Revisar solo ante evidencia nueva |
| 5. Destrucción | 85 % | Integridad, secciones, colisiones y sobrecarga. Revisar transiciones visuales y materiales |
| 6. Edificios y vehículos | 72 % | Cristales, caras interiores y paneles de servicio en el atlas. Revisar las capturas en el teléfono |
| 7. Luz y efectos | 60 % | Cielo, sombras y humo con presupuesto. Faltan comparaciones de cerca y coste en móvil |
| 8. Audio | 60 % | PCM original espacial, límites y buses. Faltan variación y escucha crítica |
| 9. Primera persona y controles | 80 % | Pulso 25, guante, tacto simultáneo, inversión y márgenes. Falta prueba física |
| 10. Optimización | 70 % | Mallas locales, reactivación, descarte de caras y ensayo prolongado. Falta P99 en Xiaomi |
| 11. Jugabilidad | 60 % | Dos mapas y reto de cinco pulsos con récord. Pendiente evaluación del jugador |
| 12. Benchmarks | 85 % | Ocho casos más reparación, perfiles, sesión continua, JSON y CSV. Pendiente matriz térmica real |
| 13. Validación | 65 % | Chromium y tacto emulado. Pendientes otros navegadores, Android y GPU física |
| 14. Distribución | 75 % | HTML portátil y sitio dist en Actions. Sección 32 parcialmente validada. Falta HTTPS de prueba independiente |
| 15. Perfeccionamiento | 35 % | En curso. Contrastar cada iteración con capturas y pruebas de usuario |

## Base recuperada

- 4b41116, 62169fe y 2c6824b incorporaron ensayo de recuperación, oclusión y escombros elevados. 9819b38 añadió partida continua. 7e62da9 y 298cc30 renovaron vehículos y controles. 7faa862, 5c01101 y b69c05b cubrieron saturación, referencias débiles y liberación de recursos. 5ae5c70 conservó chasis dañados. 33a1af1 corrigió el cierre del reto. 9fcc9ae ajustó la caja abierta. 03b298e cerró el inventario.
- [CI 382](https://github.com/Alejolora25/juego-gta/actions/runs/51203737010) de 03b298e pasó 20 Node, 18 Chromium y auditoría con 0 vulnerabilidades notificadas. [Evidencia 14](https://github.com/Alejolora25/juego-gta/actions/runs/51203725097) verde. Puerto con 794 colisionadores y 110 lotes. Patio con 89 y 106. [Sesión corta](https://github.com/Alejolora25/juego-gta/actions/runs/51203725101) de 121,3 s con 60 ciclos, 20 derrumbes y 73 objetos VertexArray vivos en seis controles. El recuento bruto sobreestimaba la retención. Se desconoce la VRAM.
- [Ocho benchmarks del Xiaomi](PERFORMANCE.md) de V2 transcritos, sin archivos JSON originales. Puerto, Bajo, 557 × 213, semilla 25, Adreno 840, Chrome 159. Media comunicada de 59,85 FPS y P99 de reinicio de 73,2 ms. Ninguna certificación V3. Comparar mediante [BENCHMARKS.md](BENCHMARKS.md).
- [Laboratorio](lab/README.md) y [ADR](docs/adr/0003-v3.md). Las mediciones de software no justifican sustituir motores ni atribuir una ganancia de FPS a cambiar de alojamiento.

## Fase actual y siguiente tarea

Fases 6 y 7. En la captura de brecha los cristales se leen muy oscuros y la cara inferior de los pisos se confunde con el fondo. Comparar el mismo encuadre del Puerto antes y después, sin añadir llamadas por ventana. Continuar con controles de audio y validación de la sección 32. Registrar aquí cambios, resultados, siguiente acción y riesgos después de cada avance.

### Superficies de la terminal · registro inicial 55920a4

detail.js y geometry.js reservan cuatro acabados dentro del atlas existente de 1024 px. Las ventanas conservan variantes frías y cálidas y los pisos distinguen borde y techo. Se mantiene la malla agrupada de cada celda. tools/capture.mjs añade dos cámaras a altura de jugador después de disiparse el humo. Comprobar las vistas breach e inside de Visual evidence y contrastar el recuento en PORT_COLLAPSE con CI 382.

### Revisión visual · 268978b

[Capturas 15](https://github.com/Alejolora25/juego-gta/actions/runs/51264871766). En la terminal se distinguían los techos, pero el número 25 se repetía en todas las paredes. Se retiró del acabado genérico, se centró una señal por planta, se añadieron armarios laterales y se alternó el detalle de servicio. Se mantienen elementos decorativos en el lote de su propio panel. Revisar que no queden objetos suspendidos tras los impactos.

### Fragmentos de impacto · interiores f5a2321

shards.js y world.js reemplazan los conos y bloques pequeños por prismas irregulares con instancias de vidrio, piedra, madera o metal. Los cuerpos Rapier siguen siendo independientes. Se omiten las sombras de los fragmentos pequeños. diagnostics.js exporta peakChipBatches y peakChips. Comprobar mallas, reinicio y coste del envío con CI antes de concluir sobre el rendimiento.
