# Diagnóstico de Zona Cero V2

[Abrir diagnóstico libre](https://alejolora25.github.io/juego-gta/?diagnostic) o elegir un ensayo automático. Los enlaces usan la misma semilla, el Puerto industrial y el perfil bajo para facilitar comparaciones.

1. [Reposo](https://alejolora25.github.io/juego-gta/?bench=idle&profile=low&seed=25)
2. [Exploración](https://alejolora25.github.io/juego-gta/?bench=walk&profile=low&seed=25)
3. [Disparo individual](https://alejolora25.github.io/juego-gta/?bench=shot&profile=low&seed=25)
4. [Disparos consecutivos](https://alejolora25.github.io/juego-gta/?bench=burst&profile=low&seed=25)
5. [Destrucción parcial](https://alejolora25.github.io/juego-gta/?bench=partial&profile=low&seed=25)
6. [Derrumbe](https://alejolora25.github.io/juego-gta/?bench=collapse&profile=low&seed=25)
7. [Saturación de escombros](https://alejolora25.github.io/juego-gta/?bench=debris&profile=low&seed=25)
8. [Reinicios consecutivos](https://alejolora25.github.io/juego-gta/?bench=resets&profile=low&seed=25)

En Xiaomi 17 Ultra o Samsung abrir el enlace en Chrome actualizado y poner el teléfono en horizontal. En Samsung repetir en Samsung Internet y anotar el navegador. En PC activar la aceleración gráfica del navegador, comprobar chrome://gpu y conservar la resolución de ventana. Pulsar Entrar al distrito y esperar FIN sin tocar controles. Descargar con JSON en móvil o J en escritorio. En diagnóstico libre se juega manualmente y se puede exportar antes de finalizar.

Guardar cada archivo con modelo, navegador y perfil. Repetir en automático cambiando profile=low por profile=auto. No mezclar resultados de perfiles ni identificar hardware a partir de un valor unknown. Revisar el archivo antes de compartirlo, puede incluir navegador y adaptador.

Con el paquete servido por HTTP, abrir [Puerto y derrumbe](http://127.0.0.1:4173/?bench=collapse&profile=low&seed=25&ticks=600) o [Patio manual](http://127.0.0.1:4173/?diagnostic&map=yard). Pulsar Entrar. Al terminar, descargar JSON con J o con el botón en pantalla táctil. En escritorio, pausar antes de pulsar el botón si el puntero está capturado. No se envían datos del equipo. El archivo puede incluir modelo de adaptador y navegador.

## Parámetros

- bench elige idle (reposo), walk (ruta corta), shot (tiro), burst (serie), partial (brecha), collapse (pérdida de apoyos), debris (objetos dispersos) o resets (restauraciones). Los tres casos de daño directo inyectan impactos. Solo shot y burst disparan el lanzador. No tocar controles ni cambiar ajustes durante un ensayo.
- map admite port o yard. profile admite auto, low, medium y high. seed fija las secuencias de física y partículas por separado. El sonido queda fuera de la comparación determinista. Diferencias de tiempo de cuadro pueden modificar la simulación.
- ticks controla la ventana de pasos de 1/60, de 60 a 3600, por defecto 600. El último cuadro puede completar pasos adicionales. Para probar 30 reinicios usar ticks=1860 y bench=resets. Recargar la URL entre muestras.
- diagnostic habilita registro manual. qa expone inspectRange(), qaHit(x,y,z) y rangeReport() para las pruebas. El registro se limita a unos 12.000 cuadros. Los controles y el registro dejan de ser comparables si se mezcla un ensayo con pausa, cambio de mapa o perfil.

## Lectura

La media usa tiempo real de actualizaciones activas. Percentiles por rango más próximo en ms. El panel usa las últimas 60 muestras y el JSON la serie completa. La primera muestra tras reanudar establece el reloj. Las filas incluyen dimensiones del buffer, draw calls (PlayCanvas), triángulos enviados por WebGL 2 incluidas pasadas auxiliares, memoria de heap JS si existe, dinámicos despiertos y dormidos, fragmentos, secciones y partículas. Las llamadas de dibujo y el tiempo CPU del render pertenecen al cuadro anterior. Los contadores de WebGL solo se interceptan en modo de medición y añaden coste. No se mide tiempo GPU ni memoria total. El valor unknown no certifica hardware. menuMs mide desde el inicio de navegación hasta el montaje del diagnóstico.

Registrar SO, dispositivo, navegador, energía, temperatura, tamaño, DPR, commit y aceleración. Calentar 30 segundos, alternar perfiles en cinco repeticiones con idéntica cámara y semilla, conservar también una carga fría y una caliente. Para la prueba sostenida en Samsung jugar 15 minutos en modo manual. Comparar el primer minuto con el último. Verificar tiempo real frente a simulado, p95 y p99, no solo FPS. Referencias de evaluación 33,3 ms y 16,7 ms por cuadro. Sin certificación en hardware físico.
