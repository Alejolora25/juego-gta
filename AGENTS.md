# Lora25 · Zona Cero

Antes de reanudar, consultar [las 32 secciones de V3](V3_REQUIREMENTS.md) y el estado de aceptación en V3_PROGRESS.md.

- Trabajar en español. Leer primero V3_PROGRESS.md, README.md, ROADMAP.md, ARCHITECTURE.md, TESTING.md, BENCHMARKS.md, DESTRUCTION.md, THIRD_PARTY_NOTICES.md, docs/adr/0003-v3.md y el último punto de recuperación antes de editar.
- La rama V3 es feat/zona-cero-v3. Verificar SHA real, cambios locales, PR y CI. Conservar cambios ajenos. No fusionar, publicar, usar servicios de pago o eliminar referencias sin autorización. main sigue siendo V2 21d64ec. Mantener el PR en borrador hasta revisión del propietario.
- Urban Legacy salió del producto. Conservar urban-legacy-stable-38decca. La antigua rama de archivo se retiró tras restaurar la etiqueta. No restablecer la campaña en el menú ni exigir pruebas de sus misiones.
- Mantener distribución estática, rutas relativas y WebGL 2. Un solo motor físico autoritativo. Reglas de juego abstractas y arte original o con licencia comprobada. Preservar semilla y separar acciones del jugador e impactos sintéticos. Mantener el laboratorio fuera de dist.
- Ejecutar npm ci, npm audit, npm run lint, npm run build, npm test y npm run test:browser. Revisar capturas, consola y artefactos. Comparar escenas de la misma semilla antes y después. Verificar la compilación portátil y la distribución bajo /juego-gta/.
- El dispositivo físico de referencia es el Xiaomi 17 Ultra. Distinguir GPU física, SwiftShader y tacto emulado. No mezclar tiempos CPU y GPU. Registrar condiciones, perfil efectivo, URL y SHA. No versionar identificadores personales de dispositivos.
- Actualizar el punto de recuperación con cambios, riesgos, evidencias y siguiente acción. No repetir un laboratorio concluido salvo cambio relevante o control de reproducibilidad.
- Distinguir Serie por perfiles (mundos nuevos), Partida continua (un mundo con reinicios) y tools/soak.mjs (prueba de recursos con recolección forzada). No presentar el saldo de create/delete de WebGL como memoria viva. Verificar también la recuperación de grupos visuales y pisos elevados.
- Actualizar V3_PROGRESS.md después de cada avance importante con estimaciones, pruebas, decisiones, referencias de commits y siguiente acción. Conservar el registro de ROADMAP.md como histórico.

- Para cambios de empaquetado ejecutar además npm run build:offline, node tools/offline-check.mjs y node tools/local-site-check.mjs. No reemplazar el sitio publicado. El servidor local de comprobación reproduce cabeceras de aislamiento y caché en la subruta. No atribuir sus resultados a un proveedor.
- Confirmar que el ensayo del techo usa la trayectoria de Pulso 25, respeta la puntuación y no deja colisionadores extra. Mantener el presupuesto de cada perfil al separar cargas. Revisar capturas de la lupa y probar con el joystick invertido.

- En Corte aéreo distinguir la preparación sintética de la ruta táctil de Visual evidence. No sumar cortes a la puntuación de piezas ya desprendidas. Al cambiar la iluminación confirmar restauración de las luces dinámicas de calzada y mantener fija la escala en el banco. Registrar build y luz al comparar JSON.

## Alpha 5

Retomar desde la última entrada de V3_PROGRESS.md. Para recuperar capturas de Visual evidence concatenar todos los bloques CAP_ de cada toma en orden y verificar el JPEG completo antes de guardarlo.

## Alpha 6

Para la referencia del Xiaomi exige exercised y valid, ajustes y resolución estables. No mezcles compilaciones ni series de SwiftShader y Adreno. El ensayo de vehículo controla la posición y velocidad iniciales del chasis solo con QA. Mantén el contacto real de Rapier para el segundo impacto.

## Continuidad desde alpha 22

Consultar la última entrada de V3_PROGRESS.md y los checks del SHA remoto antes de reanudar. Las capturas de Visual 70 y 71 están en README. Verificar recuperación WebGL mediante pérdida real de contexto en Chromium y separar los ensayos interrumpidos. Conservar la relación entre máscara del chasis, anclaje audiovisual y estado original al reiniciar.
