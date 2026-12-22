# Lora25 · Zona Cero V2

[Entrar al juego](https://alejolora25.github.io/juego-gta/) · [Abrir diagnóstico](https://alejolora25.github.io/juego-gta/?diagnostic) · [Ejecutar un derrumbe](https://alejolora25.github.io/juego-gta/?bench=collapse&map=port&profile=low&seed=25)

Zona Cero es el juego principal de Lora25. Explora el Puerto industrial o el Patio de pruebas en primera persona, abre brechas con Pulso 25 y observa cómo se separan las secciones que pierden apoyo. Se juega desde el navegador con WebGL 2, WebAssembly y conexión a jsDelivr. PlayCanvas 2.23.0 y Rapier 0.19.3 se ejecutan en el dispositivo.

![Puerto industrial en Chromium](docs/sandbox/v2-port.jpg)

## Controles

WASD mueve, Shift corre, Espacio salta, C agacha, ratón o arrastre apunta y clic dispara. F activa vuelo, T ralentiza, R reconstruye y P pausa. En móvil usa la palanca izquierda, arrastra con otro dedo para apuntar y toca el botón de disparo. Los ajustes incluyen perfiles automático, bajo, medio y alto.

## Diagnóstico

Pulsa Entrar al distrito. En las pruebas automáticas espera FIN sin mover los controles. Pulsa JSON o usa J en el ordenador. Las muestras se conservan en el dispositivo. Consulta [los ocho ensayos y el protocolo de hardware](BENCHMARKS.md).

## Desarrollo

Desde una copia del repositorio con Node 22 y Python 3 se puede levantar la distribución local con estos comandos.

```sh
npm ci
npm run build
python3 tools/serve-site.py
```

Abrir [la subruta de prueba](http://127.0.0.1:4173/juego-gta/). Detener el servidor antes de ejecutar la suite de navegador.

[Arquitectura](ARCHITECTURE.md) · [Diseño](GAME_DESIGN.md) · [Destrucción](DESTRUCTION.md) · [Verificación](TESTING.md) · [Rendimiento](PERFORMANCE.md) · [Prioridades](ROADMAP.md) · [Historial](CHANGELOG.md) · [Avisos](THIRD_PARTY_NOTICES.md) · [Créditos](credits.html)

## Urban Legacy

La campaña histórica queda archivada en la etiqueta **urban-legacy-stable-38decca** y la rama **archive/urban-legacy**. Su código y recursos se conservan. En V2 aún se puede [abrir la campaña](https://alejolora25.github.io/juego-gta/urban-legacy.html) y [el piloto optimizado](https://alejolora25.github.io/juego-gta/urban-legacy.html?pilot=1&characters=approved&quality=optimized). [Recuperación y rollback](docs/URBAN_LEGACY.md).

## Comparativa de desarrollo

| Vista | V1 | V2 en Chromium, ejecución 343 |
|---|---|---|
| Menú | ![Menú anterior](docs/sandbox/menu.jpg) | ![Menú actualizado](docs/sandbox/v2-menu.jpg) |
| Terminal | ![Puerto anterior](docs/sandbox/port.jpg) | ![Terminal 25](docs/sandbox/v2-port.jpg) |
| Brecha | ![Primer impacto anterior](docs/sandbox/impact.jpg) | ![Brecha actualizada](docs/sandbox/v2-impact.jpg) |

Las capturas ilustran encuadre y estado. No están sincronizadas al mismo instante de las partículas.
