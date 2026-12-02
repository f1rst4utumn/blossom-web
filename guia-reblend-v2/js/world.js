/* El Reino de Reblend — geografía, misiones y ruta.
   Las coordenadas están en el sistema del mapa SVG (1000 × 700, y hacia abajo). */
window.WORLD = {
  title: "El Reino de Reblend",
  subtitle: "Mapa de las Artes de la Luz",
  sea: "Mar de los Espejos",
  regions: [
    {
      id: "cimientos", name: "Puerto de los Cimientos", short: "Cimientos",
      color: "#4f6b58", x: 245, y: 630, icon: "anchor",
      label: "PUERTO DE LOS CIMIENTOS", labelX: 210, labelY: 640, rotate: -2,
      blurb: "Donde atraca todo viajero: instalar, elegir método y aprender a mirar el viewport."
    },
    {
      id: "luz", name: "Reino del Sol", short: "Luz",
      color: "#b0832f", x: 372, y: 244, icon: "sun",
      label: "REINO DEL SOL", labelX: 360, labelY: 205, rotate: 0,
      blurb: "Praderas de espectros, desfiladeros de caústicas y el templo de la luz espectral."
    },
    {
      id: "camara", name: "Torre del Ojo", short: "Cámara",
      color: "#9b3f2b", x: 706, y: 178, icon: "eye",
      label: "TORRE DEL OJO", labelX: 742, labelY: 165, rotate: 1,
      blurb: "Observatorio de lentes reales, película y color. Desde aquí se elige cómo mirar."
    },
    {
      id: "materia", name: "Bosque de Cristal", short: "Materia",
      color: "#3e6570", x: 700, y: 448, icon: "crystal",
      label: "BOSQUE DE CRISTAL", labelX: 628, labelY: 445, rotate: -1,
      blurb: "Árboles de vidrio, lagos anidados y un gremio que mide cada metal."
    },
    {
      id: "escena", name: "Ruinas de la Escena", short: "Escena",
      color: "#6b5a7a", x: 878, y: 294, icon: "castle",
      label: "RUINAS DE LA ESCENA", labelX: 856, labelY: 500, rotate: 2,
      blurb: "Un castillo cortado en vivo, un portal de Octane y un bestiario de fallos."
    },
    {
      id: "practica", name: "Campamento de la Práctica", short: "Práctica",
      color: "#6b6b3f", x: 500, y: 585, icon: "tent",
      label: "CAMPAMENTO DE LA PRÁCTICA", labelX: 480, labelY: 686, rotate: 0,
      blurb: "Fogata, recetas y comparaciones honestas. El lugar donde el mapa se vuelve trabajo."
    }
  ],

  places: {
    mapa:        { x: 228, y: 540, name: "El primer trazo", giver: "Cartógrafo Elio", difficulty: 1, reward: "Brújula de aprendiz", stage: 1 },
    instalar:    { x: 160, y: 585, name: "Abrir la puerta del taller", giver: "Maestra Vela", difficulty: 1, reward: "Llave del taller", stage: 2 },
    metodo:      { x: 270, y: 600, name: "Elegir el camino de la luz", giver: "Hermana Bruma", difficulty: 2, reward: "Mapa de dos senderos", stage: 3 },
    viewport:    { x: 310, y: 530, name: "El vigía impaciente", giver: "Vigía Ordo", difficulty: 2, reward: "Catalejo de actualización", stage: 4 },

    espectral:   { x: 360, y: 330, name: "El prisma que canta", giver: "Cantor Iris", difficulty: 2, reward: "Gema espectral", stage: 5 },
    espectros:   { x: 300, y: 290, name: "Las lámparas olvidadas", giver: "Farolera Nix", difficulty: 2, reward: "Frasco de espectros", stage: null },
    unidades:    { x: 290, y: 370, name: "La balanza del gremio", giver: "Tasador Lumen", difficulty: 3, reward: "Anillo de unidades", stage: null },
    dispersion:  { x: 430, y: 250, name: "El fuego del diamante", giver: "Joyera Abbe", difficulty: 3, reward: "Diamante de Abbe", stage: null },
    difraccion:  { x: 480, y: 210, name: "Los surcos del arcoíris", giver: "Escriba Prisma", difficulty: 3, reward: "Disco de surcos", stage: null },
    fluorescencia:{ x: 420, y: 300, name: "La tinta que brilla", giver: "Alquimista Vía", difficulty: 3, reward: "Frasco fluorescente", stage: null },
    photon:      { x: 390, y: 370, name: "La sombra que ilumina", giver: "Fotón, el errante", difficulty: 4, reward: "Insignia del fotón", stage: 6 },
    casters:     { x: 450, y: 390, name: "Los faros del gremio", giver: "Farero Cael", difficulty: 3, reward: "Sello de casters", stage: null },
    bidireccional:{ x: 330, y: 410, name: "El camino de ida y vuelta", giver: "Mensajera Ida", difficulty: 4, reward: "Doble antorcha", stage: 7 },
    vcm:         { x: 370, y: 445, name: "El fondo de la piscina", giver: "Buzo Mergul", difficulty: 4, reward: "Anillo de mercurio", stage: 8 },
    guiding:     { x: 455, y: 455, name: "El susurro de los pasillos", giver: "Guía Sombra", difficulty: 4, reward: "Brújula de guía", stage: null },

    lentes:      { x: 730, y: 230, name: "El ojo de cristal", giver: "Óptico Lens", difficulty: 3, reward: "Lente del vigía", stage: 11 },
    film:        { x: 790, y: 270, name: "La piel del recuerdo", giver: "Archivera Koda", difficulty: 3, reward: "Rollo de plata", stage: null },
    baryta:      { x: 750, y: 310, name: "El color del alba", giver: "Pintora Baryta", difficulty: 2, reward: "Sello Baryta", stage: null },

    surface:     { x: 600, y: 470, name: "La piel de las cosas", giver: "Artesana Open", difficulty: 4, reward: "Martillo OpenPBR", stage: 9 },
    medidos:     { x: 660, y: 510, name: "El catálogo de metales", giver: "Fundidor Cobre", difficulty: 3, reward: "Lingote medido", stage: null },
    paper:       { x: 505, y: 452, name: "La carta translúcida", giver: "Copista Papel", difficulty: 3, reward: "Papel de dos caras", stage: null },
    nested:      { x: 610, y: 560, name: "El vaso que no se rompe", giver: "Copera Nesta", difficulty: 4, reward: "Cáliz anidado", stage: 10 },
    volumenes:   { x: 690, y: 580, name: "La niebla que recuerda", giver: "Bruja Haze", difficulty: 4, reward: "Frasco de niebla", stage: null },
    points:      { x: 710, y: 530, name: "El enjambre de luciérnagas", giver: "Pastora Puntos", difficulty: 4, reward: "Tarro de puntos", stage: null },
    displacement:{ x: 665, y: 455, name: "La piedra que respira", giver: "Cantero Dicing", difficulty: 3, reward: "Cincel de textura", stage: null },
    library:     { x: 760, y: 480, name: "El almacén del gremio", giver: "Guardiana Asset", difficulty: 2, reward: "Llave del almacén", stage: null },

    cutaways:    { x: 850, y: 380, name: "El castillo abierto", giver: "Arquitecta Corte", difficulty: 3, reward: "Plano del castillo", stage: null },
    octane:      { x: 900, y: 330, name: "El portal de Octane", giver: "Portero Kernel", difficulty: 4, reward: "Llave del portal", stage: null },
    problemas:   { x: 880, y: 440, name: "El bestiario de fallos", giver: "Cazadora Log", difficulty: 3, reward: "Bestiario del gremio", stage: null },

    rendimiento: { x: 520, y: 615, name: "La carrera de los segundos", giver: "Cronista Tiempo", difficulty: 4, reward: "Reloj de arena", stage: null },
    recetas:     { x: 450, y: 640, name: "El libro de recetas", giver: "Cocinera Ruta", difficulty: 3, reward: "Recetario del gremio", stage: 12 },
    fuentes:     { x: 555, y: 650, name: "Las crónicas del reino", giver: "Cronista Mayor", difficulty: 1, reward: "Pluma del cronista", stage: null }
  },

  ranks: [
    { at: 0, name: "Aprendiz", numeral: "I" },
    { at: 6, name: "Iniciado", numeral: "II" },
    { at: 12, name: "Maestro de luz", numeral: "III" },
    { at: 20, name: "Archimago", numeral: "IV" },
    { at: 28, name: "Leyenda del reino", numeral: "V" }
  ],

  route: ["mapa", "instalar", "metodo", "viewport", "espectral", "photon", "bidireccional", "vcm", "surface", "nested", "lentes", "recetas"]
};
