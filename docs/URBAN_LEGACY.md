# Recuperación de Urban Legacy

La última versión estable anterior al PR #1 es [38decca](https://github.com/Alejolora25/juego-gta/commit/38deccab5dad48030ff937e5f26727416db02d1f). La [etiqueta urban-legacy-stable-38decca](https://github.com/Alejolora25/juego-gta/tree/urban-legacy-stable-38decca) y [archive/urban-legacy](https://github.com/Alejolora25/juego-gta/tree/archive/urban-legacy) apuntan a ese mismo commit. La [verificación de archivo](https://github.com/Alejolora25/juego-gta/actions/runs/51052229041) recuperó ambas referencias y comprobó el árbol 58ecf2d5f1be7d7ce2fe7244da6b87fc9812d7a9 y las entradas de campaña. No mover esas referencias.

## Probar sin tocar la copia de trabajo

En un clon del repositorio ejecutar lo siguiente.

```sh
git fetch origin refs/heads/archive/urban-legacy:refs/remotes/origin/archive/urban-legacy refs/tags/urban-legacy-stable-38decca:refs/tags/urban-legacy-stable-38decca
git rev-parse urban-legacy-stable-38decca^{commit} origin/archive/urban-legacy^{commit}
git worktree add --detach ../urban-legacy urban-legacy-stable-38decca
cd ../urban-legacy
python3 -m http.server 4173 --bind 127.0.0.1
```

Ambas líneas de rev-parse deben ser 38deccab5dad48030ff937e5f26727416db02d1f. Abrir [la raíz histórica](http://127.0.0.1:4173/). Se requiere conexión al CDN. En la distribución actual también está [la entrada secundaria](https://alejolora25.github.io/juego-gta/urban-legacy.html).

## Rollback de publicación

Con autorización y un árbol limpio, obtener la fusión del PR #1. Confirmar que su primer padre corresponde a la referencia histórica. En una rama de restauración revertir solo la fusión y verificar el resultado antes de actualizar main.

```sh
git fetch origin main
git switch -c restore/urban-legacy origin/main
merge=$(git log --first-parent --merges --grep='Merge pull request #1 ' -1 --format=%H)
test -n "$merge" && test "$(git rev-parse "$merge^1")" = "$(git rev-parse urban-legacy-stable-38decca)" && git revert -m 1 "$merge"
git diff --stat urban-legacy-stable-38decca HEAD
```

Si hay cambios posteriores, conflictos o diferencias, revisarlos antes de seguir. El rollback inmediato debe recuperar el mismo árbol. Probar la campaña y abrir un PR revisado. Tras el despliegue verificar carga pública, inicio de capítulo y misiones. Conservar el historial. No forzar ramas, borrar recursos ni mover la etiqueta. Registrar síntoma, causa, SHA, hora, pruebas y restauración en el incidente.
