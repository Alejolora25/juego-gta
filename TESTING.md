# Verificación

Usar Node 22, Python 3 y Chromium con WebGL. Playwright arranca el servidor HTTP local en 4173 y usa un solo proceso para evitar la competencia entre escenas 3D.

```sh
npm ci
npx playwright install --with-deps chromium
npm run lint
npm test
npm run test:browser
npm run build
```

El chequeo estático valida sintaxis de JavaScript e imports relativos. El build copia las entradas y los recursos a dist, omite fuentes Blender y la carpeta original del Vanguard. Se necesita conexión a jsDelivr. El flujo game-tests.yml genera un artefacto de capturas y otro del sitio tras las pruebas. GitHub Pages está ligado a main. Cualquier promoción o publicación requiere autorización explícita y CI correcto.

Para repetir únicamente la prueba del modo nuevo usar `npx playwright test tests/sandbox.spec.js`. Abre /?qa para habilitar inspectRange(), que devuelve una copia de las métricas. Se comprueban munición limitada, disparo, impacto, fragmentos, cruce de la fachada, pausa, restauración y segundo mapa. La prueba de campaña abre urban-legacy.html y la de Zona Cero abre la raíz. Las capturas se guardan en test-results. Las reglas de colapso se prueban en tests/destruction.test.js.

En teléfono verificar orientación vertical y horizontal, palanca con arrastre simultáneo, disparo, salto, agacharse, salida de vuelo, recarga, audio al volver de otra pestaña y reinicio. Medir con y sin sombras y registrar modelo, navegador, resolución, FPS y pausas tras varios derrumbes. Repetir la campaña optimizada y confirmar las misiones. Esta revisión manual queda pendiente.

## V2

El servidor Playwright necesita el puerto 4173 libre. En CI primero se construye dist y después se ejecutan las pruebas desde esa copia. En local npm run test:browser reconstruye antes de servir. El destino generado lleva una marca de propiedad. Si existe un dist anterior desconocido, conservarlo con otro nombre. tools/serve-site.py sirve la distribución en la raíz y bajo /juego-gta/, sin exponer el árbol fuente.

La suite cubre el techo compuesto del Patio, la terminal del Puerto, JSON, reinicio, vuelo, mando táctil concurrente por CDP, vuelta a campaña y carga de módulos desde dist. La prueba original del umbral ahora exige desconexión topológica e independencia entre edificios. No se usa la regla antigua en producción. Consultar [protocolo de diagnóstico](BENCHMARKS.md). La prueba de subruta usa un servidor local, sin simular las políticas de caché de Pages.

Para probar el artefacto zona-cero-v2, extraerlo y ejecutar python3 -m http.server 4173 --bind 127.0.0.1 en la carpeta de index.html. En Android usar reenvío USB del puerto mediante chrome://inspect o servir desde una red privada autorizada. No abrir por file://. Para una eventual publicación autorizada, verificar SHA y avisos, archivar el paquete anterior, validar subruta y restauración, y revertir mediante PR revisado si falla la campaña. No utilizar los artefactos de siete días como respaldo permanente.

## Verificación pública

La raíz de [GitHub Pages](https://alejolora25.github.io/juego-gta/) debe mostrar directamente Zona Cero V2. El trabajo Verify live Zona Cero espera que index.html coincida con el commit desplegado, contrasta módulos y estilos y ejecuta las pruebas de publicación, distribución, interacción y fragmentación en Chromium. CHECK_PAGES=1 desactiva el servidor local para esa selección. Para repetir sobre el sitio publicado desde una copia con las dependencias y Chromium instalados usar

```sh
CHECK_PAGES=1 npx playwright test tests/release.spec.js tests/distribution.spec.js tests/sandbox.spec.js tests/sections.spec.js
```

Consultar [recuperación](docs/URBAN_LEGACY.md). La validación táctil automatizada usa emulación. Los dispositivos físicos se validan por separado.
