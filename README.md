# Lora25 · Urban Legacy

Juego 3D estático con PlayCanvas 2.23.0, Rapier 0.19.3 y JavaScript. La campaña mantiene las misiones, Alejandro, los tres NPC y Firewall Warden. Zona Cero añade un sandbox de demolición independiente.

Con Node 22 y Python 3, ejecutar desde el repositorio

```sh
npm ci
python3 -m http.server 4173 --bind 127.0.0.1
```

Abrir [Zona Cero](http://127.0.0.1:4173/sandbox.html), [campaña](http://127.0.0.1:4173/) o [piloto optimizado](http://127.0.0.1:4173/?pilot=1&characters=approved&quality=optimized). Se necesitan WebGL 2 y acceso al CDN para los módulos. Ver [créditos](credits.html).

En Zona Cero, WASD mueve, Shift corre, Espacio salta, C agacha, ratón o arrastre apunta y clic dispara. F activa vuelo, T ralentiza, R reconstruye y P pausa. En pantalla táctil usa palanca, arrastre y botones. En Ajustes puedes cambiar sensibilidad, campo de visión, gravedad, volumen, munición, efectos, sombras, calidad y FPS.

[Diseño](GAME_DESIGN.md) · [Arquitectura](ARCHITECTURE.md) · [Pruebas](TESTING.md) · [Rendimiento](PERFORMANCE.md) · [Estado](ROADMAP.md) · [Cambios](CHANGELOG.md)

![Vista de Zona Cero](docs/sandbox/menu.jpg)

[Puerto antes del disparo](docs/sandbox/port.jpg) · [Impacto y apertura](docs/sandbox/impact.jpg)

## Zona Cero V2 en revisión

[Diagnóstico y exportación JSON](BENCHMARKS.md) · [Motor de destrucción](DESTRUCTION.md) · [Decisión técnica](docs/adr/0002-destructible-sections.md) · [Avisos](THIRD_PARTY_NOTICES.md)

Para probar la distribución desde la raíz del repositorio ejecutar npm ci, npm run build y python3 tools/serve-site.py. Abrir [Zona Cero en subruta](http://127.0.0.1:4173/juego-gta/sandbox.html) o [derrumbe automático](http://127.0.0.1:4173/juego-gta/sandbox.html?bench=collapse&profile=low&seed=25). Pulsar Entrar y esperar FIN. Guardar el JSON con J o el botón de pantalla.

| Vista | V1 | V2 en Chromium, ejecución 343 |
|---|---|---|
| Menú | ![Menú anterior](docs/sandbox/menu.jpg) | ![Menú actualizado](docs/sandbox/v2-menu.jpg) |
| Terminal | ![Puerto anterior](docs/sandbox/port.jpg) | ![Terminal 25](docs/sandbox/v2-port.jpg) |
| Brecha | ![Primer impacto anterior](docs/sandbox/impact.jpg) | ![Brecha actualizada](docs/sandbox/v2-impact.jpg) |

Las capturas ilustran encuadre y estado. No están sincronizadas al mismo instante de las partículas. Para probar la campaña publicada se sigue usando main.
