# Estado de Zona Cero

Rama feat/demolition-sandbox, base 38decca. Prototipo para revisión, sin promoción ni release.

- Fases 0 y 1. Inventario y medida por Chromium en servidor local del runner, controles de módulos, documentación y artefactos en CI. El ordenador Cloud no estuvo disponible.
- Fases 2 a 5. Puerto y patio con piezas destructibles, controlador en primera persona, lanzador ficticio, físicas, edificios, vehículos y mobiliario. Restauración por reconstrucción del mundo. No hay conducción.
- Fases 6 y 7. Menú, ajustes, HUD, audio y partículas. Revisar legibilidad en vertical, dirección de sonido y transiciones de pausa en teléfono. No se ha hecho una escucha en dispositivo.
- Fase 8 en curso. Repetir el recorrido en GPU física y Samsung, medir FPS y memoria después de diez impactos y tres reinicios. Ver PERFORMANCE.md. Siguiente tarea técnica, perfilar el coste de sombras y geometría durante el derrumbe y comparar con calidad reducida.
- Fase 9. Conservar el candidato en PR hasta revisión. Verificar artefactos y ambas entradas. Pendientes validación de usuario, autorización para main, publicación y release.
- Fase 10. Evaluar primero un reto de demolición con presupuesto de disparos. Posponer conducción, mapas adicionales y multijugador hasta estabilizar la simulación.

Limitaciones. Los edificios se rompen por paneles, la estabilidad depende de cada planta, la carrocería usa un colisionador simplificado y el decorado lejano no se puede romper. Se requiere conexión al CDN. El contenido de la campaña se mantiene por separado.
