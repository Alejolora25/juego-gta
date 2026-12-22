# ADR 0002. Un solver y grupos conectados

Decisión propuesta para el PR 1, con la [auditoría técnica](https://chatgpt.com/space/page_1e751d9bf13c8191a370a76d62df9be3) como referencia. Mantener PlayCanvas 2.23.0 y WebGL 2 para la presentación, y Rapier 0.19.3 para contactos, movimiento y consultas. La brecha y el recorrido de campaña deben seguir funcionando sin WebGPU.

Revisamos [three-voxel-destruction](https://github.com/sbobyn/three-voxel-destruction), en particular structure.ts y physics.ts, y [three-avbd](https://github.com/sbobyn/three-avbd). Su flujo GPU, Three.js, cuerpos por vóxel y buffers compartidos no son un reemplazo directo para nuestras cajas Y-up y consultas síncronas de Rapier. Reutilizamos el principio de conectividad y agrupación mediante un recorrido propio en JavaScript. El solver existente ya dispone de cuerpos compuestos.

Alternativas aplazadas. Medir primero misma cámara, topología, contactos, entradas y presupuesto en GPU real. Probar WebGPU opcional si domina el render. Evaluar otro solver solo si domina el paso físico. Incluir descarga, compatibilidad, memoria y latencia de lectura de vuelta. Sin evidencia suficiente sobre exportación, licencias, coste o independencia de Spawn v7. Sin código ni archivos de Aftershock. La carga local de las bibliotecas fijadas reduciría dependencia de red pero exige empaquetar y probar ambos runtimes y sus avisos. Se conserva jsDelivr por ahora.

Consecuencias. No hay segunda autoridad física. La conectividad no mide tensiones, la destrucción sigue discretizada y la física de cada conjunto usa una caja por pieza. Registrar resultados en PERFORMANCE.md. Mantener el PR en borrador y no promover sin autorización.
