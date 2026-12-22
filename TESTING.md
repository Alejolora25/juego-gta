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

Para repetir únicamente la prueba del modo nuevo usar `npx playwright test tests/sandbox.spec.js`. Abre sandbox.html?qa para habilitar inspectRange(), que devuelve una copia de las métricas. Se comprueban munición limitada, disparo, impacto, fragmentos, cruce de la fachada, pausa, restauración y segundo mapa. La prueba de campaña abre la entrada por defecto. Las capturas se guardan en test-results. Las reglas de colapso se prueban en tests/destruction.test.js.

En teléfono verificar orientación vertical y horizontal, palanca con arrastre simultáneo, disparo, salto, agacharse, salida de vuelo, recarga, audio al volver de otra pestaña y reinicio. Medir con y sin sombras y registrar modelo, navegador, resolución, FPS y pausas tras varios derrumbes. Repetir la campaña optimizada y confirmar las misiones. Esta revisión manual queda pendiente.
