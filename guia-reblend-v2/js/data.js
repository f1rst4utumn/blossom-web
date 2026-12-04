/* Atlas de luz — datos de la guía.
   Fuente principal: reblend.app/guide y la build instalada (bridge 0.1.203).
   Los textos están en español; los nombres de la UI se dejan en inglés. */

window.ATLAS = {
  meta: {
    title: "Atlas de luz",
    subtitle: "Una carta batimétrica de Reblend 2.0",
    build: "Bridge 0.1.203",
    buildDate: "30 nov 2026",
    blender: "Blender 5.3.0 Beta",
    engine: "REBLEND",
    appPath: "Reblend",
    official: "https://reblend.app/guide/",
    author: "Leonid Altman",
    youtube: "https://www.youtube.com/watch?v=5vzvPZQRfIM"
  },

  categories: [
    { id: "cimientos", label: "Cimientos", color: "#63e8d4", x: -2, y: 8,
      blurb: "Cómo entrar, qué método elegir y cómo leer el viewport." },
    { id: "luz", label: "Luz", color: "#ffc06a", x: -62, y: 14,
      blurb: "Espectro, unidades, caústicas y los tres caminos de la luz." },
    { id: "camara", label: "Cámara", color: "#ff8d7b", x: 74, y: 12,
      blurb: "Lentes reales, película, exposición y color." },
    { id: "materia", label: "Materia", color: "#7cc9ff", x: 46, y: 68,
      blurb: "OpenPBR, vidrio anidado, papel, medios y puntos." },
    { id: "escena", label: "Escena", color: "#a9b8ff", x: 88, y: 22,
      blurb: "Cortes, Octane y lo que todavía falla." },
    { id: "practica", label: "Práctica", color: "#d8ef7c", x: 4, y: -46,
      blurb: "Recetas, comparaciones honestas y fuentes." }
  ],

  nodes: [
    {
      id: "mapa", cat: "cimientos", x: 0, y: 0, depth: 0, num: "00",
      title: "El mapa", short: "El mapa",
      tagline: "Un mar de conceptos, visto desde arriba.",
      lead: "Cada boya es una función de Reblend 2.0. El color indica el archipiélago; la profundidad, cuánto cambia tu forma de trabajar. No hay un orden obligatorio: arrastrá, acercate y abrí una ficha.",
      body: [
        "Este atlas está hecho para tu build: Reblend 2.0 alpha, bridge <strong>0.1.203</strong> sobre <strong>Blender 5.3.0 Beta</strong>. No es la documentación oficial traducida: es una lectura de la guía oficial y del add-on que tenés instalado, ordenada para decidir <em>qué tocar primero</em>.",
        "La regla del mapa es simple: <strong>el método antes que el ajuste</strong>. Si la escena no necesita caústicas ni luz escondida, Path Tracing sigue siendo el default. Si las necesita, elegí Photon Caustics o Bidirectional y después afiná materiales y cámara.",
        "Los nodos visitados quedan marcados en este navegador. La ruta guiada recorre doce paradas en orden; el buscador (tecla <code>/</code>) salta a cualquier concepto."
      ],
      how: [
        "Arrastrá el mar para moverte. Rueda o pinza para acercar.",
        "Hacé clic en una boya para abrir su ficha; <code>Esc</code> la cierra.",
        "Usá los archipiélagos de la izquierda para filtrar y volar a un grupo.",
        "Si es tu primera vez, empezá por <strong>Instalar</strong> y <strong>Elegir método</strong>."
      ],
      settings: [
        ["Tecla /", "Buscar", "Abre el índice de conceptos."],
        ["Tecla R", "Ruta", "Inicia el descenso guiado."],
        ["Tecla ?", "Ayuda", "Atajos y créditos."]
      ],
      yes: ["Querés una vista general antes de tocar Render Properties.", "Necesitás encontrar una función por nombre o por problema."],
      no: ["Buscás los valores por defecto de un panel concreto: abrí la ficha del panel."],
      recipe: "Si tenés una escena abierta, empezá por <strong>Elegir método</strong>. Todo lo demás —materiales, lentes, film— se decide después.",
      related: ["instalar", "metodo", "espectral", "surface", "recetas"],
      source: "https://reblend.app/guide/",
      tour: 1
    },
    {
      id: "instalar", cat: "cimientos", x: -30, y: 22, depth: 3, num: "01",
      title: "Instalar y activar", short: "Instalar",
      tagline: "La app ya está; la licencia se activa al primer render.",
      lead: "La carpeta que bajaste es la app propia de Reblend: un Blender 5.3 con el motor dentro. No hace falta instalar el add-on por separado, aunque la compra incluye ambos.",
      body: [
        "Abrí <code>blender.exe</code> dentro de la carpeta <code>Reblend</code>. La app comparte la carpeta de configuración con tu Blender 5.3: preferencias, add-ons y archivos recientes son los mismos. Eso es cómodo, pero también significa que lo que enciendas o apagues acá se ve en el otro.",
        "La licencia se comprueba cuando trabajás en la ventana de Blender: viewport renderizado, renders y bakes lanzados desde la UI. Un render por línea de comandos no pide licencia. En la app, el primer render abre el navegador para activar la computadora; después arranca solo.",
        "El add-on necesita el add-on <strong>Cycles</strong> de Blender encendido: Reblend usa sus propiedades de dispositivo y de escena. En NVIDIA hace falta driver <strong>580 o superior</strong>; con uno viejo cae a CPU y lo avisa."
      ],
      how: [
        "Abrí <code>blender.exe</code> desde la carpeta Reblend.",
        "En Render Properties > Render Engine elegí <strong>Reblend</strong>.",
        "Hacé el primer render (F12) y completá la activación en el navegador si la pide.",
        "Revisá Edit > Preferences > System > Cycles Render Devices y tickeá tu GPU.",
        "Si usás el add-on en tu Blender: Edit > Preferences > Add-ons > Install from Disk, elegí el ZIP y activalo."
      ],
      settings: [
        ["Render Engine", "Reblend", "El motor se elige por escena."],
        ["Dispositivo", "GPU / CPU", "Usa los dispositivos tickeados en Preferences > System."],
        ["Driver NVIDIA", "580+", "Con menos, Reblend renderiza en CPU."],
        ["Licencia", "5 computadoras", "Deactivate libera una; Save Request sirve para una máquina sin internet."]
      ],
      yes: ["Tenés la app o el add-on y querés el primer render.", "Necesitás mover la licencia a otra máquina."],
      no: ["No esperes que la app sea un Blender aparte: comparte preferencias con tu 5.3.", "No hace falta comprar de nuevo para usar el add-on y la app: la compra incluye ambos."],
      recipe: "Antes de tocar una escena real, abrí una copia, cambiá el engine y hacé un render de 64 samples. Si el viewport responde y no hay mensajes de GPU, la instalación está sana.",
      images: [{ src: "assets/img/baryta-agx.webp", caption: "La app incluye Baryta; el add-on lo instala en tu carpeta de usuario. Imagen: reblend.app." }],
      related: ["metodo", "problemas", "baryta", "viewport"],
      source: "https://reblend.app/guide/install.html",
      tour: 2
    },
    {
      id: "metodo", cat: "cimientos", x: 0, y: 36, depth: 6, num: "02",
      title: "Elegir método", short: "Método",
      tagline: "Path Tracing por defecto; Bidirectional cuando la luz se esconde.",
      lead: "Render Properties > Sampling > Method tiene dos entradas. Path Tracing es el default y resuelve la mayoría de las escenas. Bidirectional cuesta más por sample, pero limpia la luz de lámparas chicas o escondidas y las cáusticas vistas de frente.",
      body: [
        "No son dos calidades del mismo render: son dos formas de buscar la luz. Path Tracing dispara caminos desde la cámara. Bidirectional también dispara caminos desde las luces y los conecta; por eso encuentra luz que el camino de cámara rara vez acierta.",
        "La comparación justa es <strong>a igual tiempo</strong>, no a igual samples. Un sample bidireccional hace más trabajo. Si comparás 128 samples contra 128, Bidirectional parece mejor de lo que es en tu presupuesto real.",
        "Photon Caustics y Path Guiding viven dentro de Path Tracing. Vertex Merging es una opción de Bidirectional. Encender uno esconde o apaga el otro: no se acumulan."
      ],
      how: [
        "Para una escena común: Method = <strong>Path Tracing</strong> y seguí.",
        "Si hay caústicas nítidas de vidrio, agua o metal: encendé <strong>Photon Caustics</strong>.",
        "Si la luz sale de una lámpara chica, un hueco o una luminaria escondida: probá <strong>Bidirectional</strong>.",
        "Si además necesitás ver el piso de una piscina a través del agua: sumá <strong>Vertex Merging</strong>.",
        "Medí el ruido al mismo tiempo de render, no al mismo número de samples."
      ],
      settings: [
        ["Method", "Path Tracing", "Default. Usa Photon Caustics y Path Guiding."],
        ["Method", "Bidirectional", "Luz desde lámparas chicas/escondidas y caústicas directas."],
        ["Bidirectional > Light Paths", "0.25", "Más alto: más limpio y más caro."],
        ["Vertex Merging", "Off", "Se activa dentro de Bidirectional."],
        ["Bakes", "Compatible", "Photon, Bidirectional y VCM también hornean; otros tipos usan path tracing."]
      ],
      yes: ["Tenés vidrio, líquido, gemas o metal pulido con luz enfocada.", "La escena se ilumina por una apertura pequeña o una lámpara oculta."],
      no: ["No lo enciendas “porque sí”: si la luz es difusa y directa, sólo vas a pagar más por sample.", "No compares métodos con distinto tiempo de render."],
      recipe: "Renderizá la misma escena con Path Tracing y con Bidirectional durante 60 segundos cada uno. Guardá los dos; elegí el de menos ruido en la zona que te importa, no el de más samples.",
      demo: "rays", demoMode: "path",
      related: ["photon", "bidireccional", "vcm", "guiding", "viewport"],
      source: "https://reblend.app/guide/methods.html",
      tour: 3
    },
    {
      id: "viewport", cat: "cimientos", x: 30, y: 22, depth: 8, num: "03",
      title: "Viewport y tiempo", short: "Viewport",
      tagline: "Fast Updates, HDRI compacto y un reloj que aprende.",
      lead: "Reblend agrega tres ayudas de trabajo diario: Fast Updates para editar con el render vivo, Compact HDRI Sampling para elegir el muestreo del mundo y una estimación de tiempo después de cada render.",
      body: [
        "Fast Updates (Sampling > Viewport) hace que las zonas que cambiaron se limpien primero cuando movés una luz o un objeto. Está apagado por defecto. Es una ayuda de iteración, no un modo de render final.",
        "Compact HDRI Sampling cambia cómo se elige la luz del world: HDRIs, mundos mapeados o mezclados y cielos procedurales. Puede bajar o subir el ruido según el mundo; probalo a igual tiempo. La iluminación y el fondo no cambian.",
        "La línea Render Time aparece después de un render final y estima el próximo con los samples, el threshold, el denoiser y la resolución actuales. Si cambiás el método, el dispositivo o la escena, desaparece hasta el próximo render."
      ],
      how: [
        "Para iluminar en vivo: encendé <strong>Fast Updates</strong> y mové la luz con el viewport en Rendered.",
        "Para un HDRI nuevo: compará <strong>Compact HDRI Sampling</strong> off/on a igual tiempo.",
        "Después de un render: mirá <strong>Render Time</strong> antes de cambiar samples a ciegas.",
        "Para animación: el Frame Range muestra la estimación de toda la secuencia."
      ],
      settings: [
        ["Fast Updates", "Off", "Limpia primero lo que cambió; no es el render final."],
        ["Compact HDRI Sampling", "Off", "Puede mejorar o empeorar el ruido según el world."],
        ["Render Time", "Post-render", "Se oculta si cambiás método, device o escena."],
        ["Motion Blur", "Viewport", "Los objetos de simulación no muestran blur en viewport; el final sí."]
      ],
      yes: ["Vas a mover luces y objetos durante la iluminación.", "Querés decidir samples con una estimación, no con una corazonada."],
      no: ["No uses Fast Updates como prueba de calidad final.", "No esperes blur de simulación en el viewport."],
      recipe: "Iluminá con Fast Updates y el viewport en Rendered. Cuando te guste, apagá Fast Updates, hacé un render final con denoiser y mirá el Render Time antes de tocar samples.",
      related: ["metodo", "rendimiento", "problemas"],
      source: "https://reblend.app/guide/viewport.html",
      tour: 4
    },
    {
      id: "espectral", cat: "luz", x: -62, y: 26, depth: 12, num: "04",
      title: "Luz espectral", short: "Espectral",
      tagline: "No hay un botón: todo render es espectral.",
      lead: "Reblend renderiza longitud de onda por longitud de onda en todos los métodos. No se enciende ni se apaga. Lo que cambia es cómo responde el color a cada lámpara y qué materiales pueden usar el espectro.",
      body: [
        "Los nodos de Blender conservan el look que tienen en Cycles. Lo nuevo aparece cuando la escena tiene luz con espectro real, dispersión, difracción o fluorescencia. Ahí el color deja de ser una mezcla RGB y pasa a comportarse como luz física.",
        "Bajo una lámpara de sodio, un LED barato o un tungsteno, los mismos materiales cambian como cambiarían en una habitación real. La comparación de la guía oficial muestra diez esferas de color bajo cuatro fuentes: la diferencia más grande está en sodio.",
        "No necesitás convertir todos los materiales. Principled BSDF sigue funcionando. Reblend Surface es el camino cuando querés colores medidos, metales medidos, fluorescencia, difracción o dispersión."
      ],
      how: [
        "Elegí el motor Reblend; el espectro ya está activo.",
        "En cada luz, abrí Light > Spectrum y elegí una fuente real si la escena lo pide.",
        "Dejá Principled BSDF si el look de Cycles te sirve; convertí a Reblend Surface sólo si necesitás las capas espectrales.",
        "Para un objeto que emite, usá Add > Spectral Emission en el shader editor."
      ],
      settings: [
        ["Espectro", "Siempre on", "En todos los métodos y devices."],
        ["Light > Spectrum", "Color", "Default: respeta color y temperatura."],
        ["Spectral Emission", "Nodo", "Cycles/EEVEE lo ven como Emission simple."],
        ["Material", "Principled o Reblend Surface", "Principled conserva el look de Cycles."]
      ],
      yes: ["Tenés lámparas de color, vidrio con dispersión, gemas o fluorescentes.", "Querés que el color cambie con la fuente como en una foto real."],
      no: ["No esperes que el espectro “arregle” una escena con luz plana o materiales inventados.", "No conviertas todo a Reblend Surface sin necesidad: cambia el look una vez."],
      recipe: "Si tu escena es de producto, probá la misma luz con Spectrum = Daylight, Tungsten y LED-B3. Elegí la que cuente la historia; no la que “se vea más saturada”.",
      images: [{
        before: "assets/img/spectral-cycles.webp", after: "assets/img/spectral-reblend.webp",
        labelA: "Cycles", labelB: "Reblend",
        caption: "Diez colores bajo daylight, tungsteno, LED blanco y sodio. Arrastrá para comparar. Imagen: reblend.app."
      }],
      related: ["espectros", "unidades", "dispersion", "fluorescencia", "difraccion"],
      source: "https://reblend.app/guide/spectral-light.html"
    },
    {
      id: "espectros", cat: "luz", x: -82, y: 10, depth: 16, num: "05",
      title: "Espectros de lámpara", short: "Espectros",
      tagline: "Daylight, tungsteno, fluorescente, LED, sodio y bandas.",
      lead: "En Light Properties > Light > Spectrum, debajo de Color, podés reemplazar el color por el espectro de una fuente real. La temperatura y el color siguen tintando; algunos espectros ganan sobre otros.",
      body: [
        "Las opciones reales son Daylight (D65 y D50), Tungsten (A), fluorescentes F2, F7 y F11, LED-B3 (~4100 K), LED-B4 (~5000 K), LED-RGB1 y High Pressure Sodium. También hay Narrow Band y Measured Spectrum.",
        "Narrow Band emite alrededor de una longitud de onda: el centro va de 300 a 780 nm y el ancho se mide a media altura. A 365 nm es una luz negra: casi no ilumina, pero hace glow a los fluorescentes. Measured Spectrum lee un CSV con cabecera <code>wavelength_nm,power</code>, de 2 a 65.536 filas, longitudes crecientes entre 300 y 780 nm y potencias no negativas.",
        "Con Temperature tickeada, la temperatura gana sobre daylight, tungsteno, fluorescente, LED y sodio. Narrow Band y Measured Spectrum ganan sobre Temperature. Temperature y el nodo Blackbody emiten el espectro de un cuerpo caliente real."
      ],
      how: [
        "Seleccioná la luz y abrí Light Properties > Light.",
        "En Spectrum, elegí la fuente. En Color podés seguir tintando.",
        "Para una luz negra: Narrow Band, 365 nm, ancho angosto.",
        "Para datos de fabricante: Measured Spectrum y cargá el CSV; recargá con el botón si editás el archivo.",
        "Para un objeto emisor: Add > Spectral Emission y repetí la elección."
      ],
      settings: [
        ["Daylight", "D65 / D50", "Referencias de luz de día."],
        ["Tungsten", "A", "Tungsteno clásico."],
        ["Fluorescent", "F2 / F7 / F11", "Cool white, daylight, three-band."],
        ["LED", "B3 / B4 / RGB1", "4100 K, 5000 K y RGB."],
        ["Sodium", "HPS", "Sodio de alta presión."],
        ["Narrow Band", "365 nm default", "300–780 nm; ancho a media altura."],
        ["Measured", "CSV", "2–65.536 filas; 300–780 nm; potencia ≥ 0."]
      ],
      yes: ["La escena depende de una fuente concreta: sodio, LED, tubo fluorescente.", "Querés una luz negra o un espectro medido de fabricante."],
      no: ["No uses un espectro medido si sólo tenés el color: el archivo manda la forma, no el brillo.", "No pongas Temperature si querés que el espectro elegido mande."],
      recipe: "Para una calle nocturna, probá HPS y LED-B3 en la misma toma. Para un bodegón de producto, Daylight D65 o Tungsten A suelen ser más neutrales que un LED genérico.",
      demo: "spectrum",
      related: ["espectral", "unidades", "fluorescencia"],
      source: "https://reblend.app/guide/spectral-light.html"
    },
    {
      id: "unidades", cat: "luz", x: -62, y: -6, depth: 19, num: "06",
      title: "Unidades reales", short: "Unidades",
      tagline: "Watts, lúmenes, candelas, nits, lux.",
      lead: "La fila Power de una luz acepta una unidad al lado del valor. Cambiar de unidad convierte el número y mantiene el brillo. Con unidades reales, la exposición de cámara se vuelve una decisión fotográfica.",
      body: [
        "Point lights: Watts, Lumens (como la caja de una bombilla) o Candela. Spot lights: Watts, Lumens dentro del haz (un cono más angosto se vuelve más brillante) o Candela al centro. Area lights: Watts, Lumens o Nits; Lumens y Nits mantienen el brillo al redimensionar. Sun: W/m² o Lux.",
        "El world también tiene unidades: en World Properties > Surface, la Strength de un Background o Emission acepta Strength, Lux (la luz que el mundo tira sobre una superficie hacia arriba, incluido el sol de un HDRI) o Nits.",
        "En una unidad real, Exposure y Normalize se esconden. Los lúmenes siguen el espectro de la luz: una banda verde angosta da más lúmenes por watt que un rojo profundo. Una luz con IES arranca desde los lúmenes o la candela pico del archivo."
      ],
      how: [
        "Elegí la unidad en la fila Power de la luz.",
        "Para una bombilla: Lumens; para un flash: Watt-seconds no existe acá, usá Watts o Candela con criterio.",
        "Para una ventana o softbox: Nits si querés que el tamaño no cambie el brillo.",
        "Para el sol: Lux o W/m².",
        "Pasá la cámara a Exposure = Camera para que ISO, shutter y apertura manden."
      ],
      settings: [
        ["Point", "W / lm / cd", "Tres formas de decir lo mismo."],
        ["Spot", "W / lm / cd", "Lúmenes dentro del haz."],
        ["Area", "W / lm / nits", "Nits mantienen brillo al escalar."],
        ["Sun", "W/m² / lux", "Luz solar."],
        ["World", "Strength / lux / nits", "Incluye el sol de un HDRI."],
        ["Exposure", "Manual / Camera", "Camera muestra ISO, shutter, aperture y EV."]
      ],
      yes: ["Querés que la exposición se comporte como en set.", "Tenés datos de fabricante en lúmenes o nits."],
      no: ["No mezcles unidades reales con Exposure manual sin entender el factor.", "No esperes que Lumens y Watts den el mismo número: cambia la conversión, no el brillo."],
      recipe: "Para una escena de producto con softbox, poné el área en Nits y la cámara en Exposure = Camera. Ajustá el EV con la apertura o el shutter, no con la potencia de la luz.",
      related: ["espectros", "film", "baryta"],
      source: "https://reblend.app/guide/spectral-light.html"
    },
    {
      id: "dispersion", cat: "luz", x: -98, y: 42, depth: 23, num: "07",
      title: "Dispersión", short: "Dispersión",
      tagline: "El fuego de un diamante, sin trucos.",
      lead: "La dispersión separa la luz blanca en colores al refractarse. En Blender 5.3 se controla desde el Principled BSDF; en 5.2, desde Reblend Surface.",
      body: [
        "Con el Principled BSDF de Blender 5.3, poné <strong>Dispersion Scale</strong> arriba de 0. <strong>Abbe Number</strong> define cuánto se separan los colores: más bajo, más separación. Glass BSDF, Refraction BSDF y una escala de 0 no dispersan.",
        "En Blender 5.2, que no tiene dispersión en Principled, usá <strong>Dispersion Scale</strong> y <strong>Abbe Number</strong> en el panel Transmission de Reblend Surface. La misma lógica: escala 0 apaga el efecto.",
        "La dispersión espectral es la razón por la que un diamante tira fuego y un vaso grueso muestra bordes de color. No es un efecto de post: sale del camino de la luz."
      ],
      how: [
        "En 5.3: seleccioná el material con Principled BSDF.",
        "Subí Dispersion Scale a 1 para ver el efecto completo.",
        "Bajá Abbe Number para separar más (por ejemplo, 20).",
        "En 5.2: usá Reblend Surface > Transmission > Dispersion Scale / Abbe.",
        "Iluminá con una fuente chica y brillante para que el efecto se lea."
      ],
      settings: [
        ["Dispersion Scale", "0", "Default; 1 es el efecto pleno."],
        ["Abbe Number", "—", "Más bajo = más dispersión."],
        ["Glass / Refraction BSDF", "No dispersan", "Usá Principled o Reblend Surface."],
        ["IOR", "1.5 vidrio", "El material manda."]
      ],
      yes: ["Gemas, prismas, vidrio grueso, gotas.", "Querés bordes de color físicos, no un filtro."],
      no: ["No esperes dispersión de un Glass BSDF o de un Refraction BSDF.", "No la uses con una luz gigante y difusa: el color se lava."],
      recipe: "Para un diamante, empezá con IOR 2.4, Dispersion Scale 1 y Abbe 20. Iluminá con una luz puntual o un HDRI con sol; el fuego necesita ángulos rasantes.",
      images: [{
        before: "assets/img/dispersion-off.webp", after: "assets/img/dispersion-on.webp",
        labelA: "Scale 0", labelB: "Scale 1 · Abbe 20",
        caption: "Caras de un vidrio IOR 1.6 con y sin dispersión. Imagen: reblend.app."
      }],
      related: ["surface", "espectral", "medidos"],
      source: "https://reblend.app/guide/spectral-light.html"
    },
    {
      id: "difraccion", cat: "luz", x: -80, y: 56, depth: 26, num: "08",
      title: "Difracción", short: "Difracción",
      tagline: "Los arcoíris de un CD, sin geometría microscópica.",
      lead: "La difracción aparece en surcos finos: un CD, una lámina holográfica, ciertos foil. Reblend la modela desde el material, no desde la malla.",
      body: [
        "En Reblend Surface > Specular > Diffraction elegís <strong>CD</strong>, <strong>DVD</strong>, <strong>Holographic Foil</strong> o <strong>Custom</strong>. En Custom definís Groove Spacing y Groove Depth; con profundidad 0 no hay colores.",
        "Los surcos corren a lo largo del <strong>Tangent</strong> del nodo. Si lo dejás sin conectar, los surcos son círculos alrededor del eje Z del objeto, como en un disco. Para surcos rectos, conectá un nodo Tangent configurado en UV Map.",
        "Como es espectral, el patrón cambia con el ángulo de la luz y de la cámara. No es un mapa de arcoíris pegado: es interferencia."
      ],
      how: [
        "Usá Reblend Surface en el material.",
        "Abrí el panel Specular y elegí un preset de Diffraction.",
        "Para control total: Custom y ajustá spacing/depth.",
        "Dejá Tangent vacío para discos; conectá Tangent UV para surcos rectos.",
        "Iluminá con una fuente direccional o un punto brillante."
      ],
      settings: [
        ["Diffraction", "None", "CD / DVD / Holographic / Custom."],
        ["Groove Spacing", "—", "Distancia entre surcos."],
        ["Groove Depth", "0", "0 apaga los colores."],
        ["Tangent", "Z del objeto", "Vacío = círculos; UV = recto."]
      ],
      yes: ["CDs, DVDs, foil holográfico, superficies microranuradas.", "Querés arcoíris que se muevan con la cámara."],
      no: ["No sirve para vidrio liso ni para una superficie sin surcos.", "No lo pongas en un material Principled: necesitás Reblend Surface."],
      recipe: "Para un CD, usá Diffraction = CD, Tangent vacío y una luz de área grande. Para foil de empaque, probá Holographic Foil con rugosidad baja y un HDRI con highlights.",
      images: [{ src: "assets/img/cd.webp", caption: "CD con difracción espectral. Imagen: reblend.app." }],
      related: ["surface", "dispersion", "espectral"],
      source: "https://reblend.app/guide/spectral-light.html"
    },
    {
      id: "fluorescencia", cat: "luz", x: -58, y: 46, depth: 29, num: "09",
      title: "Fluorescencia", short: "Fluorescencia",
      tagline: "Papel, resaltador y pigmentos que devuelven otra longitud.",
      lead: "La fluorescencia absorbe luz en una longitud y la devuelve en otra más larga. Por eso un papel con blanqueador óptico se ve más brillante que cualquier blanco común, y por eso brilla bajo luz negra.",
      body: [
        "En Reblend Surface, las últimas entradas del menú <strong>Measured Color</strong> son fluorescentes: papel y plástico con blanqueadores ópticos, amarillo resaltador, pigmentos y telas. <strong>Fluorescence Amount</strong> controla cuánto; en 0 queda sólo el color reflejado.",
        "No es emisión: el material no brilla en la oscuridad. Necesita una fuente con energía en la banda que excita, por eso una luz negra a 365 nm lo hace visible.",
        "La combinación de espectro de lámpara + color medido fluorescente es lo que hace que el papel se lea como papel y no como un gris claro."
      ],
      how: [
        "Usá Reblend Surface en el material.",
        "En Base > Measured Color, elegí una entrada fluorescente.",
        "Subí Fluorescence Amount.",
        "Para luz negra: una luz con Spectrum = Narrow Band a 365 nm.",
        "Compará con Amount 0 para ver cuánto aporta."
      ],
      settings: [
        ["Measured Color", "None", "10 colores + 13 fluorescentes."],
        ["Fluorescence Amount", "0", "0 = sólo color reflejado."],
        ["Narrow Band", "365 nm", "Luz negra típica."],
        ["Base Color", "medido", "Se escribe al elegir; editarlo vuelve a None."]
      ],
      yes: ["Papel, etiquetas, resaltadores, pigmentos, telas de seguridad.", "Querés el glow bajo UV o luz azul."],
      no: ["No esperes que brille sin una fuente que lo excite.", "No es un emission shader; no ilumina la escena."],
      recipe: "Para una etiqueta de perfume, probá un blanco fluorescente con Amount 0.2–0.4 bajo una luz fría. Si el papel se ve “demasiado limpio”, bajá el amount antes de tocar la exposición.",
      images: [{ src: "assets/img/fluor.webp", caption: "Cartas fluorescentes contra cartas del mismo color. Imagen: reblend.app." }],
      related: ["surface", "espectros", "medidos"],
      source: "https://reblend.app/guide/spectral-light.html"
    },
    {
      id: "photon", cat: "luz", x: -46, y: 22, depth: 32, num: "10",
      title: "Photon Caustics", short: "Photon",
      tagline: "La luz que el path tracing no encuentra.",
      lead: "Photon Caustics es el método para cáusticas nítidas de vidrio, agua y metal pulido. Path Tracing solo las resuelve lento o directamente no las encuentra; el mapa de fotones las construye desde la luz.",
      body: [
        "Se enciende en Render Properties > Light Paths > Caustics > <strong>Photon Caustics</strong>, con Method = Path Tracing. Mientras está on, las filas Reflective y Refractive caustics se grisean y Path Guiding se apaga.",
        "<strong>Photons</strong> son fotones por píxel del render, 2 por defecto. Un preview a baja resolución traza los mismos por píxel que el final, así que lo que ves se parece. Más fotones = cáusticas más suaves, más tiempo y más memoria.",
        "<strong>Strength</strong> 1.0 es el resultado físicamente correcto; cambiarlo sólo afecta a las cáusticas. Los fotones rebotan hasta donde permite Light Paths. También funciona en volúmenes: haces de luz bajo el agua o en niebla."
      ],
      how: [
        "Method = Path Tracing.",
        "Encendé Light Paths > Caustics > Photon Caustics.",
        "Dejá Photons en 2 para probar; subí si ves grano en la cáustica.",
        "Dejá Strength en 1.0 salvo que quieras una licencia artística.",
        "Revisá Casters: Automatic suele alcanzar; Manual si querés limitar el costo.",
        "Para compositar: View Layer > Passes > Light > Caustics."
      ],
      settings: [
        ["Photon Caustics", "Off", "Se activa dentro de Path Tracing."],
        ["Photons", "2 / px", "Más = más suave, más caro."],
        ["Strength", "1.0", "Físicamente correcto."],
        ["Photon Bounces", "Light Paths", "Mismo límite que la cámara."],
        ["Casters", "Automatic", "Materiales refractivos y reflejos < 0.25."],
        ["Caustics pass", "Off", "Sólo la luz cáustica, para el compositor."]
      ],
      yes: ["Vidrio, agua, gemas, metal pulido con sombra enfocada.", "Haces de luz en agua o niebla."],
      no: ["No hace nada por la luz rebotada suave.", "No lo uses con Bidirectional: son métodos distintos."],
      recipe: "Para una botella sobre una mesa: Photon Caustics on, Photons 2, Strength 1, Casters Automatic. Si la cáustica se ve sucia, subí Photons antes de tocar Strength.",
      images: [{
        before: "assets/img/glassball-pt.webp", after: "assets/img/glassball-pc.webp",
        labelA: "Path Tracing", labelB: "Photon Caustics",
        caption: "La misma esfera de vidrio al sol. Arrastrá para ver la cáustica. Imagen: reblend.app."
      }],
      demo: "rays", demoMode: "photon",
      related: ["casters", "bidireccional", "vcm", "guiding", "metodo"],
      source: "https://reblend.app/guide/photon-caustics.html",
      tour: 5
    },
    {
      id: "casters", cat: "luz", x: -32, y: 34, depth: 35, num: "11",
      title: "Casters y fotones", short: "Casters",
      tagline: "Quién tira las cáusticas y qué luz las emite.",
      lead: "No todo objeto debe tirar fotones. Casters decide qué superficies enfocan la luz; Emit Photons decide qué lámparas, mundo u objetos emisores aportan fotones.",
      body: [
        "En <strong>Automatic</strong>, Reblend elige por material: cualquier cosa refractiva y los reflejos con rugosidad menor a 0.25 de Glossy, Glass, Refraction, Metallic, Principled BSDF, el coat de Principled y Reblend Surface. Los objetos nuevos se suman solos y la lista muestra lo elegido.",
        "En <strong>Manual</strong>, sólo los objetos y colecciones de la lista tiran cáusticas. Todo lo demás se sigue renderizando, así que no se pierde luz. Al pasar a Manual, una lista vacía se llena con lo que habría elegido Automatic. Podés agregar por nombre, Add Selected Objects, Fill from Materials o Clear. En la app también se arrastra desde el Outliner.",
        "Cada luz emite fotones por defecto. Para dejar una afuera: Light Properties > Settings > Emit Photons; para el world: World Properties > Settings > Surface; para un objeto que brilla: Object Properties > Shading > Caustics."
      ],
      how: [
        "Empezá con Automatic y mirá la lista.",
        "Si el render tarda demasiado, pasá a Manual y dejá sólo el vidrio/líquido que importa.",
        "Si una cáustica desapareció, revisá que su objeto esté en la lista.",
        "Si una luz no debe aportar fotones, destildá Emit Photons.",
        "Para limitar el radio de búsqueda, usá Advanced si necesitás afinar."
      ],
      settings: [
        ["Casters", "Automatic", "Elige por material."],
        ["Roughness umbral", "0.25", "Reflejos más nítidos tiran fotones."],
        ["Manual", "Lista", "Sólo esos objetos/colecciones."],
        ["Emit Photons", "On", "Por luz, world u objeto emisor."]
      ],
      yes: ["Querés acelerar limitando quién tira fotones.", "Una cáustica no aparece y sospechás del caster."],
      no: ["No pongas todo en Manual sin revisar: podés apagar la cáustica que buscabas.", "No esperes que un objeto rugoso (roughness > 0.25) entre por Automatic."],
      recipe: "Para una escena con una botella y muchos props: Automatic para ver el resultado, después Manual con sólo la botella, el líquido y la tapa metálica. Medí el tiempo antes/después.",
      related: ["photon", "metodo"],
      source: "https://reblend.app/guide/photon-caustics.html"
    },
    {
      id: "bidireccional", cat: "luz", x: -58, y: 4, depth: 39, num: "12",
      title: "Bidirectional", short: "Bidireccional",
      tagline: "Cuando la lámpara está escondida o la cáustica se mira de frente.",
      lead: "Bidirectional dispara caminos desde la cámara y desde las luces, y los conecta. Encuentra luz que Path Tracing tarda muchísimo en muestrear: una lámpara detrás de una pantalla, un spot dentro de una luminaria, una cáustica sobre la mesa.",
      body: [
        "Se elige en Render Properties > Sampling > Method > <strong>Bidirectional</strong>. Aparece un panel Bidirectional con <strong>Light Paths</strong> (0.25 por defecto): cuánto trabajo va a la luz de las lámparas en cada sample. Más alto, más limpio y más caro.",
        "Con Bidirectional, Photon Caustics, sus Casters y Path Guiding se esconden; Filter Glossy se grisea. El Caustics pass sigue funcionando. Con una GPU tickeada, la CPU queda afuera aunque también esté tickeada.",
        "Con motion blur, el render final conserva el resultado completo; el viewport muestra menos mientras el blur está on. Las cámaras Custom con OSL renderizan con Bidirectional + Vertex Merging en CPU, Apple GPUs y OptiX; en CUDA/AMD o con motion blur caen a Photon Caustics."
      ],
      how: [
        "Method = Bidirectional.",
        "Probá Light Paths 0.25; subí si la luz escondida sigue sucia.",
        "Si necesitás cáusticas a través de vidrio/agua, sumá Vertex Merging.",
        "Compará a igual tiempo contra Path Tracing + Photon Caustics.",
        "Revisá Known Issues si usás cámara panorámica, estéreo, rolling shutter o shadow catcher."
      ],
      settings: [
        ["Method", "Path Tracing", "Cambiar a Bidirectional."],
        ["Light Paths", "0.25", "Trabajo dedicado a la luz."],
        ["Vertex Merging", "Off", "Se activa aparte."],
        ["Filter Glossy", "—", "Grisado: no se usa."],
        ["Fallback", "Photon", "En configuraciones no soportadas."]
      ],
      yes: ["Lámpara chica, oculta o dentro de una luminaria.", "Caústica directa sobre una mesa o pared."],
      no: ["No es un upgrade universal: si la luz es grande y directa, Path Tracing suele alcanzar.", "No lo compares a igual samples."],
      recipe: "Para una lámpara de pie con pantalla: Bidirectional, Light Paths 0.25, sin Vertex Merging. Si el piso detrás de la pantalla sigue sucio, subí a 0.5 y medí el tiempo.",
      images: [{
        before: "assets/img/frenchpress-pt.webp", after: "assets/img/frenchpress-bd.webp",
        labelA: "Path Tracing", labelB: "Bidirectional + VCM",
        caption: "Prensa francesa: la luz a través del vidrio y el café. Imagen: reblend.app."
      }],
      demo: "rays", demoMode: "bidir",
      related: ["vcm", "photon", "metodo", "guiding"],
      source: "https://reblend.app/guide/bidirectional.html"
    },
    {
      id: "vcm", cat: "luz", x: -40, y: -8, depth: 43, num: "13",
      title: "Vertex Merging", short: "VCM",
      tagline: "El piso de la piscina, visto a través del agua.",
      lead: "Vertex Merging es una opción de Bidirectional para las cáusticas que se ven a través de otro dieléctrico: el fondo de una piscina a través de la superficie, la luz que se junta dentro de un vaso.",
      body: [
        "Es un checkbox en Render Properties > Sampling > Bidirectional, con Method = Bidirectional. Agrega las cáusticas que Bidirectional solo no puede resolver. Al principio se ven algo suaves y se afinan con samples; cada sample cuesta más. Está apagado por defecto.",
        "Con Vertex Merging on, la fila Light Paths tiene su propio valor, <strong>0.5</strong> por defecto. Más bajo rinde más rápido; más alto limpia las cáusticas, incluidas las que se ven a través del vidrio o el agua. El valor de Bidirectional se conserva para cuando lo apagás.",
        "<strong>Merge Radius</strong>, en píxeles, es 2 por defecto. Más bajo es más nítido pero más ruidoso; más alto baja el ruido de cáusticas débiles repartidas en un área grande. Se grisea mientras está off."
      ],
      how: [
        "Method = Bidirectional.",
        "Tick Vertex Merging.",
        "Dejá Light Paths 0.5 y Merge Radius 2 para la primera prueba.",
        "Si la cáustica es tenue y ruidosa, subí Merge Radius antes que samples.",
        "Si necesitás nitidez, bajá Merge Radius y aceptá más tiempo."
      ],
      settings: [
        ["Vertex Merging", "Off", "Dentro de Bidirectional."],
        ["Light Paths", "0.5", "Su propio valor."],
        ["Merge Radius", "2 px", "Más alto = menos ruido, menos nitidez."],
        ["Devices", "GPU", "La CPU queda afuera si hay GPU."]
      ],
      yes: ["Piscina, vaso, pecera, líquido dentro de vidrio.", "Cáusticas que atraviesan una superficie."],
      no: ["No sirve con Method = Path Tracing.", "No reemplaza a Photon Caustics para una cáustica directa."],
      recipe: "Para un vaso de agua sobre una mesa: Bidirectional + VCM, Light Paths 0.5, Merge Radius 2. Si el fondo se ve sucio, subí Merge Radius a 3–4 antes de duplicar samples.",
      images: [{
        before: "assets/img/whiskey-off.webp", after: "assets/img/whiskey-on.webp",
        labelA: "Sin prioridades", labelB: "Con prioridades",
        caption: "Whisky con hielo: líquido y vidrio que se tocan. Imagen: reblend.app."
      }],
      demo: "rays", demoMode: "vcm",
      related: ["bidireccional", "photon", "nested", "metodo"],
      source: "https://reblend.app/guide/vertex-merging.html"
    },
    {
      id: "guiding", cat: "luz", x: -22, y: -18, depth: 46, num: "14",
      title: "Path Guiding", short: "Guiding",
      tagline: "Aprende por dónde entra la luz rebotada.",
      lead: "Path Guiding entrena durante los primeros samples y apunta los caminos hacia donde viene la luz. Sirve cuando lo que ves está iluminado sobre todo por rebote y ese rebote viene de una parte chica del entorno.",
      body: [
        "Se activa en el encabezado de Render Properties > Sampling > Path Guiding. Está off por defecto. Funciona con Path Tracing en CPU y en GPUs Apple, NVIDIA y AMD.",
        "No es un acelerador general. Rinde cuando la luz rebotada viene de un parche brillante, una apertura o una cortina; si la luz da directo o el rebote es uniforme, no hay nada que aprender y el costo extra por sample lo vuelve más lento.",
        "<strong>Training Samples</strong> es 128 por defecto; 0 sigue entrenando hasta el último sample. <strong>Photon Training</strong> (sólo GPU) da un mejor arranque, a ~1 segundo por render. Surface y Volume encienden el guiding para cada tipo."
      ],
      how: [
        "Path Tracing; encendé Path Guiding.",
        "Dejá Training Samples en 128.",
        "En GPU, probá Photon Training.",
        "Compará off/on a igual tiempo, no a igual samples.",
        "Si ves el aviso de tiling, probá sin tiles."
      ],
      settings: [
        ["Path Guiding", "Off", "Header de Sampling."],
        ["Training Samples", "128", "0 = hasta el final."],
        ["Photon Training", "Off", "GPU only, ~1 s."],
        ["Surface / Volume", "On", "Cada dominio."],
        ["Con Photon Caustics", "Off", "Se apaga solo."],
        ["Con Bidirectional", "Oculto", "No aplica."]
      ],
      yes: ["Interiores iluminados por una apertura o un rebote dominante.", "Habitaciones con luz que viene de un pasillo."],
      no: ["No ayuda con cáusticas, depth of field, motion blur ni texturas finas.", "No lo uses como speed-up general."],
      recipe: "Para un interior con ventana chica: Path Guiding on, Training 128, Photon Training on si tenés GPU. Compará 60 s off vs 60 s on y quedate con el de menos ruido.",
      related: ["metodo", "photon", "viewport"],
      source: "https://reblend.app/guide/path-guiding.html"
    },
    {
      id: "lentes", cat: "camara", x: 64, y: 26, depth: 52, num: "15",
      title: "77 lentes reales", short: "Lentes",
      tagline: "Bokeh, distorsión y flare de vidrio real.",
      lead: "La cámara puede disparar a través de un diseño de lente real: 77 diseños, desde retratos de 1890 hasta primos modernos, zooms, ojo de pez y anamórficos 2x.",
      body: [
        "En Camera Properties > Lens hay tabs arriba de Focal Length: <strong>Default</strong> (la lente de Blender), <strong>Modern</strong> (47: 31 primos y 16 zooms), <strong>Vintage</strong> (21 primos: Leica, Zeiss Sonnar/Biogon, Cooke, Voigtländer) y <strong>Cinema</strong> (9 primos: Zeiss Master Prime, Leica Summilux-C y tres anamórficos 2x).",
        "Un primo fija la focal y grisea Focal Length; un zoom mantiene la focal dentro de su rango. El f-stop, la distancia de foco y las palas del iris salen de Depth of Field. Una lente real siempre renderiza su profundidad de campo, esté tickeada o no.",
        "El sensor sigue a la lente: full-frame 36×24 mm, APS-C, Super 35 y anamórfico tienen su propio tamaño. Si después escribís un sensor, se queda. <strong>Condition</strong> (Worn, Used, Clean, Pristine) agrega polvo, niebla y rayones; <strong>Chromatic Aberration</strong> agrega franjas de color. El Lens Flare aparece al elegir una lente real."
      ],
      how: [
        "Seleccioná la cámara y abrí Camera Properties > Lens.",
        "Elegí Modern, Vintage o Cinema y hacé clic en una lente.",
        "Ajustá f-stop y foco en Depth of Field.",
        "Elegí Condition y, si querés, Chromatic Aberration.",
        "Abrí Lens Flare y ajustá Strength, Starburst, Lights Outside Frame y Coating.",
        "Después del render, Camera Effects permite cambiar Condition, Flare y Film sin re-renderizar."
      ],
      settings: [
        ["Modern", "47", "31 primos + 16 zooms."],
        ["Vintage", "21", "Leica, Zeiss, Cooke, Voigtländer."],
        ["Cinema", "9", "Master Prime, Summilux-C, 3 anamórficos."],
        ["Condition", "Clean", "Worn / Used / Clean / Pristine."],
        ["Chromatic Aberration", "Off", "Franjas reales de la lente."],
        ["Lens Flare", "On al elegir lente", "Ghosts y starbursts."],
        ["Límite", "Perspectiva", "Ortho, pano y custom usan la lente de Blender."]
      ],
      yes: ["Producto, retrato, automotor, night street.", "Querés bokeh y distorsión que no se puedan imitar con un blur."],
      no: ["No esperes flare en orthographic, panoramic o custom.", "No cambies el sensor después de elegir lente sin revisar el encuadre."],
      recipe: "Para un primer plano de perfume: Canon EF 50mm f/1.0L o Leica Noctilux 50 f/1.2 a f/1.4, Condition Clean, CA on suave, flare off. El fondo se derrite sin post.",
      images: [{
        src: "assets/img/lens-50.webp", caption: "50 mm rápido a f/1.2. Imagen: reblend.app."
      }, {
        src: "assets/img/lens-anamorphic.webp", caption: "Anamórfico 2x: bokeh ovalado. Imagen: reblend.app."
      }],
      demo: "lens",
      related: ["film", "baryta", "recetas"],
      source: "https://reblend.app/guide/real-lenses.html"
    },
    {
      id: "film", cat: "camara", x: 84, y: 10, depth: 56, num: "16",
      title: "Film y exposición", short: "Film",
      tagline: "Un formato real, un stock real, una exposición real.",
      lead: "Tres ajustes que trabajan juntos: el gate o sensor, la exposición de cámara y el stock de película. Están en Camera Properties y cambian el grano, la nitidez y el halation.",
      body: [
        "<strong>Format</strong> elige un gate o sensor real: Regular 8, Super 8, 16, Super 16, 35 Academy, 2-perf, 3-perf, Super 35, 35 anamórfico, VistaVision, 65 mm 5-perf e IMAX 15/70; en digital, ALEXA 35, Mini LF, 65, V-RAPTOR, VENICE 2, Full Frame, APS-C, M4/3 y 1 pulgada. Custom es el default y conserva el sensor de Blender.",
        "<strong>Exposure = Camera</strong> usa ISO (100), Shutter (1/125), Aperture (el f-stop de DOF) y Compensation. El panel muestra el EV. Con luces en unidades reales, el render se comporta como una foto con esos ajustes. El shutter de exposición es distinto del Shutter de Motion Blur.",
        "Con un gate de película aparece <strong>Film</strong>: 8 stocks (VISION3 50D/250D/200T/500T, Double-X, Tri-X Reversal, EKTACHROME 100D, ETERNA Vivid 500). Cada uno aporta el grano y la nitidez de su data sheet al tamaño real del negativo. Backing en VISION3: Antihalation o Removed (el glow rojo tipo CineStill)."
      ],
      how: [
        "Elegí Format; mirá el tamaño del gate debajo del menú.",
        "Para exposición fotográfica: Exposure = Camera, ISO, Shutter, Aperture.",
        "Con un gate de película, elegí Stock.",
        "Ajustá Backing (VISION3), Grain y Sharpness.",
        "Para cambiar stock/grano después del render: Image Editor > Camera Effects."
      ],
      settings: [
        ["Format", "Custom", "12 gates de film + 10 sensores."],
        ["Exposure", "Manual", "Camera = ISO/shutter/aperture."],
        ["ISO", "100", "El stock lo cambia al elegirse."],
        ["Shutter", "1/125", "Sólo exposición; blur va aparte."],
        ["Stocks", "8", "Kodak + Fujifilm."],
        ["Backing", "Antihalation", "Removed = glow rojo."]
      ],
      yes: ["Querés el look de un formato o stock concreto.", "Necesitás que la exposición se comporte como en set."],
      no: ["No esperes halation si el stock no lo tiene.", "No cambies Format después del render: pide uno nuevo."],
      recipe: "Para un night street: Format 35 mm anamórfico, VISION3 500T, Backing Removed, Grain on, Sharpness on. Exposición Camera a ISO 500, f/2, 1/60. Después ajustá el stock en Camera Effects.",
      demo: "grain",
      related: ["lentes", "baryta", "unidades"],
      source: "https://reblend.app/guide/film.html"
    },
    {
      id: "baryta", cat: "camara", x: 62, y: -6, depth: 59, num: "17",
      title: "Baryta y color", short: "Baryta",
      tagline: "El view transform que viene incluido.",
      lead: "Baryta es el view transform de Leonid para producto: mantiene el hue al subir el brillo, hunde los negros y lleva los highlights a un blanco limpio. Viene incluido con Reblend.",
      body: [
        "La app lo trae adentro. El add-on lo instala en la carpeta de usuario de Blender, sin admin y sin tocar la instalación. Después de la primera instalación, Render Properties > Color Management pide reiniciar Blender una vez; las escenas nuevas abren en Baryta.",
        "Si tenés una configuración de color propia o una variable OCIO, Reblend la respeta y no la pisa. Baryta no es un LUT de cámara: es un view transform, así que afecta cómo se mapea la escena al display.",
        "La comparación oficial muestra tres botellas pastel: con AgX los pasteles se lavan; con Baryta conservan saturación. En producto, la diferencia se nota sobre todo en piel, plástico y fondos claros."
      ],
      how: [
        "Render Properties > Color Management > View Transform.",
        "Elegí Baryta.",
        "Si es la primera vez, reiniciá Blender cuando lo pida.",
        "Compará con AgX en la misma toma.",
        "Para cambiar sólo el look, no toques la exposición de la escena."
      ],
      settings: [
        ["View Transform", "Baryta", "Incluido con Reblend."],
        ["Instalación", "Usuario", "Sin admin; no toca Blender."],
        ["OCIO", "Respeta", "No pisa tu config."],
        ["Temas", "Dark / Light", "Preferences > Themes."]
      ],
      yes: ["Producto, cosmética, plástico, pasteles.", "Querés negros profundos sin lavar el color."],
      no: ["No es un LUT que se aplica en composición.", "No lo uses para igualar un render existente sin comparar."],
      recipe: "Para una botella pastel: Baryta, exposición Camera, luz de área grande. Compará AgX vs Baryta en el mismo frame; elegí por el color del líquido y la etiqueta, no por el fondo.",
      images: [{
        before: "assets/img/baryta-agx.webp", after: "assets/img/baryta.webp",
        labelA: "AgX", labelB: "Baryta",
        caption: "Las mismas botellas pastel con dos view transforms. Imagen: reblend.app."
      }],
      related: ["film", "lentes", "surface"],
      source: "https://reblend.app/guide/install.html"
    },
    {
      id: "surface", cat: "materia", x: 20, y: 52, depth: 64, num: "18",
      title: "Reblend Surface", short: "Surface",
      tagline: "OpenPBR 1.2 en un solo nodo.",
      lead: "Reblend Surface es el material propio del motor, construido sobre OpenPBR 1.2. Reblend lo renderiza exacto y le agrega lo espectral: colores y metales medidos, fluorescencia, difracción, dispersión y medios interiores.",
      body: [
        "Es un node group, así que el archivo abre en cualquier Blender. Cycles y EEVEE, o un Blender sin el add-on, renderizan el Principled BSDF más cercano que tiene adentro, sin los extras. Los paneles siguen el layout de OpenPBR: Base, Specular, Transmission, Subsurface, Coat, Fuzz, Emission, Thin Film y Geometry.",
        "<strong>Base</strong>: Weight, Color con Measured Color, Metalness con Measured Metal y Diffuse Roughness. <strong>Specular</strong>: Weight, Color, Roughness, Anisotropy, IOR, Haze, Retroreflectivity y Diffraction. <strong>Transmission</strong>: Color, Depth, Scatter, Dispersion Scale, Abbe Number e Interior Medium.",
        "El Depth de Transmission hace que el color se profundice con el espesor: un vidrio grueso se ve más oscuro que uno fino. Scatter da lechoso; necesita Depth > 0 y un Transmission Color más oscuro que blanco. Interior Medium llena el interior con Water, Rayleigh, Haze, Water Droplets o Ice Crystals.",
        "<strong>El Depth es una distancia, no un slider abstracto.</strong> Se mide en las unidades de la escena: es la distancia a la que la luz alcanza ese Color dentro del medio. En Blossom el líquido mide 7,36 unidades de alto y W2 usa Depth 5,0 (≈0,68 × altura); en un vaso de 5 cm el equivalente es 0,03–0,05 m. Copiar 0,05 en una botella de 10 unidades deja el líquido casi transparente; copiar 5,0 en un vaso de 5 cm lo vuelve casi opaco. Medí la altura del líquido y escalá el Depth con ella.",
        "<strong>Receta W2 medida en Blossom:</strong> Reblend Surface; Base Color y Transmission Color <code>(1, 0.89, 0.58)</code>; Transmission Weight 1; Depth 5,0 para 7,36 unidades; Scatter <code>(0, 0, 0)</code>; Roughness 0; IOR 1,36. Sin Volume Absorption. El color del líquido va en Transmission Color + Depth; Base Color solo no alcanza y puede dejar el líquido lavado. Con Depth 0 el nodo tiñe en la superficie y el interior no aporta; en un líquido con volumen eso puede verse plano. Con Depth &gt; 0 el color aparece dentro y las partes gruesas se ven más profundas.",
        "<strong>Caso Blossom (zigzag del hombro):</strong> el vidrio y el líquido se solapan. Sin Nested Dielectrics, Reblend refracta también las superficies ocultas y aparece una banda en zigzag en el hombro. No era la etiqueta, el tubo ni la malla: era la interfaz vidrio/líquido. Con Nested on y prioridades vidrio/tapa 1, líquido 0, la banda desaparece y el ámbar se mantiene. En Cycles no existen esas prioridades: el mismo archivo sigue con la banda. El render final va en Reblend."
      ],
      how: [
        "Con Reblend activo, el botón New crea el material con Reblend Surface conectado.",
        "En el shader editor: Add > Shader > Reblend Surface, o Reblend Surface Presets.",
        "Para convertir un Principled: Material Properties > Convert to Reblend Surface.",
        "Para volver: clic derecho en el nodo > Convert to Principled BSDF.",
        "Revisá el reporte de conversión: algunos inputs no tienen equivalente exacto.",
        "Para un líquido: medí la altura y poné Depth ≈ 0,68 × altura.",
        "Poné el color en Transmission Color, no solo en Base Color.",
        "Si el líquido se ve blanco o lavado, subí Depth antes de tocar el color."
      ],
      settings: [
        ["Base", "—", "Color, Metalness, Diffuse Roughness."],
        ["Specular", "—", "Weight, IOR, Haze, Retro, Diffraction."],
        ["Transmission", "—", "Color, Depth, Scatter, Dispersion."],
        ["Depth", "0.68 × altura", "Distancia en unidades de escena."],
        ["Coat", "—", "Roughness, IOR, Darkening."],
        ["Thin Film", "—", "Weight, Thickness µm, IOR."],
        ["Emission", "—", "Nits o Lumens."],
        ["Geometry", "—", "Opacity, Thin Walled, Normals."]
      ],
      yes: ["Vidrio, líquidos, gemas, piel, tela, barniz, producto.", "Querés colores/metales medidos y capas OpenPBR."],
      no: ["No es obligatorio: Principled conserva el look de Cycles.", "No esperes que Cycles vea las capas extra; sólo el Principled interno.", "No copies un Depth de otra escala sin multiplicarlo por la altura del líquido.", "No pongas el color del líquido sólo en Base Color."],
      recipe: "Para un vaso de 5 cm: Reblend Surface en el vidrio (Transmission Weight 1, IOR 1.5) y en el líquido (Transmission Color ámbar, Depth 0.03–0.05, IOR 1.33). Para una botella de 10 unidades: Depth 5–7. Regla medida: Depth ≈ 0.68 × altura del líquido. Después activá Nested Dielectrics con vidrio 1 / líquido 0.",
      images: [{
        src: "assets/img/surface-layers.webp", caption: "Coat, Fuzz, Thin Film y Subsurface en el mismo nodo. Imagen: reblend.app."
      }],
      related: ["medidos", "nested", "paper", "volumenes", "dispersion", "difraccion", "fluorescencia"],
      source: "https://reblend.app/guide/reblend-surface.html",
      tour: 6
    },
    {
      id: "medidos", cat: "materia", x: 40, y: 66, depth: 68, num: "19",
      title: "Colores y metales medidos", short: "Medidos",
      tagline: "37 metales y superficies de laboratorio.",
      lead: "Reblend no inventa el oro: lo mide. El menú Measured Metal tiene 37 metales; Measured Color tiene superficies reales y 13 entradas fluorescentes.",
      body: [
        "En Reblend Surface, <strong>Measured Metal</strong> necesita Metalness arriba de 0 y ofrece los 35 metales del Metallic BSDF más lead y zinc. Al elegir uno, escribe el color del metal en Base Color; el metal conserva su color real en cada ángulo y entre reflexiones.",
        "Blender's Metallic BSDF recibe una lista de 35 metales medidos en cinco grupos: Precious Metals, Metals, Alloys, Other y Tarnished. En la app se dibuja en el nodo; con el add-on está en la sidebar del shader editor y en Material Properties. Al elegir, el nodo pasa a Physical Conductor; si editás IOR/Extinction, vuelve a Custom.",
        "<strong>Measured Color</strong> tiene green leaf, lawn grass, dry grass, snow, concrete, asphalt, pine plywood, cardboard, quartz sand y limestone. Los valores están pensados para Linear Rec.709, Linear Rec.2020 o ACEScg."
      ],
      how: [
        "Metal: subí Metalness y elegí Measured Metal.",
        "Para volver a los números del nodo: editá IOR/Extinction o elegí F82 Tint.",
        "Color: elegí Measured Color; el color se escribe en Base Color.",
        "Si editás el color a mano, el menú vuelve a None.",
        "Revisá el working color space del archivo."
      ],
      settings: [
        ["Measured Metal", "37", "35 + lead + zinc."],
        ["Metallic BSDF", "35", "5 grupos."],
        ["Measured Color", "10", "Superficies reales."],
        ["Fluorescentes", "13", "Papel, pigmentos, telas."],
        ["Color spaces", "3", "Rec.709 / Rec.2020 / ACEScg."]
      ],
      yes: ["Joyería, relojes, producto metálico, arquitectura.", "Querés un metal que no se comporte como un color plano."],
      no: ["No edites IOR/Extinction y esperes seguir viendo el preset.", "No uses un color medido fuera de su espacio de color sin revisar."],
      recipe: "Para oro: Reblend Surface, Metalness 1, Measured Metal Gold, Roughness 0.15. Para un oro gastado, subí Edge Wear en un material de la library o mezclá con un roughness map.",
      related: ["surface", "library", "fluorescencia"],
      source: "https://reblend.app/guide/metals.html"
    },
    {
      id: "paper", cat: "materia", x: -4, y: 64, depth: 71, num: "20",
      title: "Reblend Paper", short: "Paper",
      tagline: "Papel, etiquetas y recibos con luz que lo atraviesa.",
      lead: "Reblend Paper renderiza una hoja mate —papel, recibo, etiqueta, pantalla de lámpara— desde una sola superficie. La luz pasa como en papel real: una lámpara detrás muestra la impresión del otro lado.",
      body: [
        "El nodo tiene <strong>Color</strong> (0.8), <strong>Radius</strong> (0.00001 m), <strong>Anisotropy</strong> (-0.99 a 0.99) y <strong>Thickness</strong> (0.0001 m). Radius y Thickness trabajan juntos: duplicar ambos da el mismo papel. Más espesor, menos luz; en 0 la hoja es invisible.",
        "Para imprimir dos caras: Geometry > Backfacing a un Mix Color, la impresión frontal en A y la trasera en B, y el mix a Color. La luz que atraviesa muestra las dos. Radius, Anisotropy y Thickness también pueden diferir por cara.",
        "Funciona en Path Tracing, Photon Caustics, Bidirectional y Vertex Merging, en bakes y con OSL. En Cycles y otros motores renderiza una aproximación. La hoja es mate: no tiene glossy ni coating, la impresión no se difumina lateralmente y el borde no muestra espesor."
      ],
      how: [
        "Add > Shader > Reblend Paper y conectá su BSDF al Material Output.",
        "Una plane es suficiente: el espesor es un ajuste, no geometría.",
        "Ajustá Color, Radius, Anisotropy y Thickness.",
        "Para dos caras: Geometry Backfacing > Mix Color > Color.",
        "Poné una luz detrás para ver el efecto."
      ],
      settings: [
        ["Color", "0.8", "Color del papel opaco."],
        ["Radius", "0.00001 m", "Más chico = más denso."],
        ["Anisotropy", "0", "-0.99 a 0.99."],
        ["Thickness", "0.0001 m", "0 = invisible."],
        ["Dos caras", "Geometry Backfacing", "Mix Color."]
      ],
      yes: ["Etiquetas de producto, recibos, pantallas de lámpara.", "Querés que la impresión se vea desde atrás."],
      no: ["No tiene glossy ni coating.", "No muestra el espesor del borde."],
      recipe: "Para una etiqueta de perfume: Thickness 0.0002 m, Color 0.82, Radius 0.000008. Poné la impresión en Base Color y una luz suave detrás; el texto se lee desde el otro lado.",
      images: [{ src: "assets/img/receipt.webp", caption: "Recibo iluminado desde atrás. Imagen: reblend.app." }],
      demo: "paper",
      related: ["surface", "nested"],
      source: "https://reblend.app/guide/paper.html"
    },
    {
      id: "nested", cat: "materia", x: 20, y: 80, depth: 74, num: "21",
      title: "Nested Dielectrics", short: "Nested",
      tagline: "Vidrio, líquido y hielo que se tocan sin cortar la malla.",
      lead: "Cuando dos materiales claros se superponen, Cycles dobla la luz en cada superficie, incluidas las ocultas. Reblend decide qué material llena cada solapamiento y dobla sólo donde un material se encuentra con otro.",
      body: [
        "<strong>Automatic Priorities</strong> está on por defecto en Render Properties > Light Paths > Nested Dielectrics. Los objetos de vidrio y líquido que se superponen reciben una prioridad por tamaño: el más chico gana. Una pared de vaso, un cubo de hielo o una burbuja vencen al líquido que los rodea.",
        "Para control manual: Object Properties > Shading > Nested Dielectrics > Priority, de 0 a 64. Donde dos objetos se superponen, el de mayor prioridad llena el solapamiento; las superficies del otro se ignoran adentro. Cualquier prioridad arriba de 0 gana sobre las automáticas. Con Automatic off, sólo participan los objetos con prioridad > 0.",
        "Modelá el líquido un poco <strong>dentro</strong> del vidrio: un gap se renderiza como una capa fina de aire. El color del líquido va en Transmission Color + Depth de Reblend Surface, o en un Volume Absorption, no en el color del Glass BSDF; si no, el color viene de la superficie y no se profundiza con el espesor.",
        "<strong>Caso botella (Blossom):</strong> el líquido se modela 1–2 mm dentro del vidrio. El automático por tamaño funciona en un vaso, pero en una botella grande el líquido puede ganar donde no debe. Para una botella de perfume: Automatic on, BOTELLA y TAPA Priority 1, LIQUIDO 0. La pared de vidrio llena el solapamiento y la superficie del líquido que queda dentro del vidrio se ignora. Sin eso, la interfaz oculta se refracta dos veces y aparece una banda en zigzag en el hombro.",
        "<strong>Test de control:</strong> renderizá el mismo frame con Automatic off y prioridades 0; el zigzag debe volver. Si no vuelve, el problema no es Nested. Con vidrio/tapa 1 y líquido 0 debe limpiarse. Es la forma de demostrar que el fix es la interfaz y no el azar.",
        "<strong>Depth del líquido:</strong> para que el color no se lave, usá Transmission Color + Depth ≈ 0,68 × altura del líquido. En Blossom: 5,0 para 7,36 unidades. El Depth es una distancia de la escena, no un porcentaje."
      ],
      how: [
        "Dejá Automatic Priorities on para empezar.",
        "Modelá el líquido solapando levemente el vidrio.",
        "Si algo se ve mal, asigná Priority manual al vidrio/hielo.",
        "En una botella: vidrio/tapa 1, líquido 0.",
        "Hacé un render de control con prioridades 0 para confirmar el fix.",
        "Poné el color en Transmission Color/Depth, no en Glass Color.",
        "Probá con el whiskey de la guía como referencia."
      ],
      settings: [
        ["Automatic Priorities", "On", "Prioridad por tamaño."],
        ["Priority", "0", "0–64; >0 gana sobre automáticas."],
        ["Automatic off", "—", "Sólo prioridad > 0."],
        ["Botella / tapa", "1", "Ganan el solapamiento."],
        ["Líquido priority", "0", "Cede la prioridad."],
        ["Líquido overlap", "1–2 mm", "Un gap = capa de aire."],
        ["Depth", "0.68 × altura", "Distancia de la escena."],
        ["Color", "Transmission Depth", "No Glass Color."]
      ],
      yes: ["Vaso con líquido, hielo en agua, burbujas.", "Dos dieléctricos que se tocan."],
      no: ["No aplica en Cycles: las prioridades son sólo de Reblend.", "No dejes un gap de aire si querés contacto óptico.", "No uses prioridades automáticas si el líquido es más chico que el vidrio: puede ganar.", "No pongas el color del líquido sólo en Glass Color."],
      recipe: "Para una botella: vidrio/tapa Priority 1, líquido 0, Automatic on, líquido solapando 1–2 mm. Depth del líquido ≈ 0.68 × altura (Blossom: 5.0 para 7.36 u). Hacé un control con prioridades 0: el zigzag debe volver.",
      images: [{
        before: "assets/img/whiskey-off.webp", after: "assets/img/whiskey-on.webp",
        labelA: "Sin prioridades", labelB: "Con prioridades",
        caption: "El mismo whiskey con y sin Nested Dielectrics. Imagen: reblend.app."
      }],
      related: ["surface", "vcm", "volumenes"],
      source: "https://reblend.app/guide/nested-dielectrics.html",
      tour: 7
    },
    {
      id: "volumenes", cat: "materia", x: 46, y: 94, depth: 78, num: "22",
      title: "Volúmenes y medios", short: "Volúmenes",
      tagline: "Agua, aire, niebla, lluvia y espuma mojada.",
      lead: "Reblend renderiza los volúmenes de Blender como Cycles y agrega medios medidos en cada longitud de onda, un look mojado para espuma y nuevas formas de renderizar puntos.",
      body: [
        "El nodo Principled Volume recibe un <strong>Medium</strong>: None (volumen de Cycles), Water (absorbe como agua pura, azul verdoso que se profundiza), Rayleigh (aire y partículas finas, bruma azul), Haze (niebla, humo, aerosoles), Water Droplets (lluvia, spray, niebla gruesa; arcoíris opuesto al sol con Path Tracing + Photon) e Ice Crystals (cirros, niebla helada, halos alrededor de luces).",
        "<strong>Wet</strong> (0–1) da un look glossy donde cambia la densidad: espuma, whitewater, spray. <strong>Wet Roughness</strong> (0.2) va de highlights nítidos a sin gloss. En spray fino, Wet 1 convierte casi todo en glints y oscurece el cuerpo; 0.3 mantiene cuerpo blanco con brillos.",
        "Para más control: Volume Gradient (Gradient, Normal, Edge, Density) y Wet Flakes (Color, Density, Roughness, Normal). Wet funciona en Path Tracing, Bidirectional y VCM, pero no con OSL."
      ],
      how: [
        "En Principled Volume, elegí Medium en la sidebar o en Material Properties.",
        "Para espuma: subí Wet a 0.3 y ajustá Wet Roughness.",
        "Para un arcoíris: Water Droplets + Photon Caustics + luz opuesta.",
        "Para máscaras: Volume Gradient.",
        "Para mezclar a mano: Wet Flakes."
      ],
      settings: [
        ["Medium", "None", "Water / Rayleigh / Haze / Droplets / Ice."],
        ["Wet", "0", "0–1; 0.3 para espuma."],
        ["Wet Roughness", "0.2", "0 = gloss, 1 = mate."],
        ["Water Droplets", "—", "Arcoíris con Photon."],
        ["OSL", "No Wet", "Wet no funciona con OSL."]
      ],
      yes: ["Piscinas, lluvia, niebla, humo, espuma, hielo.", "Querés medios con absorción espectral."],
      no: ["No esperes wet con OSL.", "No uses Water para un líquido coloreado: para eso, Transmission Color/Depth."],
      recipe: "Para una ola: puntos como volumen + Principled Volume Wet 0.3, Roughness 0.2. Para lluvia: Water Droplets y una luz detrás; el arcoíris aparece opuesto a la fuente.",
      images: [{ src: "assets/img/wet-foam.webp", caption: "Espuma con Wet 0, 0.3 y 1. Imagen: reblend.app." }],
      related: ["points", "surface", "photon", "nested"],
      source: "https://reblend.app/guide/volumes-points.html"
    },
    {
      id: "points", cat: "materia", x: 68, y: 82, depth: 81, num: "23",
      title: "Points", short: "Points",
      tagline: "Nubes de puntos como esferas, discos o volumen.",
      lead: "Un objeto con puntos puede renderizarse como esferas, discos, discos orientados por normal o un volumen suave. Sirve para partículas, fluidos y caches de Houdini.",
      body: [
        "Object Properties > Points > <strong>Shape</strong>: Spheres (default, como Cycles), Discs (cada punto un disco orientado a cámara; sombras, reflejos y rebote ven los mismos discos), Discs Along Normal (el disco cruza la normal; lee Normal, luego N de Houdini, luego normal) y Volume (cada punto una bola suave de densidad; el Principled Volume la sombrea como un VDB, sin archivo).",
        "El tamaño viene del radius o del pscale de Houdini. En Volume, <strong>Density</strong> nombra el atributo que escala cada bola; si está vacío, lee density o 1. Otros atributos (Cd, temperature, propios) se mezclan suavemente y se leen con Attribute. Motion blur funciona con velocity o animación de objeto.",
        "Los caches de Houdini por USD también funcionan: pscale/widths, Cd y N se leen."
      ],
      how: [
        "Seleccioná el point cloud o el objeto con puntos de Geometry Nodes.",
        "Object Properties > Points > Shape.",
        "Para discos: elegí Discs o Discs Along Normal.",
        "Para volumen: Volume y elegí Density.",
        "Para Houdini: revisá pscale, Cd y N."
      ],
      settings: [
        ["Shape", "Spheres", "Spheres / Discs / Discs Along Normal / Volume."],
        ["Size", "radius / pscale", "Houdini compatible."],
        ["Density", "density", "Atributo para Volume."],
        ["Motion Blur", "velocity", "O animación de objeto."]
      ],
      yes: ["Partículas, glitter, fluidos, caches de Houdini.", "Querés un volumen sin escribir VDB."],
      no: ["No esperes discos con sombras distintas a las esferas: usan la misma geometría de disco.", "No uses Volume si necesitás el detalle de cada punto."],
      recipe: "Para glitter: Points Shape Discs, material metálico, luz puntual. Para una ola: Volume, Density 1, Wet 0.3 en el Principled Volume.",
      images: [{ src: "assets/img/point-shapes.webp", caption: "Esferas, discos y discos por normal. Imagen: reblend.app." }],
      related: ["volumenes", "surface"],
      source: "https://reblend.app/guide/volumes-points.html"
    },
    {
      id: "displacement", cat: "materia", x: 72, y: 62, depth: 84, num: "24",
      title: "Texture Displacement", short: "Displacement",
      tagline: "Relieve fino en render time, sin dicear la malla.",
      lead: "Texture Displacement agrega relieve de una textura de desplazamiento en el render, sin subdividir la malla en millones de triángulos. Piedra, ladrillo, corteza, piso.",
      body: [
        "Se activa en Material Properties > Settings > Surface > <strong>Texture Displacement</strong>, debajo de Displacement. Está off por defecto y grisado si Displacement = Bump Only. Conectá la textura al Displacement del Material Output; no hace falta un modificador Subdivision.",
        "El detalle sigue el <strong>Dicing Rate</strong> y <strong>Max Subdivisions</strong> de Render Properties > Subdivision: más fino el dicing, más detalle. Es render time, no geometría guardada.",
        "Límites: Bevel, ambient occlusion y subsurface ven la superficie sin el relieve; texture displacement todavía no tiene motion blur."
      ],
      how: [
        "Poné Displacement en Displacement and Bump o True Displacement.",
        "Conectá la textura al Displacement del Material Output.",
        "Encendé Texture Displacement.",
        "Ajustá Dicing Rate / Max Subdivisions.",
        "No agregues Subdivision modifier."
      ],
      settings: [
        ["Texture Displacement", "Off", "Material Settings > Surface."],
        ["Displacement", "Bump", "Necesita True/Displacement and Bump."],
        ["Dicing Rate", "—", "Más bajo = más fino."],
        ["Max Subdivisions", "—", "Límite."]
      ],
      yes: ["Piedra, ladrillo, madera, piso, superficies con relieve fino.", "Querés detalle sin malla densa."],
      no: ["No tiene motion blur.", "Bevel, AO y SSS no ven el relieve."],
      recipe: "Para un piso de piedra: textura de displacement 4K, Dicing Rate bajo, Max Subdivisions 8. Compará con Bump Only para decidir si el costo se justifica.",
      related: ["surface", "library"],
      source: "https://reblend.app/guide/texture-displacement.html"
    },
    {
      id: "library", cat: "materia", x: 90, y: 72, depth: 87, num: "25",
      title: "Material library", short: "Library",
      tagline: "Materiales listos y Edge Wear.",
      lead: "La biblioteca de Reblend aparece en el Asset Browser como una librería normal de Blender. Trae metales y acabados, vidrio, líquidos, plásticos y más, armados para el motor espectral.",
      body: [
        "No hay que configurar nada: al activar Reblend en una computadora, la librería se agrega a Preferences > File Paths > Asset Libraries como <strong>Reblend</strong>. La primera vez Blender pide permiso de acceso online. Un material se descarga la primera vez y se empaqueta en el archivo, así que después funciona en cualquier lado.",
        "<strong>Edge Wear</strong> es un input en 0 al agregar el material. Al subirlo, Reblend agrega un modificador Edge Wear a cada mesh que usa el material; el desgaste sigue los bordes. Wear Width va hasta 50 mm en el slider (hasta 500 mm tipeando) y se mantiene en milímetros reales al escalar. También está en Add Modifier > Edit > Edge Wear.",
        "Vidrios y plásticos tienen <strong>Smudges</strong> y <strong>Scratches</strong> en 0. Los metales y líquidos conservan sus colores medidos en Rec.709, Rec.2020 o ACEScg; lo que editás a mano no se pisa."
      ],
      how: [
        "Abrí el Asset Browser y elegí la librería Reblend.",
        "Arrastrá un material al objeto.",
        "Para desgaste: subí Edge Wear.",
        "Para huellas: subí Smudges o Scratches.",
        "Revisá el color space del archivo."
      ],
      settings: [
        ["Asset Library", "Reblend", "Se agrega al activar."],
        ["Edge Wear", "0", "Modificador por mesh."],
        ["Wear Width", "mm", "50 slider / 500 tipeando."],
        ["Smudges / Scratches", "0", "Vidrio y plástico."],
        ["Color spaces", "3", "Rec.709 / Rec.2020 / ACEScg."]
      ],
      yes: ["Querés un punto de partida medido.", "Necesitás desgaste de bordes rápido."],
      no: ["No esperes que la librería reemplace tu look de marca.", "No edites valores medidos y esperes que sigan siendo medidos."],
      recipe: "Para un metal gastado: material de library, Edge Wear 0.15, Wear Width 2 mm. Para vidrio sucio: Glass de library + Smudges 0.05 + Scratches 0.03.",
      related: ["surface", "medidos"],
      source: "https://reblend.app/guide/library.html"
    },
    {
      id: "cutaways", cat: "escena", x: 86, y: 36, depth: 92, num: "26",
      title: "Cutaways", short: "Cutaways",
      tagline: "Cortá la escena en render time, con caras sólidas.",
      lead: "Un cutter corta un edificio, una máquina o un producto en el render, sin tocar el modelo. Movés el cutter y el corte sigue, en el final y en el viewport.",
      body: [
        "Elegí el objeto que corta: un empty para un plano, una malla cerrada para un volumen. En Object Properties > Cutter, tickeá el panel. El cutter no se renderiza. En Cycles/EEVEE se ve como un objeto normal.",
        "Un empty corta por su plano XY y remueve el lado al que apunta su Z. Una malla abierta corta por sus caras. Una malla cerrada remueve todo lo de adentro; varios cutters de malla se suman. <strong>Invert</strong> deja sólo lo de adentro. Los planos cortan sólo lo que está delante de todos: dos hacen una cuña, tres una esquina.",
        "La lista <strong>Objects</strong> decide qué se corta y qué queda entero; una colección cubre todo su contenido y el objeto gana sobre su colección. <strong>Camera Only</strong> hace que sólo la cámara vea el corte: la luz y las sombras siguen viendo la escena cerrada. <strong>Cap</strong> usa el material del objeto o el del cutter. En la app, Solid mode muestra el corte; con el add-on, no."
      ],
      how: [
        "Creá el empty o la malla que corta.",
        "Object Properties > Cutter > tick.",
        "Elegí Invert si querés el interior.",
        "En Objects, tickeá lo que se corta o dejá todo.",
        "Para mantener la luz de una habitación: Camera Only.",
        "Para las caras del corte: Cap = Object o Cutter."
      ],
      settings: [
        ["Cutter", "Off", "Empty = plano; mesh = volumen."],
        ["Invert", "Off", "Deja sólo el interior."],
        ["Objects", "Todo", "Ticked = se corta."],
        ["Camera Only", "Off", "La luz ve la escena cerrada."],
        ["Cap", "Object", "Material del objeto o del cutter."],
        ["Solid mode", "App", "Con add-on, no se ve el corte."]
      ],
      yes: ["Arquitectura, máquinas, producto, interiores.", "Querés un corte animable sin booleans."],
      no: ["No funciona con mallas abiertas sin normales consistentes.", "SSS, AO y bevel ignoran el corte."],
      recipe: "Para una villa: un empty en XY corta la fachada; Camera Only on para que las habitaciones sigan iluminadas por sus ventanas; Cap = Object para que cada pared muestre su material.",
      images: [{ src: "assets/img/cutaway.webp", caption: "Villa cortada por un plano, con caras sólidas. Imagen: reblend.app." }],
      related: ["octane", "problemas"],
      source: "https://reblend.app/guide/cutaways.html"
    },
    {
      id: "octane", cat: "escena", x: 100, y: 20, depth: 96, num: "27",
      title: "Escenas Octane", short: "Octane",
      tagline: "Abrí un .blend de Octane y renderizá con Reblend.",
      lead: "Reblend lee escenas armadas para Octane: materiales, texturas, luces, environment, cámara y look. Cambiás el engine y renderizás; no escribe nada en la configuración de Octane.",
      body: [
        "Necesitás el add-on OctaneBlender instalado y encendido; Reblend lee sus nodos y settings a través de él. Probado contra OctaneBlender <strong>31.12</strong>. Una escena cuenta como Octane si su engine es Octane o si tiene settings de Octane.",
        "La primera vez, el kernel de Octane se copia a Reblend: samples, viewport samples, bounces, GI clamp, adaptive sampling y alpha. El kernel define el método: Path tracing/Direct lighting → Path Tracing; Photon tracing → Path Tracing + Photon Caustics; PMC → Bidirectional + Vertex Merging. Después, los settings de Reblend son tuyos; Sampling dice “Settings taken from Octane” y Take Again vuelve a copiar.",
        "Lee Universal, Diffuse, Glossy, Specular, Metallic, Mix, Layered y Composite, OpenPBR, procedurales, imágenes, proyecciones, displacement, emission, toon, decals y más. Lo que no soporta lo lista en la status bar; los materiales con nodos no soportados se ven rosa."
      ],
      how: [
        "Instalá y encendé OctaneBlender.",
        "Abrí la escena Octane y elegí Render Engine = Reblend.",
        "Renderizá una prueba; mirá la status bar por avisos.",
        "Si querés reimportar el kernel: Take Again.",
        "Para OSL de Octane: encendé Open Shading Language.",
        "Revisá los AOVs de salida."
      ],
      settings: [
        ["OctaneBlender", "31.12", "Testeado."],
        ["Photon tracing", "Photon Caustics", "Mapeo automático."],
        ["PMC", "Bidirectional + VCM", "Mapeo automático."],
        ["No soportado", "Rosa", "Se lista en el render final."],
        ["AOVs", "Beauty", "Se vuelven passes."]
      ],
      yes: ["Tenés una escena Octane y querés probar el motor espectral.", "Querés caústicas/photon sin rehacer materiales."],
      no: ["No esperes que todos los nodos Octane estén soportados.", "No edites settings de Octane esperando que Reblend los relea sin Take Again."],
      recipe: "Abrí una escena Octane conocida, cambiá a Reblend y hacé un render de 64 samples. Si hay rosa, mirá la lista de nodos no soportados antes de tocar nada.",
      related: ["cutaways", "problemas", "metodo"],
      source: "https://reblend.app/guide/octane-scenes.html"
    },
    {
      id: "problemas", cat: "escena", x: 100, y: -2, depth: 99, num: "28",
      title: "Cuando algo falla", short: "Fallos",
      tagline: "Mensajes, fallbacks y qué mandar.",
      lead: "Reblend 2.0 es alpha. Estos son los límites y mensajes más comunes, y qué hacer antes de reportar.",
      body: [
        "Bidirectional no puede correr en algunos setups y usa Photon Caustics sin avisar: cámara OSL custom en CUDA/AMD o con motion blur, depth of field en cámara panorámica, estéreo esférico, rolling shutter y shadow catcher.",
        "<strong>“GPU not used”</strong>: driver NVIDIA viejo (necesitás 580+) o GPU no encontrada; cae a CPU. <strong>“Nodes not supported yet”</strong>: lista nodos que Reblend no renderiza; los de Octane no soportados se ven rosa. <strong>“The Reblend render program does not match this addon”</strong>: mezclaste versiones; reinstalá.",
        "El add-on Cycles tiene que quedar encendido: Reblend usa sus settings. Para reportar: versión (About en la app, o Preferences > Add-ons > Reblend), GPU, sistema y un archivo chico que muestre el problema."
      ],
      how: [
        "Leé la status bar y el Info log del render final.",
        "Revisá si Bidirectional cayó a Photon por una cámara especial.",
        "Actualizá el driver NVIDIA si dice GPU not used.",
        "Reinstalá si app y add-on no coinciden.",
        "Para reportar: contact@leonidaltman.com o Discord, con build/GPU/archivo."
      ],
      settings: [
        ["GPU driver", "580+", "NVIDIA."],
        ["Cycles add-on", "On", "Requerido."],
        ["Fallback", "Photon", "Sin mensaje en Bidirectional."],
        ["Reporte", "Build + GPU", "Archivo chico si se puede."]
      ],
      yes: ["Ves un mensaje o un resultado raro.", "Vas a reportar un bug."],
      no: ["No reportes “no funciona” sin build, GPU y pasos.", "No apagues Cycles para “limpiar” add-ons."],
      recipe: "Antes de reportar: guardá una copia con el problema, eliminá texturas pesadas, verificá que falle en la build 0.1.203 y anotá método + device. Eso hace la diferencia.",
      related: ["instalar", "metodo", "octane", "rendimiento"],
      source: "https://reblend.app/guide/known-issues.html"
    },
    {
      id: "rendimiento", cat: "practica", x: 22, y: -38, depth: 108, num: "29",
      title: "Rendimiento honesto", short: "Rendimiento",
      tagline: "Igual tiempo, no igual samples.",
      lead: "La única comparación que sirve es a igual tiempo y con el mismo denoiser. Un sample de Bidirectional o VCM cuesta más; un preview a baja resolución no predice el final por samples.",
      body: [
        "Para caústicas: compará Path Tracing + Photon vs Bidirectional (+ VCM) durante 60–120 s por render. Para guiding: off/on al mismo tiempo. Para HDRI compacto: off/on al mismo tiempo. Guardá los tiempos y el ruido de la zona que importa.",
        "El denoiser cambia el resultado: si comparás con denoise en uno y sin denoise en el otro, no estás midiendo el método. Usá el mismo OpenImageDenoise y el mismo pass. Para animación, el seed y el bake también importan: dejá Animate Seed off si querés una cáustica estable.",
        "La memoria también es costo: más fotones = más RAM/VRAM. Si el render se cae, bajá Photons antes que la resolución. En GPU, Reblend usa los devices tickeados en Preferences > System > Cycles; con Bidirectional y GPU tickeada, la CPU no participa."
      ],
      how: [
        "Fijá resolución, denoiser y tiempo (60 s).",
        "Renderizá A y B; guardá ambos.",
        "Compará ruido en la zona de cáustica/sombra, no en el fondo.",
        "Anotá tiempo, samples efectivos y memoria.",
        "Recién ahí elegí método y ajustes."
      ],
      settings: [
        ["Comparación", "Tiempo", "No samples."],
        ["Denoiser", "Mismo", "OpenImageDenoise."],
        ["Photon", "2 → 4 → 8", "Subí si hay grano."],
        ["Memoria", "Photons", "Bajá antes que resolución."],
        ["Bake", "Animate Seed off", "Cáustica estable."]
      ],
      yes: ["Vas a elegir método para una escena real.", "Tenés que explicar por qué un render tarda más."],
      no: ["No compares previews de distinta resolución por samples.", "No mezcles denoise on/off."],
      recipe: "Armá una hoja con columnas: método, device, tiempo, samples, ruido percibido, memoria. Renderizá 3 variantes y elegí con datos. Sin eso, es una opinión.",
      related: ["metodo", "viewport", "problemas"],
      source: "https://reblend.app/guide/methods.html"
    },
    {
      id: "recetas", cat: "practica", x: -16, y: -42, depth: 114, num: "30",
      title: "Recetas de producción", short: "Recetas",
      tagline: "Cuatro escenas, cuatro caminos.",
      lead: "Estas recetas no son magia: son puntos de partida para decidir método, materiales y cámara sin recorrer todo el atlas.",
      body: [
        "<strong>Botella con líquido y etiqueta.</strong> Reblend Surface en vidrio y líquido; Nested Dielectrics on; etiqueta con Reblend Paper; Photon Caustics on si querés la cáustica en la mesa; Baryta; lente 50–85 mm. Si la etiqueta se ve a través del líquido, revisá Nested + Transmission Depth antes de tocar la geometría: Depth ≈ 0.68 × altura del líquido y prioridades vidrio/tapa 1, líquido 0.",
        "<strong>Joyería.</strong> Reblend Surface con Measured Metal y Dispersion Scale 1/Abbe 20; luces chicas y brillantes; Photon Caustics; lente macro; film 35 mm o digital full frame. Para el fuego del diamante, el ángulo importa más que el sample count.",
        "<strong>Interior con luz rebotada.</strong> Path Tracing + Path Guiding; luz de ventana chica; samples 128 de training; comparar a igual tiempo. Si hay una cáustica directa, Photon Caustics en vez de guiding.",
        "<strong>Producto con lente real.</strong> Lente Modern 50–100 mm, f/2.8–f/5.6, Condition Clean, CA suave, Film VISION3 250D o digital, Baryta. El flare se decide después del render en Camera Effects."
      ],
      how: [
        "Elegí la receta más cercana a tu escena.",
        "Copiá el método y los ajustes base.",
        "Hacé un render de prueba a 64 samples.",
        "Ajustá una variable por vez: método → material → cámara → color.",
        "Documentá el resultado en tu estado de proyecto."
      ],
      settings: [
        ["Botella", "Photon + Nested", "Paper para etiqueta."],
        ["Joyería", "Photon + Dispersion", "Metal medido."],
        ["Interior", "Guiding", "Luz de ventana."],
        ["Producto", "Lente + Film", "Baryta."]
      ],
      yes: ["Querés un punto de partida probado.", "Tenés que entregar y no querés explorar todo."],
      no: ["No copies una receta sin adaptar la escala de la escena.", "No cambies método y material en el mismo test."],
      recipe: "Regla de oro: un render de prueba por decisión. Si cambiás método, material y cámara a la vez, no vas a saber qué funcionó.",
      images: [{ src: "assets/img/watch.webp", caption: "Reloj entre gotas de agua, render de la galería Reblend. Imagen: reblend.app / George Bigiakis." }],
      related: ["surface", "nested", "photon", "lentes", "film"],
      source: "https://reblend.app/gallery.html",
      tour: 8
    },
    {
      id: "fuentes", cat: "practica", x: 6, y: -58, depth: 120, num: "31",
      title: "Fuentes y créditos", short: "Fuentes",
      tagline: "De dónde sale cada dato.",
      lead: "La guía oficial de Reblend es la fuente primaria. Los detalles de esta build salen del add-on instalado (0.1.203) y de una prueba de registro del motor en Blender 5.3.",
      body: [
        "Textos: <a href='https://reblend.app/guide/' target='_blank' rel='noopener'>reblend.app/guide</a>. Autor y creador: <a href='https://leonidaltman.com/' target='_blank' rel='noopener'>Leonid Altman</a>. Video de Christopher 3D sobre Reblend: <a href='https://www.youtube.com/watch?v=5vzvPZQRfIM' target='_blank' rel='noopener'>YouTube</a>.",
        "Imágenes de referencia: reblend.app (guía y galería), usadas en esta copia local con crédito. Los thumbnails de lentes salen del ZIP del add-on. Esta guía no está afiliada a Reblend; es material de estudio para tu proyecto.",
        "Build verificada: bridge 0.1.203 (30 nov 2026), Blender 5.3.0 Beta, engine id <code>REBLEND</code>. Si tu build cambia, revisá los defaults en la UI antes de confiar en un número."
      ],
      how: [
        "Para instalar: guía oficial > Install and activate.",
        "Para métodos: Methods, Photon Caustics, Bidirectional, Vertex Merging, Path Guiding.",
        "Para materiales: Reblend Surface, Paper, Nested Dielectrics, Volumes, Texture Displacement.",
        "Para cámara: Real lenses, Film.",
        "Para problemas: Known issues."
      ],
      settings: [
        ["Guía oficial", "reblend.app/guide", "Fuente primaria."],
        ["Build", "0.1.203", "30 nov 2026."],
        ["Blender", "5.3.0 Beta", "App propia."],
        ["Engine", "REBLEND", "Verificado en background."]
      ],
      yes: ["Querés citar o ampliar un tema.", "Dudás de un default."],
      no: ["No tomes esta guía como documentación oficial.", "No asumas que una build futura mantiene los mismos defaults."],
      recipe: "Si encontrás una diferencia entre esta guía y tu UI, gana la UI. Anotá build y panel; eso es un buen reporte para el creador y para tu propia memoria.",
      related: ["mapa", "instalar"],
      source: "https://reblend.app/guide/"
    }
  ],

  tourOrder: ["mapa", "instalar", "metodo", "viewport", "espectral", "photon", "bidireccional", "vcm", "surface", "nested", "lentes", "recetas"]
};
