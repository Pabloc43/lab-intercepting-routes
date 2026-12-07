# Intercepting Routes: una foto, una URL

[Abrir la demo en Vercel](https://lab-intercepting-routes.vercel.app/galeria)

La misma dirección, `/foto/montanas`, abre un modal si llegas desde la galería y una página completa si entras directo. El modal no necesita una segunda URL ni un estado local que se sincronice con el router.

## Ejecutar localmente

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abre [la galería local](http://localhost:3000/galeria), desplázate hasta una foto y ábrela. Copia la URL en otra pestaña: verás el detalle sin la galería. En la primera pestaña, usa **Atrás** para volver al mismo lugar y **Adelante** para reabrir el modal. También puedes cerrarlo con **Escape**.

## Cómo se conectan las rutas

```text
src/app/
├── galeria/
│   ├── page.tsx
│   ├── layout.tsx
│   └── @modal/
│       ├── (..)foto/[id]/page.tsx
│       ├── default.tsx
│       └── page.tsx
└── foto/[id]/
    ├── page.tsx
    └── not-found.tsx
```

- El layout de la galería muestra sus hijos y el slot `@modal`. Al navegar con `Link`, `(..)foto` intercepta el segmento hermano `foto` sin reemplazar la galería. `@modal` no forma parte de la URL.
- Al pegar la URL o recargar, Next resuelve el detalle por su ruta normal. `default.tsx` es el fallback del slot en cargas completas sin coincidencia; el `page.tsx` del slot devuelve `null` al navegar explícitamente a `/galeria`. Son dos casos distintos.
- En `src/features/gallery/`, `PhotoDetail` es el mismo contenido en ambas vistas. `PhotoModal` agrega el diálogo y la interacción; el router, no el diálogo, decide cuál ruta se muestra.

## Cuándo lo usaría

Una vista rápida vale la pena cuando el listado tiene contexto que quieres conservar (por ejemplo, el scroll de una galería) **y** cada detalle necesita un enlace propio. Para una confirmación de borrado que no tiene sentido compartir, un modal con estado local es más simple.

## Experimento local: qué conviene precargar

Next.js 16.5 permite preparar más contenido para un enlace que el usuario probablemente seguirá. El experimento compara dos enlaces a la misma foto:

| Enlace | Antes de hacer clic |
| --- | --- |
| Catálogo: `prefetch={true}` | Precarga el título, que depende de la URL. La nota espera a la navegación. |
| Siguiente foto: `prefetch="navigation"` | Precarga el título y también la nota cacheada que normalmente queda diferida por `navigation()`. |

El detalle final es idéntico. Reservar la segunda opción para un enlace de alta intención evita pedir ese contenido por adelantado para todo un catálogo. La comparación observa texto en respuestas de React Server Components, no el tiempo de carga ni la descarga de imágenes.

```sh
pnpm build:prefetch
pnpm start:prefetch --port 3418
```

Abre [la comparación local](http://localhost:3418/). En la pestaña **Red**, filtra por `/foto/costa`: antes de hacer clic, compara las respuestas de precarga de ambas opciones. Al cambiar de opción, la página se vuelve a cargar para no reutilizar la caché de navegación de la anterior. Las pruebas de Playwright comprueban esa misma diferencia.

El código está en [`experiments/selective-prefetch/`](experiments/selective-prefetch/). Este build habilita Cache Components y Partial Prefetching solo para el experimento. La demo en Vercel sigue siendo la galería original y conserva el HTTP 404 de las fotos inexistentes. Consulta la [API de `navigation()`](https://nextjs.org/docs/app/api-reference/functions/navigation#prefetching-deferred-content-for-a-likely-navigation).

## Verificación

```sh
pnpm exec playwright install chromium
pnpm check
```

Usa Node.js 24 y la versión de pnpm indicada en `package.json`. `pnpm check` ejecuta lint y la validación de tipos, compila ambas aplicaciones y las prueba con Playwright. GitHub Actions ejecuta la misma secuencia en PRs y en `main`.

## Despliegue automático

La POC utiliza un único ambiente desplegado: **producción**. Vercel está conectado al repositorio y solo despliega cambios de `main`; los pull requests ejecutan el CI sin crear previews. La restricción por rama está versionada en `vercel.json`.

El build de Vercel puede ejecutarse en paralelo con GitHub Actions, pero el dominio público solo se actualiza cuando pasa el check **Verificar el build de producción** del mismo commit. Si falla, se conserva la versión publicada.

Este check se configura en Vercel, en **Settings → Build and Deployment → Deployment Checks**. Si cambia el nombre del job de CI, también debe actualizarse allí para mantener la condición de publicación.

Los datos y las imágenes son locales. Consulta los [créditos y licencias](public/photos/CREDITS.md). La demo está desplegada en Vercel; la [exportación estática no soporta rutas interceptadas](https://nextjs.org/docs/app/guides/static-exports#unsupported-features).

Referencias: [Intercepting Routes](https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes) · [Parallel Routes](https://nextjs.org/docs/app/api-reference/file-conventions/parallel-routes).
