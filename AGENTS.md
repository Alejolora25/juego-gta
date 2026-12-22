# Lora25 · Zona Cero

- El juego principal es Zona Cero. La raíz y los enlaces de diagnóstico deben abrir el sandbox directamente. Conservar alojamiento estático, rutas relativas, navegador móvil y WebGL 2.
- Priorizar destrucción dinámica, físicas, calidad gráfica, explosiones, escenarios urbanos, vehículos, rendimiento y jugabilidad. No iniciar una ampliación de alcance o migración de motor sin autorización.
- Urban Legacy es una referencia histórica recuperable, no un modo obligatorio en futuras versiones. Proteger la etiqueta urban-legacy-stable-38decca y la rama archive/urban-legacy. No eliminar innecesariamente recursos ni romper los enlaces y pruebas que sigan vigentes. Leer docs/URBAN_LEGACY.md.
- Antes de editar leer README, ARCHITECTURE, ROADMAP, TESTING, DESTRUCTION y BENCHMARKS. Revisar el ADR 0002 y THIRD_PARTY_NOTICES. Usar recursos propios o con licencia compatible y atribución.
- Partir de main actualizado y usar ramas cortas, commits convencionales y PR revisables. Preservar cambios ajenos. Requerir autorización expresa para fusionar, publicar, realizar cambios destructivos o contratar servicios. No registrar una fase como estable sin validación.
- Ejecutar npm ci, npm run lint, npm run build, npm test y npm run test:browser. Verificar la distribución en /juego-gta/ y los ocho casos de diagnóstico. Tras una publicación autorizada revisar el despliegue Pages y el trabajo Verify live Zona Cero.
- Informar en español. Separar GPU física, SwiftShader y emulación. Guardar condiciones, perfil, semilla, SHA y limitaciones. Revisar información identificable del dispositivo antes de compartir JSON. Distinguir impactos de prueba de tiros de Pulso 25.
