# Estado de Zona Cero

Rama feat/demolition-sandbox, base 38decca. Prototipo para revisión, sin promoción ni release.

- Fases 0 y 1. Inventario y medida por Chromium en servidor local del runner, controles de módulos, documentación y artefactos en CI. El ordenador Cloud no estuvo disponible.
- Fases 2 a 5. Puerto y patio con piezas destructibles, controlador en primera persona, lanzador ficticio, físicas, edificios, vehículos y mobiliario. Restauración por reconstrucción del mundo. No hay conducción.
- Fases 6 y 7. Menú, ajustes, HUD, audio y partículas. Revisar legibilidad en vertical, dirección de sonido y transiciones de pausa en teléfono. No se ha hecho una escucha en dispositivo.
- Fase 8 en curso. Repetir el recorrido en GPU física y Samsung, medir FPS y memoria después de diez impactos y tres reinicios. Ver PERFORMANCE.md. Siguiente tarea técnica, perfilar el coste de sombras y geometría durante el derrumbe y comparar con calidad reducida.
- Fase 9. Conservar el candidato en PR hasta revisión. Verificar artefactos y ambas entradas. Pendientes validación de usuario, autorización para main, publicación y release.
- Fase 10. Evaluar primero un reto de demolición con presupuesto de disparos. Posponer conducción, mapas adicionales y multijugador hasta estabilizar la simulación.

Limitaciones. Los edificios se rompen por paneles, la estabilidad depende de cada planta, la carrocería usa un colisionador simplificado y el decorado lejano no se puede romper. Se requiere conexión al CDN. El contenido de la campaña se mantiene por separado.

## Revisión V2 que sustituye a la lista anterior

- Implementados diagnóstico exportable, conectividad, cuerpos compuestos, fragmentación al contacto, cámara, perfiles, renovación de Puerto y Patio y pruebas sobre dist. Verificar el último SHA en Actions antes de aceptar el candidato.
- Siguiente paso en hardware real. Repetir BENCHMARKS.md en PC y Samsung, controlar presión de memoria después de 30 reinicios y comprobar escucha de materiales, tres dedos, vertical, movimiento de sombra y claridad de los derrumbes.
- Pendientes un caso dirigido de daño encadenado, pruebas de estrés con muchos grupos simultáneos, barrido volumétrico del proyectil y verificación en Firefox, Safari, Edge y Samsung Internet. Revisar la advertencia npm y la distribución de dependencias locales.
- Sin ampliación masiva, armas externas, conducción, WebGPU obligatorio, migración a otro solver ni despliegue. Mantener en borrador hasta autorización.
