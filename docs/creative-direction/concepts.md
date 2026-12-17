# asystems · Tres direcciones para revisión

En la raíz, ejecutar `npm ci` y `npm run dev`. Abrir /, /core/, /flow/ o /bloom/. Para revisar la versión estática, ejecutar `npm run build` y `npm run preview`. El logotipo de cada ruta vuelve al comparador.

## Criterios

A partir de [la investigación con Web Design Studio](../research/references.md), se conserva una acción comercial visible, composición editorial y una sola pieza central por portada. La lectura tiene prioridad desde el primer cuadro. El contenido se comparte en src/content.ts y la estructura en src/pages/[id].astro. La hoja src/style.css diferencia encuadres, jerarquía y recorridos. Las decisiones son provisionales.

- **Core.** Titular asimétrico junto a dos conjuntos de anillos torneados, cada uno con secciones de distinta curvatura y acabado. Se separan al bajar y responden al puntero. En teléfono se lee la oferta antes de la escultura. La lista de servicios controla la rotación del motivo de anillos. El proceso se lee de izquierda a derecha en escritorio. Es la opción más directa para quien llega desde un correo.
- **Flow.** Dos líneas de gran escala conducen a una superficie ondulada que se retuerce con el desplazamiento. En teléfono la cinta cruza entre el título y la oferta. Se retoma el trazo en la introducción y el cierre. Los servicios ocupan el ancho de la página. Es la que más trabajo de geometría requiere durante el scroll y la acción queda más abajo en el teléfono.
- **Bloom.** Dieciocho superficies curvas se abren sobre pivotes radiales con retardos progresivos. La portada coloca la escultura antes del texto. La vista centrada y el proceso paso a paso invitan a explorar. La metáfora es más cálida y menos explícita sobre tecnología.

## Arte y funcionamiento

src/scene.ts genera las mallas con Three.js (MIT) y calcula luz, reflejos y color en GLSL. La apariencia del vidrio es una aproximación por sombreado, sin trazado de refracción física. No hay imágenes ni entornos descargados. La densidad de píxeles tiene un límite según tamaño y superficie. Se dibuja a demanda y se pausa fuera de vista. src/Art.astro conserva el primer cuadro vectorial y el respaldo sin WebGL. src/Trace.astro dibuja las curvas de continuidad. La tipografía Satoshi proviene de Fontshare y se sirve localmente.

src/studio.ts controla menú, contacto, servicios y pasos. Configurar PUBLIC_CONTACT_EMAIL antes de compilar para habilitar el enlace al correo. Sin dirección configurada queda la copia local de la consulta. No hay envío automático.

## Verificación

En Chromium local con SwiftShader y la salida de Astro, review/test.mjs mide ancho y posición de la acción y guarda PNG. review/actions.mjs prueba desplazamiento, menú, servicios, teclado, contacto, navegación, movimiento reducido y respaldo sin WebGL. Ejecutar con Node y la vista previa en localhost:4321. Archivos de QA en review/, separados de dist/. Las capturas de página completa posteriores al scroll pueden omitir el canvas fuera de vista. Para ver la portada usar los archivos sin sufijo.

En contextos nuevos a 390 × 844 se transfirieron 242 899 bytes en Core, 249 065 en Flow y 243 125 en Bloom, incluidos los recursos diferidos observados al iniciar WebGL. Se midió con Resource Timing más Navigation Timing. Es una muestra local sin limitación de red. Las mediciones de carga en review/metrics incluyen concurrencia con capturas y no permiten comparar fluidez. No se midieron Lighthouse, INP de campo ni hardware físico. Queda pendiente probar Safari y Firefox.
