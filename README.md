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
