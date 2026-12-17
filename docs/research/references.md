# Referencias del sprint

## Observaciones

Web Design Studio, Playwright Chromium, 1440 × 900 y 390 × 844. Se tomó una muestra inicial, texto y enlaces del DOM y un gesto vertical emulado. La posición tras el gesto depende de la carga y la inercia. Un valor cero no demuestra bloqueo. Los fotogramas son privados y quedan fuera de la compilación.

- [KOTA](https://kota.co.uk/) separa Work, Services y Contact e incluye Start your project. En ambos tamaños el gesto avanzó unos 585 px. En móvil apareció primero el aviso de cookies.
- [Metalab](https://www.metalab.com/) contrapone tipografía editorial y una pieza vertical en escritorio. El listado textual incluye proyectos por nombre. En la muestra móvil la pieza ocupó la pantalla. No se verificó el recorrido completo de casos.
- [Nothing](https://nothing.tech/) reduce el título muestreado de 48 a 32 px y el margen inicial de 32 a 16 px. Un modal superpuesto impidió evaluar el gesto sobre producto.
- [Lusion](https://lusion.co/) mostró un contador sobre negro. El extractor mx.mjs detectó dos canvas grandes. El barrido se interrumpió esperando fuentes y reportó recorrido cero. El digest parcial y seis cuadros de arranque están en references/motion/lusion. Sin evidencia para atribuir una técnica de cámara.
- [Locomotive](https://locomotive.ca/) pasó de 70 a 36 px y de 40 a 20 px de margen. Work y Let's talk figuran en el DOM. [Obys](https://obys.agency/) mostró nombres de proyectos en DOM y una apertura oscura. [Immersive Garden](https://immersive-g.com/) dio título de 44 px en móvil y agotó el tiempo en escritorio. [Bruno Simon](https://bruno-simon.com/) aportó poco texto en la primera muestra. [Active Theory](https://activetheory.net/) reportó navegador incompatible y [Unseen](https://unseen.co/) agotó el tiempo en ambos tamaños, incluso al reintentar.
- [Basement](https://basement.studio/) y [Darkroom](https://darkroom.engineering/) dan protagonismo a tipografía y contraste. En Darkroom el título pasó de 200 a 104 px. [Linear](https://linear.app/) y [Resend](https://resend.com/) mantienen acciones de entrada en móvil y el gesto avanzó 585 px. Resend pasó de 96 a 64 px. En [Raycast](https://www.raycast.com/) se pudo medir el título de escritorio de 64 px y falló la captura móvil. En [Vision Pro](https://www.apple.com/apple-vision-pro/) apareció Buy junto al producto en móvil y falló la captura de escritorio.

## Hipótesis de diseño

Una acción explícita junto al beneficio debería ayudar a quienes llegan por correo. Conservar el verbo al acortar el menú. Encuadrar el objeto de nuevo para teléfono, dejar libre la lectura y presentar los servicios del estudio en HTML. Evitar esperas, navegación basada solo en gestos y superposiciones al ingresar. La eficacia comercial requiere pruebas con visitantes.

## Continuidad para Studio

Segunda muestra con Playwright de Web Design Studio. Se compararon fotogramas antes y después de un gesto vertical en 1440 × 900 y 390 × 844. En Vision Pro el producto sigue parcialmente visible mientras aparece el texto, con otra proporción en retrato. Metalab expande una región central oscura hasta el borde y reordena su tipografía. En KOTA móvil la curva de color conecta titulares sucesivos. En Immersive Garden se vio la entrada gradual de texto sobre fondo claro. Lusion permaneció en la carga. En Unseen móvil apareció una transición a una pantalla rosa, sin evidencia suficiente para describir la cámara. Las capturas de escritorio de KOTA y Unseen agotaron el tiempo. Muestras locales en references/continuity.

Decisión propia para Studio. Mantener la superficie visible durante todo el relevo de textos. Separar el movimiento de cámara del gesto que cambia el servicio y acortar el tramo vertical en teléfono. Estas muestras no permiten inferir cómo implementaron sus geometrías los otros estudios.
