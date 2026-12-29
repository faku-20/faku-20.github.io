# Portfolio de Facundo Pérez

Sitio estático hecho con Astro 5, TypeScript y CSS propio. Publicado en https://faku-20.github.io.

## Uso local

Requiere Node.js 22.12 o superior y Python 3 (para la validación de enlaces).

```sh
npm ci
npm run dev      # servidor de desarrollo
npm test         # tipos, build y validación de enlaces, ids y metadatos
npm run preview  # ver el resultado del build
```

## Estructura

- `src/pages/`: una página por archivo; se publican como `nombre.html`.
- `src/data/`: datos personales, navegación y lista de proyectos. El inicio muestra los tres primeros.
- `src/components/` y `src/layouts/`: piezas compartidas, metadatos, cabecera y pie.
- `src/styles/case-studies.css`: base y páginas de casos. `src/styles/global.css`: diseño general.
- `src/scripts/site.ts`: menú, filtro de proyectos, galería y formulario (Formspree).
- `public/`: imágenes, videos, CV, `robots.txt` y `sitemap.xml`.

Al agregar una página, sumarla también a `public/sitemap.xml` y a `src/data/profile.ts`.

## Publicación

Cada push a `main` ejecuta `npm test` en GitHub Actions y, si pasa, publica el sitio.
