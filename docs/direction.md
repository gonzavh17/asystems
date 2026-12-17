# Dirección seleccionada
Satoshi 900 para la marca, 700 para títulos y 500 para lectura. Márgenes fluidos, blanco glacial y tinta obsidiana, cobalto para acción y óptica. El objeto ocupa el espacio libre junto al titular en Core, cruza por debajo de la composición editorial en Flow y florece sobre el eje central en Bloom. El desplazamiento abre las formas para presentar las capacidades del estudio. Toda la luz se construye con geometría y degradados. Sin pantallas de carga ni decoración técnica. Core es la dirección elegida. En /studio se integra la cinta de Flow para los servicios. Bloom queda archivada como referencia.

## Firma visual de Studio

Una sola cámara de perspectiva sigue la pieza de Core. Los ocho anillos usan las secciones torneadas originales y el material compartido de src/optics.ts. En src/transition.ts la malla central usa coordenadas de latitud y ángulo. Las secciones circulares se aplanan, adquieren torsión y siguen un eje sinusoidal. El shader calcula las normales de la superficie deformada por diferencias finitas y lleva el reflejo del cobalto hacia el acabado de Flow. Las cinco configuraciones cambian amplitud, frecuencia, torsión, ancho y fase.

El recorrido se calcula con la posición de Servicios, en 142 svh de escritorio y 117 svh de teléfono. El contenedor conserva su altura mientras se carga WebGL. El texto y las acciones quedan en HTML. Con movimiento reducido, sin WebGL o con dos hilos lógicos o menos se usan los SVG locales de src/Art.astro. Con renderizado por software se limita la resolución y se desactiva la oscilación de reposo.

## Inspección

Ejecutar npm run build y npm run preview. Desde la raíz ejecutar node review/studio/check.mjs, node review/studio/profile.mjs y node review/studio/video.mjs. Las capturas, las grabaciones y la medición quedan fuera de dist. El perfil registra intervalos de requestAnimationFrame durante 43 avances programados con Chromium y SwiftShader. No mide directamente el tiempo de GPU. El muestreo de video añade costo y puede repetir cuadros. No se validó Safari en hardware físico.

## Studio · Cine e interacción

La ruta /studio-base/ conserva la transición anterior en src/baseline.ts y su controlador en src/base.ts. La versión interactiva está en /studio/. Se comparten navegación, tipografía, contenido y acabados base. src/optics.ts habilita las luces móviles solo para la escena interactiva.

Los valores de masa normalizada, amortiguación, tensión, frecuencia, duración, límites de resolución y variantes se ajustan en src/motion.ts. La integración divide los intervalos largos en pasos de hasta 1/120 s. La suspensión, el giro y la luz responden por separado. El arrastre usa captura de puntero y pan-y para conservar el desplazamiento vertical. La activación por teclado da un impulso a la pieza. No se solicitan sensores.

src/transition.ts conserva la malla continua y el avance por posición de scroll. La superficie suma deformación viscosa y hasta tres frentes de onda amortiguados. El movimiento aproxima un material elástico con ecuaciones paramétricas. No es una simulación hidrodinámica. Web respira, Tiendas recibe un barrido de luz, Software se pliega, Automatización propaga ondas regulares e IA superpone frecuencias. src/interactions.css cubre tipografía, botones, interacción y reducción de movimiento. En renderizadores de software se detiene el movimiento ambiental tras un intervalo corto sin actividad.

### Verificación de movimiento

Con npm run preview en localhost:4321, ejecutar node review/motion/profile.mjs studio-base y node review/motion/profile.mjs studio por separado. Cada prueba espera 1200 ms y toma 43 intervalos de requestAnimationFrame al recorrer la transformación. Los resultados varían con la carga de CPU. Los scripts check.mjs, play.mjs y regression.mjs en la misma carpeta capturan la secuencia, prueban gestos y revisan el respaldo. Las grabaciones quedan fuera de los recursos publicados.

## Cámara espacial de Core y Flow

La versión anterior a la cámara está en /studio-before/. /studio-base/ conserva la exploración más antigua. Para comparar, usar `npm run dev -- --port 4322` y abrir /studio/. El panel Movimiento solo se importa en desarrollo. La flecha doble cambia el lado de anclaje. Los ajustes guardados se recuperan desde la lista en el mismo navegador y origen. Exportar JSON descarga una copia. Balanced es el valor inicial de producción.

src/spatial.ts define los parámetros compartidos y la solución analítica del resorte con masa unitaria. Se limita la amortiguación mínima para evitar rebotes pronunciados. src/transition.ts mantiene el centro óptico con una cámara en órbita, orientación hacia el origen y encuadre descentrado. La influencia del puntero se atenúa entre escenas. Los controles quedan fijos y solo se desplaza el texto interior de los servicios. El contenedor de la cámara deja de estar fijo cuando Servicios llega arriba, incluso si el texto requiere más de un viewport. La máscara inferior de seguridad se calcula con el inicio del catálogo.

El interruptor permite aislar la transformación por scroll de las capas adicionales. La preferencia de movimiento reducido del sistema tiene prioridad y mantiene la composición vectorial. La interfaz nativa usa Shadow DOM y almacenamiento local, sin dependencias adicionales. La compilación de Astro excluye el módulo src/spatial-panel.ts.

## Cámara de traslación · revisión posterior

El ajuste inicial de /studio/ pasa a ser Three.js Journey. En desarrollo, Movimiento permite alternar con Anterior (órbita). La cámara se desplaza con su grupo padre sin reorientarse hacia el origen. El scroll conserva el encuadre local y el control del avance. No hay desplazamiento del DOM en el ajuste inicial. El arrastre y las ondas por contacto se pueden desactivar de forma independiente.

Se usaron el artículo de Codrops de Bruno Simon y los parámetros del brief. La demo externa devolvió 429 para scripts, por lo que no fue posible validar una equivalencia visual directa. review/journey/compare.mjs aplica el mismo recorrido a ref, core y flow. review/journey/test.mjs verifica el amortiguamiento, la selección, el retorno por scroll y el panel. El peso de transición es 0,12. Core usa amplitud 0,5 por eje y Flow multiplica ese recorrido por 1,14.

## Escena completa

El preset inicial mueve la escultura, cinta, luz y tipografía con la misma cámara amortiguada. La selección solo interpola la forma de Flow, sin aplicar impulsos a la cámara ni al texto. La cinta pasa detrás de la etiqueta y el primer servicio con contraste atenuado. Las áreas de clic y navegación conservan su posición. Three.js Journey sigue disponible en Movimiento para comparar con el texto fijo. El parámetro Texto (px) regula el recorrido máximo y el encuadre reserva margen para la pieza.

## Structure · Cómo trabajamos

La cinta de Flow se ordena en El Monolito: cinco capas mecanizadas que representan las cinco etapas del proceso. Tres módulos de cerámica blanca con un filete de cobalto en la cintura alternan con dos placas de vidrio óptico, más anchas y delgadas, que llevan una lámina interna de cobalto líquido. Cada capa gira 0,13 rad respecto de la anterior, un remanente de la torsión de la cinta, y eso da una silueta helicoidal reconocible aun en reposo. Las placas de vidrio cumplen el papel de interfaces de cobalto entre capas.

### Geometría y transformación

src/structure.ts dibuja las cinco capas en una sola malla y una sola llamada de dibujo, dentro del mismo renderer, escena y cámara de src/transition.ts. Cada vértice se evalúa dos veces: como franja de la cinta, con la misma línea central, torsión y ondas de surface() a morph 1, y como losa. La losa es la suma de Minkowski de un prisma de planta redondeada y una esfera pequeña. Su normal exacta es la dirección de la esfera y el fragmento la recalcula desde la distancia a la caja redondeada, así las caras planas quedan planas y los biseles limpios.

El avance q va de Servicios arriba a Cómo trabajamos arriba, unos 100 svh sin anclajes adicionales, con una inercia corta (motion.structure.follow). Las fases: la cinta pierde turbulencia; se abren cuatro cortes finos en la propia cinta (uniform slit, cero durante Core y Flow); con los cortes de unos 3 px la malla de franjas toma el relevo sin superposición; las cinco corrientes se separan, se enderezan y se recogen hacia el centro; giran 90° sobre su eje como persianas; se condensan en losas; la pieza entra en vista de tres cuartos a la izquierda y las capas se alinean con resortes de rigidez magnética. Todo depende de la posición de scroll y se revierte al volver. En teléfono la pieza se forma bajo los textos de Servicios y llega con su propia sección. En escritorio queda fija a la izquierda mientras la columna de texto sube.

### Materiales y luz

Sin texturas ni imágenes. Cerámica con la receta de src/optics.ts, un tono apenas más frío en caras superiores y biseles que toman las cajas de luz. Vidrio con fresnel, borde de refracción azul oscuro y una lámina interna que se encuentra trazando el rayo refractado hasta el plano medio de cada placa. Oclusión de contacto analítica según la distancia entre caras vecinas, rebote de cobalto en las caras inferiores y una sombra de piso gaussiana. La luz y los reflejos siguen al cursor con el mismo desplazamiento amortiguado de la cámara.

### Interacción

Cada etapa corresponde a una capa. Al elegirla, la capa se desliza hacia el texto, las vecinas se separan, el cobalto interno se intensifica y el reflejo se desplaza. Los resortes por capa tienen masa propia y amortiguación cercana a la crítica. La cámara no se mueve al cambiar de etapa. Se elige con hover de mouse, clic, foco, flechas, Inicio y Fin, o tocando o señalando una capa de la escultura. El arrastre lateral gira la pieza y vuelve a reposo al soltar; el gesto vertical conserva el scroll nativo (pan-y). La descripción activa ocupa un único espacio fijo bajo la lista, con aria-live, para que las filas no se muevan bajo el cursor. En teléfono los números funcionan como objetivos táctiles de 52 px.

### Ajustes

Las constantes de forma y tiempo están en motion.structure (src/motion.ts). Los valores ajustables están en src/spatial.ts y en el panel Movimiento de desarrollo, grupo Structure: parallax, separación de capas, rigidez magnética, amortiguación, flotación, cobalto interno, encuadre, duración de la transición e intensidad de interacción. El interruptor global y los presets existentes se aplican también a Structure. El panel sigue fuera de la compilación.

### Respaldo y comparación

Con movimiento reducido, sin WebGL o con dos hilos lógicos o menos se muestra el SVG de src/Art.astro (id monolith), calculado en compilación desde la misma tabla motion.structure: proyección, envolvente convexa por capa, lámina y filete. La etapa activa desplaza su capa. /studio-flow/ congela Core y Flow tal como estaban antes de este sprint (src/flow-baseline) y review/structure/baseline-src-2026-12-16.tgz guarda el código anterior.

### Verificación

Con npm run dev -- --port 4322 y npm run preview (4321): node review/structure/test.mjs (teclado, cambio rápido de etapas, selección sobre la escultura, arrastre, scroll rápido y en reversa, controles fijos, ajuste de altura, movimiento reducido y sin WebGL en cinco tamaños), node review/structure/regress.mjs (Core y Flow contra /studio-flow/ con el movimiento ambiental en pausa), node review/structure/handover.mjs (relevo cinta → franjas), node review/structure/touch.mjs, node review/structure/profile.mjs 4321 (intervalos de requestAnimationFrame), node review/structure/sweep.mjs y video.mjs para revisión visual. Los scripts usan la GPU con --enable-gpu --use-angle=vulkan; GL=soft vuelve a SwiftShader, que el sitio detecta como renderizado por software y dibuja a menor resolución. Las capturas y videos quedan en review/structure, fuera de dist.

## Contacto · El anillo

Las cinco capas de El Monolito se curvan en cinco segmentos de 72° y cierran un único anillo: las etapas del proceso, unidas, forman una sola pieza. Cada segmento conserva su material (cerámica con filete de cobalto o vidrio con lámina interna) y se une a los vecinos con una junta delgada de cobalto. El trazo SVG de la sección (src/Trace.astro) queda como eco tenue detrás del anillo y como respaldo sin WebGL o con movimiento reducido.

### Geometría

El anillo es la misma malla y la misma llamada de dibujo que El Monolito (src/structure.ts). La losa se curva en el vértice con una flexión de curvatura constante alrededor de un eje vertical a z = −1/κ. La longitud de arco sobre x se conserva y cada sección transversal queda rígida, así las caras, los biseles y el filete siguen exactos. La fórmula usa sinc, así κ = 0 da exactamente la losa recta. Las normales salen de la inversa transpuesta del jacobiano, Rot(θ)·diag(1+κz, 1, 1): se aplican en el vértice y, en el fragmento, sobre la normal por píxel de la caja redondeada. La refracción del vidrio se calcula en el espacio sin curvar, con la dirección de vista desenrollada por −θ.

Para que la flexión sea posible, la losa reparte sus filas en una franja lineal a lo largo de x y dos extremos redondeados (CAP = 0,22). Antes, cada cara plana era un único tramo de triángulos y una curva sólo habría movido sus bordes. Structure queda igual: solo el 0,016 % de los píxeles cambia más de un 2 %, todos en bordes suavizados.

Con κ = 1/R y una semilongitud de πR/5, los extremos de cada segmento son planos radiales. Abrir el anillo una distancia radial δ deja caras vecinas paralelas a 2δ·sin 36° de distancia: el cierre magnético es exactamente δ → 0. Los segmentos comparten sección (semiancho 0,17, semialtura 0,19) para que el anillo cierre sin escalones.

### Coreografía

El avance va de Cómo trabajamos arriba al final de la página, con la misma inercia de scroll que Structure. Primero se recoge la vista explotada de la etapa activa. Después el abanico de las capas crece hasta pasos de 72° y cada capa se desliza hacia afuera en su dirección; las capas bajan a un mismo plano solo cuando ya están separadas en planta, así nunca se cruzan. Luego se curvan, toman la sección del anillo y la junta se cierra lentamente al principio y rápido al final, con los resortes de masa propia. La capa superior lidera. Al cerrar, un pulso de luz recorre el anillo por las juntas y el filete; se rearma al volver. Ya cerrado, el anillo gira muy despacio.

En escritorio la pieza no cruza el texto: queda en la columna izquierda y la copia de Contacto ocupa la columna derecha, como en Cómo trabajamos. En vertical la pieza espera arriba mientras el texto del proceso se desvanece al pasar por debajo, y después baja al lugar del anillo, sobre el título.

### Botón de contacto

Con hover del mouse o foco de teclado, las juntas se abren apenas, los segmentos alternan una mínima elevación, el cobalto y el halo de las juntas se intensifican, el anillo se inclina un poco hacia la cámara y se dispara un pulso si el anterior terminó. El botón no se mueve. Sin hover, en pantallas táctiles, el anillo no cambia y nada depende de esa reacción.

### Ajustes

motion.ring en src/motion.ts: radio, sección, junta, apertura antes del cierre, pose, encuadre por formato, giro, tamaño del eco y velocidad, ancho y duración del pulso. El panel de desarrollo aplica al anillo la duración de transición, el encuadre y el interruptor global.

### Verificación

node review/ring/test.mjs: cuadros finales en seis tamaños, copia visible, sin desborde horizontal, reversa rápida hasta el proceso, respaldos con movimiento reducido y sin WebGL. También node review/ring/frame.mjs (cuadros deterministas a lo largo de la transformación) y node review/ring/live.mjs (pulso, hover y foco con el movimiento activo).
