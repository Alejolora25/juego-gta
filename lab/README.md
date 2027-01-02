# Laboratorio de renderizado y alojamiento

Este directorio es instrumental y queda fuera de la distribución del juego. Las tres escenas se implementaron aquí con cajas y colores originales, un motor de presentación por página y el mismo Rapier. No se redistribuyen las bibliotecas.

## Reproducción

Con Node 22 y Python 3, desde la raíz del repositorio, ejecutar

```sh
npm ci
npx playwright install --with-deps chromium
npx playwright test --config lab/playwright.config.js
```

El servidor solo escucha en la interfaz local, puerto 4174. Se requiere acceso a jsDelivr. Los resultados en lab-results contienen capturas antes y después, tiempos por fotograma y módulos descargados. La prueba final lee también la URL pública del juego. Para probar a mano, usar `python3 -m http.server 4174 --directory lab --bind 127.0.0.1` y abrir [el laboratorio](http://127.0.0.1:4174/). En un dispositivo conectado a una vista HTTPS de la carpeta lab, tocar el enlace de cada motor y recargar cinco veces alternando el orden. Comparar medianas con el mismo dispositivo, temperatura, orientación, resolución, navegador y versión. El resumen se muestra bajo el lienzo. El parámetro hold es exclusivo de Playwright.

## Serie automática en el móvil o PC

Abre **Motores.html** dentro del artefacto *comparison* del flujo Engine comparison. También puedes generar el archivo con `node lab/pack.mjs` o usar `/series.html` en el servidor del laboratorio. Las bibliotecas llegan de jsDelivr, se necesita conexión. El juego distribuido conserva un solo motor gráfico.

Una ronda prueba la carga y los tres renderizadores. Tres o seis rondas rotan cuál va primero. Cada pase utiliza un documento independiente con 54 piezas, seis cuadros previos y 72 intervalos medidos. La primera vuelta puede tener la caché fría. Guarda el JSON con los ensayos individuales, tiempos de módulos, adaptador, DPR, revisión y orden. El cambio de pestaña interrumpe la prueba y conserva los ensayos terminados.

Las medianas en pantalla incluyen la primera vuelta. Para un análisis con caché caliente separa la primera ronda y examina los recursos transferidos antes de comparar. El coste de CPU incluye la física. La ausencia de la marca de software no confirma una GPU física.

## Ensayo de renderizado

[Acción 51067560595](https://github.com/Alejolora25/juego-gta/actions/runs/51067560595) en fba526a, [seis capturas y mediciones](https://github.com/Alejolora25/juego-gta/actions/runs/51067560595/artifacts/17550967526). Cuatro pruebas aprobadas en 14,2 s. Chromium sobre ANGLE Vulkan SwiftShader, renderizado por software. Misma escena WebGL 2 de 640 × 360, campo vertical 45°, cámara en (7, 5.4, 10), relleno uniforme y luz direccional, sin sombras ni AA. Materiales difusos aproximados según las convenciones de cada biblioteca. Suelo y 54 bloques con un cuerpo por bloque. Tras seis cuadros de calentamiento se liberan las piezas con la misma secuencia determinista. Un paso de Rapier 0.19.3 por cuadro durante 72 cuadros. En cada motor 50 piezas se desplazaron más de 0,3 unidades en Z.

| Biblioteca fijada | Preparación ms | CPU ms/cuadro | Física incluida ms | Heap JS aproximado MB | Bytes CDN codificados |
| --- | ---: | ---: | ---: | ---: | ---: |
| PlayCanvas 2.23.0 | 388,7 | 0,98 | 0,31 | 23,1 | 1 229 534 |
| Three.js 0.186.0 | 318,3 | 0,57 | 0,25 | 12,7 | 927 915 |
| Babylon.js 9.0.0 | 474,8 | 0,91 | 0,22 | 37,3 | 1 745 604 |

Los tres dieron unos 60 FPS, p50 de 16,7 ms y p99 de 16,8 ms. p95 de Three.js 16,8 ms y del resto 16,7 ms. La cadencia de requestAnimationFrame domina este ensayo ligero. La preparación incluye descarga, inicialización y calentamiento. Los bytes son la suma de los recursos servidos por jsDelivr, incluido Rapier. Babylon usa su paquete UMD entero. Un empaquetado selectivo cambiaría el resultado. CPU mide el intervalo síncrono entre actualización y envío al renderizador. Excluye trabajo asíncrono de GPU y costes externos a esa ventana. Heap excluye memoria gráfica y no mide toda la memoria WASM. Ninguna cifra mide latencia de entrada a pantalla.

**Decisión provisional**. Three.js merece una segunda prueba por peso y coste de envío. Una ejecución corta sin materiales complejos ni frentes de destrucción simultáneos no determina si mejoraría el Puerto. Mantener PlayCanvas y Rapier en el producto para centrar el trabajo en arte, colisiones e integridad lúdica. Reconsiderar con el mismo distrito, tres niveles de densidad, pruebas sostenidas en Xiaomi 17 Ultra y PC, materiales equivalentes y una ventaja repetida en tiempos de cuadro o memoria sin regresiones de calidad o compatibilidad.

## Procedencia y opciones de migración

Los números anteriores identifican los paquetes usados. Las etiquetas siguientes son las consultadas en los repositorios de los autores durante esta revisión. No se actualizaron dependencias del juego para el ensayo.

| Opción | Fuente y licencia | Decisión técnica |
| --- | --- | --- |
| PlayCanvas | [v2.25.0](https://github.com/playcanvas/engine/releases/tag/v2.25.0), MIT | WebGL 2 y WebGPU, glTF, Draco y Basis. La V2 ya usa sus capas, mallas y cámara. Evaluar mejoras de versión por separado. |
| Three.js | [r188](https://github.com/mrdoob/three.js/releases/tag/r188), MIT | Buen ecosistema de materiales y ejemplos. Requiere adaptar mallas, capas, recursos, cámara y bucle. |
| Babylon.js | [9.40.0](https://github.com/BabylonJS/Babylon.js/releases/tag/9.40.0), Apache 2.0 | Integración de escena y física amplia. Evaluar importaciones selectivas antes de descartar por peso. |
| Godot | [4.8 estable](https://github.com/godotengine/godot/releases/tag/4.8-stable), MIT | [Exportación web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) WASM y WebGL 2 Compatibility. Portar interfaz y lógica de escena sería un cambio mayor sin evidencia móvil favorable. |
| Rapier | [API de JavaScript](https://github.com/dimforge/rapier.js), Apache 2.0 | Compat 0.19.3 mantiene la misma física WASM en las tres implementaciones. El repositorio JS señala que el mantenimiento se trasladó a Rapier. |
| Jolt | [JoltPhysics.js 1.1.2](https://github.com/jrouwe/JoltPhysics.js/releases/tag/1.1.2), MIT | WASM con opciones SIMD e hilos. Antes de migrar comparar consultas, contactos, limpieza de memoria nativa, cuerpos compuestos y coste de integración. |
| Havok Web | [paquete 1.3.14](https://github.com/BabylonJS/havok/tree/main/packages/havok), MIT según LICENSE de ese paquete | WASM con plugin de Babylon. Probarlo cambiaría una segunda variable. |
| Three AVBD | [fuente 0.5.0-rc.1](https://github.com/sbobyn/three-avbd/tree/40e4db872220b89589c9731b3064f279b92eef02), MIT | La mayoría de demostraciones requiere WebGPU físico. Los ensayos CPU de resortes no validan destrucción GPU. |

Revisión de [three-voxel-destruction](https://github.com/sbobyn/three-voxel-destruction/tree/8c4b058866d78f161181fd1404aca76d9051457b). El manifiesto fija Three 0.186.0 con three-avbd ^0.2.1. La rama fuente actual del solver no corresponde a esa serie. En src/structure.ts las celdas Voronoi forman grupos por material y el grafo cuenta caras compartidas. En src/physics.ts se reservan cuerpos auxiliares para grupos y se congelan restos. Es útil separar detalle visual, grupos lógicos y límite de cuerpos activos. La [demo](https://three-voxel-destruction.vercel.app/) anuncia 94 000 vóxeles en la ciudad. No se verificó ese rendimiento localmente. La disposición Z arriba y los buffers GPU no encajan directamente con consultas síncronas de Rapier. Sin copia de código. Una adaptación debe retener la licencia MIT y Copyright (c) 2026 Steven Bobyn de ambos proyectos y revisar los créditos de cada recurso por separado.

Otras referencias evaluadas para futuras pruebas son [glTF Transform](https://github.com/donmccurdy/glTF-Transform) y [meshoptimizer](https://github.com/zeux/meshoptimizer) para geometría, [Three.quarks](https://github.com/Alchemist0823/three.quarks) para partículas con Three, [Howler](https://github.com/goldfire/howler.js) para audio y [City Builder](https://github.com/KenneyNL/Starter-Kit-City-Builder) para diseño modular. El código de estos repositorios declara MIT. Los [ejemplos glTF de Khronos](https://github.com/KhronosGroup/glTF-Sample-Assets) requieren verificación de cada licencia. Ninguno se ha integrado en este laboratorio. No se confirmó una licencia o contrato de exportación para Aftershock o Spawn. No inferir su tecnología a partir de imágenes.

## Prueba de red y alojamiento

La misma ejecución abrió el [Puerto público V2](https://alejolora25.github.io/juego-gta/?bench=shot&map=port&profile=low&seed=25&ticks=90) dos veces en el mismo contexto Chromium. Perfil bajo, 460 × 259 internos, 90 pasos, 15 muestras por visita, un disparo y 16 piezas rotas en ambas.

| Caché navegador | TTFB ms | Descarga HTML ms | Menú interno ms | Menú visible ms | Tiempo total hasta primera muestra ms | FPS | p50 / p95 / p99 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Fría | 138,1 | 0,5 | 651,3 | 806,1 | 2452,6 | 4,95 | 166,9 / 415,8 / 415,8 |
| Caliente | 0,1 | 0,3 | 569,2 | 682,8 | 1396,2 | 4,73 | 209,1 / 318,8 / 318,8 |

El HTML pasó de 5670 a 2032 bytes por gzip, con 2332 bytes transferidos al inicio y 0 en la repetición. Se observó Cache-Control max-age=600 y Access-Control-Allow-Origin *. La disponibilidad de WebAssembly, Worker y OffscreenCanvas fue positiva. navigator.gpu existía, sin prueba de adaptador válido. crossOriginIsolated fue falso y SharedArrayBuffer no estuvo expuesto. Los tiempos de acceso incluyen automatización. Una caché de navegador fría puede encontrar la CDN caliente. La mejora de carga no demuestra mejora de FPS. Las cifras del Puerto incluyen el juego entero y no deben compararse con la pared sintética.

Para añadir un sitio estático de prueba usar `HOST_REPORT_URL=https://…/ npx playwright test --config lab/playwright.config.js -g hosting`. Comprobar que ambas URL sirven el mismo commit y parámetros antes de comparar, o ejecutar por separado cada distribución y contrastar sus JSON. El sitio opcional solo se lee. Publicar el mismo artefacto bajo dos URL de prueba con HTTPS, verificar primero hashes de los archivos, abrir sin extensiones y alternar al menos cinco rondas. El valor de aislamiento solo se confirma tras desplegar las cabeceras. No se publicaron copias por estos ensayos.

| Plataforma | Límites gratuitos y condicionantes | Uso recomendado |
| --- | --- | --- |
| [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Sitio de hasta 1 GB. Referencias flexibles de 100 GB al mes y 10 compilaciones por hora salvo flujo de Actions propio. Despliegue hasta 10 min. Restricciones para negocios y servicios comerciales. | Mantener mientras baste la ejecución monohilo. GitHub como única fuente, sin alta adicional. |
| [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/) | [Solicitudes estáticas sin coste ni límite si no invocan Functions](https://developers.cloudflare.com/pages/functions/pricing/), [gzip y Brotli según negociación](https://developers.cloudflare.com/pages/configuration/serving-pages/). 500 compilaciones al mes, una concurrente, 20 min por compilación, 20 000 archivos y hasta 25 MiB por archivo. | Primera candidata para [previews por rama](https://developers.cloudflare.com/pages/configuration/preview-deployments/) y [cabeceras estáticas](https://developers.cloudflare.com/pages/configuration/headers/). |
| [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) | Solicitudes estáticas gratuitas sin límite y sin recargo de almacenamiento. [20 000 archivos y 25 MiB por archivo](https://developers.cloudflare.com/workers/platform/limits/), 100 000 invocaciones al día de lógica Worker en Free. | Servir archivos primero. Evitar invocar el script por recurso. Admite [cabeceras](https://developers.cloudflare.com/workers/static-assets/headers/). |
| [Vercel Hobby](https://vercel.com/docs/plans/hobby) | Uso [personal y no comercial](https://vercel.com/legal/terms). Incluye al mes 100 GB de transferencia rápida, 10 GB desde origen y un millón de solicitudes CDN. Hasta 100 despliegues diarios, uno concurrente, con 45 minutos de compilación por despliegue. El límite de 100 MB corresponde a la subida de fuentes por CLI. [Límites oficiales](https://vercel.com/docs/limits). | Permite configurar [cabeceras en vercel.json](https://vercel.com/docs/project-configuration/vercel-json#headers). Al superar las cuotas, el servicio afectado puede quedar suspendido hasta 30 días. Revisar condiciones antes de monetizar. |
| [Netlify Free](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) | Para cuentas nuevas desde septiembre de 2025, 300 créditos mensuales con límite estricto y una compilación concurrente. Cada despliegue de producción exitoso consume 15 créditos, cada GB transferido 20 y cada 10.000 solicitudes dos. Los despliegues de rama y previsualización cuestan cero créditos, pero su tráfico consume cuota. Al agotarla se pausan todos los proyectos del equipo. [Consumo oficial](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/how-credits-work/). | Admite [uso comercial](https://www.netlify.com/guides/netlify-vs-vercel/), hasta [54.000 archivos por directorio](https://docs.netlify.com/deploy/deploy-overview/) y [cabeceras en dist/_headers o netlify.toml](https://docs.netlify.com/manage/routing/headers/). |

Se consultaron los repositorios oficiales de GitHub Docs, Cloudflare y MDN. Se contrastaron las condiciones de Vercel y Netlify con sus páginas oficiales. Verificar la cuota de la cuenta y el límite por archivo del despliegue desde Git antes de conectar el proyecto. No se midieron latencia, disponibilidad, CDN o caché en ninguno de los proveedores alternativos. Ninguna migración se justifica todavía.

### Prueba experimental de aislamiento y recuperación

En un proyecto de preview gratuito de Cloudflare conectado únicamente a la rama V3, configurar Node 22, `npm ci && npm run build:offline` y salida dist-local. Desactivar promoción a producción y revisar cuotas de cuenta antes de activar. Las vistas previas son públicas por defecto, revisar acceso antes de subir recursos. La compilación incluye _headers con estas reglas y caché de motores versionados.

```text
/*
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Embedder-Policy: require-corp
  Cross-Origin-Resource-Policy: same-origin
```

Validar [aislamiento](https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated) y Worker real con WASM compartida, comprobar que jsDelivr responde con CORS para módulos y que cada recurso cruzado usa CORS o CORP compatible. CORP controla incrustación, CORS controla acceso y CSP restringe orígenes y ejecución de scripts, workers y WASM. Probar CSP en modo report-only antes de endurecerla. Versionar recursos antes de aplicar caché immutable. Con archivos sin hash revalidar HTML y módulos. HTTPS y [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) requieren además navegador, adaptador y controladores compatibles. Workers ordinarios, carga progresiva, instancias, cómputo WebGPU y WASM de un hilo no necesitan por sí mismos SharedArrayBuffer. Para recuperar descartar la preview y volver al despliegue V2 de Pages en 21d64ec, sin reescribir ramas.

Mantener CI funcional en SwiftShader. Un proveedor distinto no cambia el hardware del runner. No se verificó un runner gratuito con GPU garantizada. Para medir con GPU física abrir la URL en Xiaomi 17 Ultra y PC, revisar el adaptador y guardar resultados de varias repeticiones. Un runner autohospedado debe estar aislado y ejecutar únicamente revisiones de confianza. Evitar exponer credenciales a cambios de terceros.

## Ensayo de aislamiento en Chromium

Ejecutar `npx playwright test tests/isolation.spec.js` tras instalar dependencias y Chromium. Sobre la misma compilación estática en localhost, Playwright añade las cabeceras del ejemplo únicamente al documento de la prueba. Un Worker modifica una página de memoria WASM compartida y se verifica el cambio desde el hilo principal. Luego se comprueba un disparo con daños y el estado de aislamiento en el informe. El juego sigue usando Rapier en un hilo. No se modifica la política de la web pública ni se mide una CDN con esta simulación.

## Comparar vistas previas existentes desde la misma máquina

Generar una única compilación con npm run build:offline y utilizar el mismo dist-local en cada vista autorizada. Los módulos son locales. Con Node 22, npm ci y Chromium de Playwright instalado ejecutar en Bash

```sh
HEADED=1 npm run test:hosting -- "$PREVIEW_A" "$PREVIEW_B"
```

Cada argumento es la URL base HTTPS de una vista previa sin credenciales. Se acepta HTTP en loopback. Ejecuta Chromium en una ventana visible para comprobar el adaptador físico o usa SOFTWARE=1 para permitir SwiftShader sin ventana. El ensayo también funciona con un solo destino. No realiza despliegues. Cada destino empieza en un contexto nuevo y repite la misma URL. Se exige una misma revisión identificable entre destinos y se comprueba el disparo, Puerto, día, Bajo y 557 × 213. El ensayo de humo usa 90 pasos tras 60 de precalentamiento. No sustituye la matriz del Xiaomi.

En hosting-results/report.json revisar la revisión, respuesta, descargas, menú, caché, percentiles, GPU declarada, aislamiento y cambio de memoria compartida mediante Worker. webgpuApi y offscreenApi solo constatan la presencia de la API. Al concluir la segunda visita y liberar PlayCanvas, probes.offscreen comprueba la lectura de un píxel verde en WebGL 2 dentro de un Worker con OffscreenCanvas. probes.compute solicita un adaptador WebGPU, ejecuta una operación WGSL y lee el valor 25. Un adaptador ausente, una denegación o un tiempo agotado quedan registrados por separado. El resultado no mide velocidad ni activa WebGPU en el juego. El ensayo guarda el informe de loopback en el artefacto informe-alojamiento-local. La prueba de Worker ocurre después de las mediciones. Comparar varias repeticiones alternando el orden, observar cabeceras reales en la subruta y no inferir FPS de la latencia de red.
