# Zona Cero · referencia permanente del Prompt Maestro V3

Síntesis de las 32 secciones de la solicitud del propietario y sus instrucciones de reanudación. Es una referencia de alcance y aceptación, no una transcripción literal. Los resultados cambian en [V3_PROGRESS](V3_PROGRESS.md). Leer su última entrada y comprobar el SHA del borrador antes de editar.

## Límites de esta iteración

Juego web independiente por URL, sin instalación, tecnología justificada, distribución estática gratuita y GitHub como fuente principal. Mantener V2 pública en main (21d64ec), PR #2 en borrador y desarrollo en feat/zona-cero-v3. Sin fusión, publicación definitiva, pago, V4, reescritura del historial ni retirada de referencias de recuperación. Experimentos aislados gratuitos solo con permisos y sin afectar producción. Material original o con autorización y avisos verificables. Física y dispositivos ficticios con reglas de juego abstractas.

## Criterios que debe comprobar la revisión

| Nº | Alcance que se debe conservar | Evidencia para decidir |
|---|---|---|
| 1 | Evolucionar el sandbox existente. Aftershock y otras referencias orientan la experiencia. | Juego real y comparativas reproducibles sin copiar recursos ni afirmar paridad. |
| 2 | La experiencia del propietario pesa más que contar pruebas. Resolver las secciones suspendidas. | Repetir encuesta V2 de nueve apartados, comparar con 1,89/5 y observar el daño extenso. |
| 3 | Xiaomi 17 Ultra, Adreno 840, Chrome 159 en V2. Samsung no es requisito. | Ocho casos de [PERFORMANCE](PERFORMANCE.md), Puerto, semilla 25, Bajo, 557 × 213 sin sombras. Separar CPU, GPU y simulación. |
| 4 | Retirar Urban Legacy del producto y medir la reducción. | Distribución limpia, historial recuperable con urban-legacy-stable-38decca. |
| 5 | Evaluar motores web, WebGL 2, WebGPU, WASM, paralelismo, instancias y PBR. | Costes, licencias, compatibilidad móvil y autonomía documentados. |
| 6 | Examinar reutilización de three-voxel-destruction, three-avbd, Spawn, audio y arte abierto. | Licencias, procedencia y ventajas demostradas en [avisos](THIRD_PARTY_NOTICES.md). |
| 7 | Comparar PlayCanvas, Three y Babylon, evaluar Godot y alternativas físicas. | [Laboratorio](lab/README.md) aislado, carga y cámara iguales, capturas, latencia, memoria y estabilidad. Migrar solo con evidencia según [ADR 0003](docs/adr/0003-v3.md). |
| 8 | Integridad por estados, grupos desconectados, fragmentación secundaria, colisiones y cadenas. | [Destrucción](DESTRUCTION.md), caída visible, restos persistentes con presupuesto, sin duplicar puntos. |
| 9 | Edificios modulares, interiores, fachadas, superficies dañadas y materiales diferenciados. | Comparar cerca y lejos, antes y después del impacto y del cambio de iluminación. |
| 10 | Automóviles, camionetas y camiones reconocibles, cristales, ruedas, luces, interacción, daños y piezas separables. | Cámaras iguales, chasis, canal y puente. Medir triángulos, vértices, materiales, envíos y memoria. Conducción sujeta a evaluación. |
| 11 | Destellos, humo, polvo, chispas, trazas, marcas y variantes por material. | Secuencias de impacto y persistencia, límites y coste de transparencia. |
| 12 | Profundidad, luz ambiental, contacto, sombras y procesamiento acordes al perfil. | Sin sombras huérfanas. Evaluar HDR, oclusión, reflejos, bloom y suavizado. |
| 13 | Pulso, recarga, contactos, cristales, chapa, agua, pasos, viento, ambiente y derrumbe. | Espacialidad, mezcla separada, variación, límite y liberación de voces. Escucha física. |
| 14 | Pulso 25 ficticio, manos cuando sean viables, animación, mira, respuesta y sincronía. | Tiro real, seguimiento del proyectil, enfoque y comodidad. |
| 15 | Renovar Patio y Puerto con calles, vegetación, edificios y equipamiento coherentes. | Expansión por sectores solo tras validar calidad, LOD y fluidez. |
| 16 | Libre, retos, puntuación, gravedad, vuelo, cámara lenta, reinicio e interacción. | Jugabilidad, separación de intentos y récords, sin pérdidas al previsualizar ni duplicaciones. |
| 17 | Palanca, cámara, salto, agachado, gesto simultáneo, sensibilidad, teclado, ratón y pausa. | Varios tamaños, zurdos, orientación y recuperación ante APIs opcionales bloqueadas. Tacto físico aparte. |
| 18 | Automático, Bajo, Medio, Alto, Ultra si viable y Personalizado. | Perfil y resolución efectivos, filtros, luz, partículas, distancia, sombras, restos, AA y escala dinámica. |
| 19 | Reducir coste gráfico, reconstrucción, reinicio, memoria y latencia. | Antes/después comparable, P99 de reinicio V2 de 73,2 ms, sesiones repetidas sin acumulación. |
| 20 | Conservar ocho ensayos y añadir perfiles, calentamiento, repeticiones, semilla y sesiones de 15 a 30 min. | [Banco](BENCHMARKS.md), JSON/CSV, acciones ejercidas, recuperación íntegra, GPU ausente sin imputar y sintético separado de jugador. |
| 21 | Objetivos de 60 FPS en Bajo o Medio del Xiaomi y PC compatible, 30 en Alto si viable. | Medición física de V3 con resolución, temperatura, percentiles y versión. |
| 22 | URL sin ejecutable, detectar capacidades y tener ruta WebGL 2. | Chrome, Edge, Firefox, Safari, Android y degradación clara cuando falte soporte. |
| 23 | Auditar npm y Actions sin actualizaciones forzadas. | Integridad, dependencias transitivas, versiones, licencias, pesos y build limpio. |
| 24 | Regresión automatizada y revisión audiovisual. | [Pruebas](TESTING.md), contactos, liberación, reinicios, rendimiento y controles. Resolver fallos. |
| 25 | Evidencias reales V2/V3. | Menú, escenarios, edificios, vehículos, Pulso, impacto, humo, caída, escombros y móvil. Cámaras comparables, secuencias o vídeo. |
| 26 | Commits incrementales, CI, artefactos descargables y prueba web aislada si viable. | Verificar rama y PR tras cada escritura. Nunca actualizar main. |
| 27 | Mantener README, AGENTS, arquitectura, diseño, pruebas, cambios, rendimiento, hoja de ruta, ADR y licencias. | Decisiones, límites y recuperación comprensibles fuera de este chat. |
| 28 | Fases 0 a 15, del diagnóstico a mejora continua. | Tabla por fase en V3_PROGRESS. No ampliar mundo antes de resolver calidad y estabilidad. |
| 29 | Autonomía por iteraciones, pruebas específicas y controles integrales en hitos. | Punto de recuperación incremental, próximos pasos, fallos, SHA y evidencia. |
| 30 | Aceptación conjunta de calidad gráfica, destrucción, sonido, controles, diversión, rendimiento y estabilidad. | Ninguna prueba aislada ni porcentaje de cobertura certifica la V3. |
| 31 | Informe final solo tras auditar alcance. | Decisiones, licencias, evidencias y resultados V2/V3, limitaciones, enlaces, descarga y guía Xiaomi. Distinguir parcial, experimental y verificado. |
| 32 | Evaluar alojamiento gratuito sin confundir latencia de distribución con FPS. | Cumplir las siete comprobaciones siguientes antes de decidir migración. |

## Infraestructura de la sección 32

1. Comparar Pages, Vercel Hobby, Cloudflare Pages y Workers con estáticos, Netlify Free y alternativas. Verificar transferencia, CDN, archivos, cuotas, uso permitido y builds con documentación oficial.
2. Aislamiento efectivo, COOP, COEP, CORP, CSP, caché y CORS. Probar workers, memoria compartida, WebGPU y OffscreenCanvas donde sea posible.
3. Mismo artefacto y hardware, caché fría y caliente. Separar TTFB, descarga, menú y entrada de FPS, percentiles y estabilidad.
4. Valorar Brotli, gzip, KTX2, mallas comprimidas, precarga selectiva, versionado y caché local. Evitar dependencias comerciales.
5. Mantener CI funcional y certificar con GPU real. El proveedor de estáticos no cambia el adaptador de Chromium.
6. Solo preparar una migración sustentada en resultados. No sustituir V2 ni contratar servicios. Registrar intervenciones de cuenta pendientes.
7. Documentar límites y condiciones comprobados, URLs disponibles, resultados, recomendación, despliegue y vuelta atrás. No atribuir pruebas locales a un proveedor.
