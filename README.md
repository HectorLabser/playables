# Playables

Catálogo de juegos que se juegan en el navegador. Web estática (HTML + CSS + JS, sin dependencias) pensada para GitHub Pages.

- `index.html`: portada con el listado de juegos.
- `juego.html?id=<id>`: ficha de cada juego (una sola página que lee el juego de `games.json`).
- `games.json`: **la única fuente de datos**. Añadir un juego es añadir un bloque aquí.
- `img/<id>/`: capturas de cada juego.
- `scripts/validate.mjs`: comprueba que `games.json` está bien (también se ejecuta solo en GitHub al subir cambios).

## Añadir un juego

1. Sube las capturas a `img/<id>/` (por ejemplo `img/mi-juego/1.jpg`, `2.jpg`, `3.jpg`). Formato 16:9 o 4:3, JPG o WebP, a ser posible menos de 300 KB cada una.
2. Añade un bloque al final de la lista `games` en `games.json` (copia uno de los ejemplos y cámbialo).
3. Comprueba: `node scripts/validate.mjs`.
4. Sube los cambios a `main`. GitHub Pages republica solo en uno o dos minutos.

### Campos de cada juego

| Campo | Obligatorio | Qué es |
| --- | --- | --- |
| `id` | sí | Único. Minúsculas, números y guiones (`mi-juego`). Es la carpeta de imágenes y el enlace de la ficha. |
| `title` | sí | Nombre del juego. |
| `summary` | sí | Dos o tres frases para el listado. |
| `description` | sí | Texto largo de la ficha. Una línea en blanco separa párrafos. |
| `playUrl` | sí | Enlace al juego (por ejemplo su GitHub Pages). Empieza por `https://`. |
| `engine` | no | `Godot 4`, `Phaser`... |
| `platforms` | no | Lista: `["Navegador", "Móvil"]`. |
| `players` | no | `"1"`, `"1-2"`... |
| `version` | no | Versión actual. |
| `authors` | no | Lista de nombres. |
| `repoUrl` | no | Enlace al código; vacío si no se muestra. |
| `screenshots` | no | Lista de rutas: `["img/mi-juego/1.jpg", ...]`. El listado usa las dos primeras. |
| `cover` | no | Imagen de reserva si no hay capturas. |
| `controls` | no | Lista de `{ "key": "WASD", "action": "Moverse" }`. |
| `addedAt` | no | `AAAA-MM-DD`. Los más recientes salen primero. |
| `tags` | no | Reservado para filtros futuros. |

Los ejemplos de `games.json` (`ejemplo-1`, `ejemplo-2`) son de relleno: bórralos cuando metas el primer juego real.

## Probar en local

El navegador no deja leer `games.json` abriendo el HTML con doble clic. Sirve la carpeta con cualquier servidor, por ejemplo:

```
python -m http.server 8000
```

y abre <http://localhost:8000>.

## Publicar en GitHub Pages

En el repositorio: Settings → Pages → *Deploy from a branch* → rama `main`, carpeta `/ (root)`. El archivo `.nojekyll` evita que GitHub procese la web con Jekyll.

Si el repositorio se llama `<usuario>.github.io`, la web queda en la raíz de ese dominio; con cualquier otro nombre queda en `<usuario>.github.io/<repositorio>/`. Todas las rutas de la web son relativas, así que funciona en los dos casos.

## Para asistentes de IA (Claude, Copilot, Gemini…)

Si te piden publicar un juego a partir de un enlace:

1. Abre el enlace y reúne título, descripción, motor y controles (si no los encuentras, pregunta; no los inventes).
2. Guarda las capturas en `img/<id>/` con nombres `1.jpg`, `2.jpg`...
3. Añade **un** bloque a `games` en `games.json` siguiendo el formato de arriba. No toques los juegos existentes.
4. Ejecuta `node scripts/validate.mjs` y corrige lo que falle.
5. Haz commit en una rama y abre una pull request, o sube a `main` si te lo piden expresamente.
