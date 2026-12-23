# Procedencia y licencias

- [PlayCanvas 2.23.0](https://github.com/playcanvas/engine/blob/v2.23.0/LICENSE), MIT. Módulo remoto fijado en el mapa de imports.
- [Rapier JS compat 0.19.3](https://github.com/dimforge/rapier.js), Apache 2.0. WASM integrado en el módulo remoto de jsDelivr. Conservar avisos completos antes de redistribuir bibliotecas locales.
- Playwright 1.64.0, Apache 2.0, solo desarrollo. Versiones transitivas e integridad en package-lock.json.
- Laboratorio aislado de motores y licencias en [lab/README.md](lab/README.md). Sin componentes copiados desde los proyectos de referencia. Los motores de laboratorio no forman parte del juego.
- Mallas, carrocerías, ruedas, fachadas, cielo, atlas de superficies, efectos, dispositivo ficticio y muestras PCM generadas para este proyecto. Sin contenido extraído de videojuegos, grabaciones descargadas ni modelos antiguos distribuidos. Las capturas provienen de Chromium con el juego real.

No se ha comprobado una licencia de redistribución de Spawn o Aftershock. No integrarlos sin verificar condiciones. El audit de npm cubre los paquetes instalados y no certifica dependencias remotas.

La carrocería de la camioneta, el detalle del camión, los restos elevados y la muestra PCM de carrocería dañada se generan en el proyecto. No añaden archivos de terceros ni cambian las licencias de los motores. Las capturas en docs/compare proceden de Chromium ejecutando el proyecto.

Las variantes de fachada, los prismas, las texturas de humo y las muestras PCM de madera y goma de esta revisión son procedurales y originales. Las capturas v3-latest se generaron con tools/capture.mjs en 1b190ca. Sin nuevas bibliotecas de ejecución.
