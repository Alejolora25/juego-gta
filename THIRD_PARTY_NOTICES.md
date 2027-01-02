# Procedencia y licencias

- [PlayCanvas 2.23.0](https://github.com/playcanvas/engine/blob/v2.23.0/LICENSE), MIT. Módulo remoto fijado en el mapa de imports.
- [Rapier JS compat 0.19.3](https://github.com/dimforge/rapier.js), Apache 2.0. WASM integrado en el módulo remoto de jsDelivr. Conservar avisos completos antes de redistribuir bibliotecas locales.
- Playwright 1.64.0, Apache 2.0, solo desarrollo. Versiones transitivas e integridad en package-lock.json.
- Laboratorio aislado de motores y licencias en [lab/README.md](lab/README.md). Sin componentes copiados desde los proyectos de referencia. Los motores de laboratorio no forman parte del juego.
- Mallas, carrocerías, ruedas, fachadas, cielo, atlas de superficies, efectos, dispositivo ficticio y muestras PCM generadas para este proyecto. Sin contenido extraído de videojuegos, grabaciones descargadas ni modelos antiguos distribuidos. Las capturas provienen de Chromium con el juego real.

No se ha comprobado una licencia de redistribución de Spawn o Aftershock. No integrarlos sin verificar condiciones. El audit de npm cubre los paquetes instalados y no certifica dependencias remotas.

La carrocería de la camioneta, el detalle del camión, los restos elevados y la muestra PCM de carrocería dañada se generan en el proyecto. No añaden archivos de terceros ni cambian las licencias de los motores. Las capturas en docs/compare proceden de Chromium ejecutando el proyecto.

Las variantes de fachada, los prismas, las texturas de humo y las muestras PCM de madera y goma de esta revisión son procedurales y originales. Las capturas v3-latest se generaron con tools/capture.mjs en 1b190ca. Sin nuevas bibliotecas de ejecución.

## Artefacto opcional sin conexión

La copia autónoma incluye las distribuciones originales de npm de PlayCanvas 2.23.0 (playcanvas.min.mjs, MIT, Copyright 2011–2026 PlayCanvas Ltd.) y @dimforge/rapier3d-compat 0.19.3 (rapier.mjs, Dimforge, Apache 2.0). El empaquetador comprueba el SHA-512 de cada archivo de npm antes de extraer módulos sin modificaciones. Se incluyen la licencia MIT del paquete y [la licencia de Rapier de la etiqueta oficial](https://github.com/dimforge/rapier.js/blob/v0.19.3/LICENSE) en LICENSES.txt y en el código fuente del HTML. El archivo de Rapier proviene del blob e579674df63f86fde1903c3295a7125d15d83826. Conservar estas licencias al redistribuir la copia autónoma.

La variante HTTP dist-local sirve estos mismos módulos verificados desde vendor con sus licencias en vendor/LICENSES.txt. Conservar el directorio completo. Las texturas de impacto, los nuevos sonidos de pisada y las piezas del camión se generan en el proyecto. Las imágenes alpha3 de docs/compare son capturas de Chromium.

## Alpha 4

El cielo de atardecer, las texturas emisivas, los reflejos de calzada y las dos señales PCM del reto se generan dentro del proyecto. Las capturas de docs/compare/alpha4 proceden del propio juego. No se incorporaron bibliotecas, grabaciones ni paquetes artísticos externos en estos cambios.

## Alpha 5

Las comparaciones de alpha 5 son capturas del propio proyecto en Chromium mediante Visual evidence 53. Los cambios de geometría y mezcla no incorporan paquetes de terceros.

## Alpha 6

La variación de superficies, el brillo del humo y el sonido PCM de contacto son procedimientos originales del proyecto. Se conservan las dependencias y licencias de los motores de la versión anterior. Los JPEG de docs/compare se obtuvieron de las pruebas de navegador del proyecto.

En alpha 7 las ondas, el color del canal y el audio PCM de maquinaria, agua e impacto son procedimientos originales. Sin nuevos paquetes ni grabaciones externas.

El pliegue de la chapa, los paneles rasgados, los avisos de caída y la muestra mono shear de 24 kHz son creación procedural del proyecto. Las comparaciones de V2 y V3 son capturas propias de las ejecuciones Visual 70 y 71. No se añadieron bibliotecas ni audios de terceros.
