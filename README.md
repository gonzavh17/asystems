# asystems

Sitio de asystems, estudio argentino de desarrollo web y software a medida.
Astro, TypeScript y Three.js. Todo lo visual se genera con código: HTML, CSS, SVG y shaders. No hay imágenes ni modelos externos.

## Desarrollo

Requiere Node 22.23.4 o posterior.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
npm run preview
npm run check    # TypeScript
```

`npm run dev` y `npm run build` descargan primero la tipografía Satoshi (Indian Type Foundry, distribuida por [Fontshare](https://www.fontshare.com/fonts/satoshi)) en `public/fonts/`. Los archivos de la fuente no forman parte del repositorio.

## Estructura

- `src/pages/index.astro`: la página.
- `src/transition.ts`, `src/structure.ts`: la escena WebGL del recorrido (Core, Flow, Cómo trabajamos y Contacto).
- `src/motion.ts`: constantes de forma y movimiento.
- `src/content.ts`: textos comerciales y contacto.
- `src/lab/`: exploraciones y versiones de comparación. Solo se sirven en desarrollo, en `/lab/`.
- `docs/`: dirección creativa y decisiones de cada sección.
- `review/`: scripts de QA con Playwright.

## Contacto

El correo de contacto se configura con la variable de entorno `PUBLIC_CONTACT_EMAIL`. Sin ella, el diálogo de contacto solo ofrece copiar la consulta.
