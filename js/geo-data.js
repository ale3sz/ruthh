// Dataset educativo completo de Geografía (Currícula escolar argentina)
window.GEO_DATA = {
  provinces: [
    {
      id: "buenos-aires",
      name: "Buenos Aires",
      short: "BA",
      capital: "La Plata",
      accepted: ["la plata"],
      region: "Centro / Pampeana",
      neighbors: "Entre Ríos, Santa Fe, Córdoba, La Pampa, Río Negro y CABA",
      tip: "¡Ojo, pregunta trampa clásica! La capital de la provincia de Buenos Aires NO es la Ciudad de Buenos Aires, sino La Plata (la ciudad de las diagonales). Es la provincia más grande del país y da al Océano Atlántico."
    },
    {
      id: "caba",
      name: "Ciudad Autónoma de Buenos Aires",
      short: "CABA",
      capital: "Capital Federal (CABA)",
      accepted: ["caba", "ciudad autonoma de buenos aires", "buenos aires", "capital federal"],
      region: "Centro / Pampeana",
      neighbors: "Rodeada por la provincia de Buenos Aires y el Río de la Plata",
      tip: "Es la Capital de la República Argentina y tiene estatus autónomo (no es una provincia, pero cuenta como una de las 24 jurisdicciones). Está sobre la costa del Río de la Plata."
    },
    {
      id: "catamarca",
      name: "Catamarca",
      short: "CT",
      capital: "San Fernando del Valle de Catamarca",
      accepted: ["san fernando del valle de catamarca", "catamarca"],
      region: "Noroeste (NOA)",
      neighbors: "Salta, Tucumán, Santiago del Estero, Córdoba, La Rioja y Chile",
      tip: "Está en el Noroeste, recostada sobre la Cordillera de los Andes, justo debajo de Salta y al oeste de Tucumán. Su capital tiene el nombre más largo del país: San Fernando del Valle de Catamarca."
    },
    {
      id: "chaco",
      name: "Chaco",
      short: "CH",
      capital: "Resistencia",
      accepted: ["resistencia"],
      region: "Nordeste (NEA)",
      neighbors: "Formosa, Corrientes, Santa Fe, Santiago del Estero, Salta y Paraguay",
      tip: "Está en el Nordeste, justo debajo de Formosa y arriba de Santa Fe. Acordate: Chaco → Resistencia (la ciudad de las esculturas)."
    },
    {
      id: "chubut",
      name: "Chubut",
      short: "CB",
      capital: "Rawson",
      accepted: ["rawson"],
      region: "Patagonia",
      neighbors: "Río Negro, Santa Cruz, Océano Atlántico y Chile",
      tip: "Es la provincia patagónica del medio, famosa por Península Valdés (donde se ven las ballenas). ¡Ojo con la capital! No es Comodoro Rivadavia ni Trelew: es Rawson."
    },
    {
      id: "cordoba",
      name: "Córdoba",
      short: "CO",
      capital: "Córdoba",
      accepted: ["cordoba"],
      region: "Centro / Pampeana",
      neighbors: "Catamarca, Santiago del Estero, Santa Fe, Buenos Aires, La Pampa, San Luis y La Rioja",
      tip: "Está justo en el corazón (centro) de Argentina y limita con 7 provincias. Su capital tiene el mismo nombre: Córdoba."
    },
    {
      id: "corrientes",
      name: "Corrientes",
      short: "CR",
      capital: "Corrientes",
      accepted: ["corrientes"],
      region: "Nordeste (NEA)",
      neighbors: "Misiones, Entre Ríos, Santa Fe, Chaco, Paraguay, Brasil y Uruguay",
      tip: "Forma parte de la Mesopotamia (entre los ríos Paraná y Uruguay), justo entre Misiones (arriba) y Entre Ríos (abajo). Su capital se llama igual: Corrientes."
    },
    {
      id: "entre-rios",
      name: "Entre Ríos",
      short: "ER",
      capital: "Paraná",
      accepted: ["parana"],
      region: "Centro / Mesopotamia",
      neighbors: "Corrientes, Santa Fe, Buenos Aires y Uruguay",
      tip: "Está al sur de Corrientes y al norte de Buenos Aires, rodeada por los ríos Paraná y Uruguay. Su capital lleva el nombre de uno de esos ríos: Paraná."
    },
    {
      id: "formosa",
      name: "Formosa",
      short: "FM",
      capital: "Formosa",
      accepted: ["formosa"],
      region: "Nordeste (NEA)",
      neighbors: "Salta, Chaco y Paraguay",
      tip: "Es la provincia del extremo norte del Nordeste, pegada a Paraguay (y cruzada por el Trópico de Capricornio). Su capital se llama igual: Formosa."
    },
    {
      id: "jujuy",
      name: "Jujuy",
      short: "JY",
      capital: "San Salvador de Jujuy",
      accepted: ["san salvador de jujuy", "jujuy"],
      region: "Noroeste (NOA)",
      neighbors: "Salta, Bolivia y Chile",
      tip: "Es la puntita del extremo Noroeste de Argentina, encajada arriba de Salta y pegada a Bolivia. Su capital es San Salvador de Jujuy."
    },
    {
      id: "la-pampa",
      name: "La Pampa",
      short: "LP",
      capital: "Santa Rosa",
      accepted: ["santa rosa"],
      region: "Centro / Pampeana",
      neighbors: "San Luis, Córdoba, Buenos Aires, Río Negro, Neuquén y Mendoza",
      tip: "Tiene forma casi rectangular en el centro-sur, justo al oeste de Buenos Aires y al norte de Río Negro. Su capital es Santa Rosa."
    },
    {
      id: "la-rioja",
      name: "La Rioja",
      short: "LR",
      capital: "La Rioja",
      accepted: ["la rioja"],
      region: "Noroeste / Cuyo",
      neighbors: "Catamarca, Córdoba, San Luis, San Juan y Chile",
      tip: "Está sobre la cordillera, justo entre Catamarca (al norte) y San Juan (al sur). Su capital se llama igual: La Rioja."
    },
    {
      id: "mendoza",
      name: "Mendoza",
      short: "MZ",
      capital: "Mendoza",
      accepted: ["mendoza"],
      region: "Cuyo",
      neighbors: "San Juan, San Luis, La Pampa, Neuquén y Chile",
      tip: "Provincia cordillerana de Cuyo donde está el cerro Aconcagua, debajo de San Juan y arriba de Neuquén. Su capital es Mendoza."
    },
    {
      id: "misiones",
      name: "Misiones",
      short: "MI",
      capital: "Posadas",
      accepted: ["posadas"],
      region: "Nordeste (NEA)",
      neighbors: "Corrientes, Brasil y Paraguay",
      tip: "Es el 'bracito' del extremo Nordeste que se mete entre Brasil y Paraguay (donde están las Cataratas del Iguazú). Su capital es Posadas."
    },
    {
      id: "neuquen",
      name: "Neuquén",
      short: "NQ",
      capital: "Neuquén",
      accepted: ["neuquen"],
      region: "Patagonia",
      neighbors: "Mendoza, La Pampa, Río Negro y Chile",
      tip: "Tiene forma de triángulo pegado a la cordillera, al norte de la Patagonia (entre Mendoza y Río Negro). Su capital se llama igual: Neuquén."
    },
    {
      id: "rio-negro",
      name: "Río Negro",
      short: "RN",
      capital: "Viedma",
      accepted: ["viedma"],
      region: "Patagonia",
      neighbors: "Neuquén, La Pampa, Buenos Aires, Chubut, Océano Atlántico y Chile",
      tip: "Es la primera provincia patagónica de costa a cordillera, justo debajo de La Pampa y Buenos Aires. ¡Ojo! Su capital NO es Bariloche: es Viedma."
    },
    {
      id: "salta",
      name: "Salta",
      short: "SA",
      capital: "Salta",
      accepted: ["salta"],
      region: "Noroeste (NOA)",
      neighbors: "Jujuy, Formosa, Chaco, Santiago del Estero, Tucumán, Catamarca, Chile, Bolivia y Paraguay",
      tip: "Rodea a Jujuy por abajo y por el este, y limita con tres países (Chile, Bolivia y Paraguay). Su capital se llama igual: Salta."
    },
    {
      id: "san-juan",
      name: "San Juan",
      short: "SJ",
      capital: "San Juan",
      accepted: ["san juan"],
      region: "Cuyo",
      neighbors: "La Rioja, San Luis, Mendoza y Chile",
      tip: "Está en Cuyo, recostada sobre los Andes, justo entre La Rioja (al norte) y Mendoza (al sur). Su capital es San Juan."
    },
    {
      id: "san-luis",
      name: "San Luis",
      short: "SL",
      capital: "San Luis",
      accepted: ["san luis"],
      region: "Cuyo",
      neighbors: "La Rioja, Córdoba, La Pampa, Mendoza y San Juan",
      tip: "Es la provincia alargada verticalmente que está justo entre Mendoza (al oeste) y Córdoba (al este). Su capital es San Luis."
    },
    {
      id: "santa-cruz",
      name: "Santa Cruz",
      short: "SC",
      capital: "Río Gallegos",
      accepted: ["rio gallegos"],
      region: "Patagonia",
      neighbors: "Chubut, Océano Atlántico y Chile",
      tip: "Es la gran provincia del sur continental (debajo de Chubut), donde está el glaciar Perito Moreno. Su capital es Río Gallegos."
    },
    {
      id: "santa-fe",
      name: "Santa Fe",
      short: "SF",
      capital: "Santa Fe",
      accepted: ["santa fe", "santa fe de la vera cruz"],
      region: "Centro / Pampeana",
      neighbors: "Chaco, Corrientes, Entre Ríos, Buenos Aires, Córdoba y Santiago del Estero",
      tip: "Tiene forma alargada vertical junto al río Paraná, entre Córdoba y Entre Ríos. ¡Ojo! Su capital es Santa Fe (NO Rosario)."
    },
    {
      id: "santiago-del-estero",
      name: "Santiago del Estero",
      short: "SE",
      capital: "Santiago del Estero",
      accepted: ["santiago del estero"],
      region: "Noroeste (NOA)",
      neighbors: "Salta, Chaco, Santa Fe, Córdoba, Catamarca y Tucumán",
      tip: "Está al norte de Córdoba y al este de Tucumán y Catamarca. Es la 'Madre de Ciudades' y su capital se llama igual: Santiago del Estero."
    },
    {
      id: "tierra-del-fuego",
      name: "Tierra del Fuego",
      short: "TF",
      capital: "Ushuaia",
      accepted: ["ushuaia"],
      region: "Patagonia",
      neighbors: "Estrecho de Magallanes, Océano Atlántico y Chile",
      tip: "Es la provincia insular más austral (al sur de Santa Cruz) e incluye las Islas Malvinas, Islas del Atlántico Sur y el Sector Antártico. Su capital es Ushuaia, la ciudad más austral del mundo."
    },
    {
      id: "tucuman",
      name: "Tucumán",
      short: "TU",
      capital: "San Miguel de Tucumán",
      accepted: ["san miguel de tucuman", "tucuman"],
      region: "Noroeste (NOA)",
      neighbors: "Salta, Santiago del Estero y Catamarca",
      tip: "Es la provincia más pequeña de Argentina (sin contar CABA), en el Noroeste, rodeada por Salta, Catamarca y Santiago del Estero. Su capital es San Miguel de Tucumán."
    }
  ],

  continents: [
    {
      id: "america",
      name: "América",
      hemispheres: "Occidental (Norte y Sur)",
      oceans: "Océano Pacífico al oeste, Océano Atlántico al este y Glacial Ártico al norte",
      tip: "Es el continente largo que va casi de polo a polo en el lado izquierdo (Oeste) del planisferio. En Argentina lo estudiamos como un solo continente dividido en América del Norte, Central y del Sur (donde está Argentina)."
    },
    {
      id: "europa",
      name: "Europa",
      hemispheres: "Norte (mayoritariamente Oriental)",
      oceans: "Océano Atlántico al oeste y Glacial Ártico al norte",
      tip: "Está arriba de África (separada por el Mar Mediterráneo) y a la izquierda de Asia (separada por los Montes Urales). Por aquí pasa el Meridiano de Greenwich (Londres)."
    },
    {
      id: "asia",
      name: "Asia",
      hemispheres: "Norte y Oriental",
      oceans: "Océano Pacífico al este, Océano Índico al sur y Glacial Ártico al norte",
      tip: "Es el continente MÁS GRANDE y más poblado del planeta. Ocupa casi toda la mitad superior derecha del planisferio, al este de Europa."
    },
    {
      id: "africa",
      name: "África",
      hemispheres: "Los 4 hemisferios (Norte, Sur, Este y Oeste)",
      oceans: "Océano Atlántico al oeste y Océano Índico al este",
      tip: "Está justo en el centro del planisferio, debajo de Europa. Dato clave de examen: ¡es el único continente atravesado por el Ecuador, el Meridiano de Greenwich y ambos Trópicos!"
    },
    {
      id: "oceania",
      name: "Oceanía",
      hemispheres: "Sur y Oriental",
      oceans: "Océano Pacífico y Océano Índico",
      tip: "Es el continente más pequeño, formado por Australia, Nueva Zelanda y miles de islas en el rincón inferior derecho del planisferio."
    },
    {
      id: "antartida",
      name: "Antártida",
      hemispheres: "Sur (Occidental y Oriental)",
      oceans: "Rodeada por el Océano Glacial Antártico",
      tip: "Es el continente helado que ocupa toda la franja inferior del planisferio, alrededor del Polo Sur. Está cruzado por el Círculo Polar Antártico."
    }
  ],

  oceans: [
    {
      id: "pacifico",
      name: "Océano Pacífico",
      boxes: [
        { x: 0, y: 78, w: 185, h: 350, lx: 88, ly: 265 },
        { x: 865, y: 78, w: 135, h: 350, lx: 942, ly: 225 }
      ],
      tip: "Es el océano MÁS GRANDE y profundo de la Tierra. Como el planeta es redondo, en el planisferio aparece dividido en los dos bordes: al oeste de América y al este de Asia y Oceanía."
    },
    {
      id: "atlantico",
      name: "Océano Atlántico",
      boxes: [
        { x: 315, y: 78, w: 170, h: 350, lx: 400, ly: 270 }
      ],
      tip: "Está entre América (al oeste) y Europa y África (al este). ¡Es el océano que baña toda la costa este de Argentina!"
    },
    {
      id: "indico",
      name: "Océano Índico",
      boxes: [
        { x: 585, y: 215, w: 235, h: 210, lx: 695, ly: 325 }
      ],
      tip: "Está casi totalmente en el Hemisferio Sur, encajado debajo de Asia (India), al este de África y al oeste de Australia (Oceanía)."
    },
    {
      id: "artico",
      name: "Océano Glacial Ártico",
      boxes: [
        { x: 0, y: 0, w: 1000, h: 78, lx: 500, ly: 36 }
      ],
      tip: "Es el océano más pequeño y está arriba de todo en el planisferio, rodeando el Polo Norte (al norte de América, Europa y Asia)."
    },
    {
      id: "antartico",
      name: "Océano Glacial Antártico",
      boxes: [
        { x: 0, y: 425, w: 1000, h: 40, lx: 500, ly: 446 }
      ],
      tip: "También llamado Océano Austral. Es la franja de aguas frías que rodea por completo al continente de la Antártida en la parte inferior del planisferio."
    }
  ],

  imaginaryLines: [
    {
      id: "ecuador",
      name: "Línea del Ecuador",
      kind: "Paralelo principal",
      degrees: "0° de latitud",
      divides: "Hemisferio Norte y Hemisferio Sur",
      tip: "Es la línea horizontal central (0°) que parte a la Tierra en dos mitades iguales: Hemisferio Norte (arriba) y Hemisferio Sur (abajo). Pasa por el norte de América del Sur y el centro de África."
    },
    {
      id: "greenwich",
      name: "Meridiano de Greenwich",
      kind: "Meridiano de origen",
      degrees: "0° de longitud",
      divides: "Hemisferio Occidental (Oeste) y Hemisferio Oriental (Este)",
      tip: "Es la línea vertical central (0°) que pasa por Londres (Reino Unido) y el oeste de África. Divide al mundo en Oeste (Occidental, donde está América) y Este (Oriental)."
    },
    {
      id: "tropico-cancer",
      name: "Trópico de Cáncer",
      kind: "Paralelo",
      degrees: "23° 27' Norte",
      divides: "Límite norte de la zona cálida (intertropical)",
      tip: "Está ARRIBA del Ecuador (Hemisferio Norte). Pasa por México, el desierto del Sahara y la India. Truco: 'Cáncer' tiene menos letras y va arriba; 'Capricornio' es más largo y va abajo."
    },
    {
      id: "tropico-capricornio",
      name: "Trópico de Capricornio",
      kind: "Paralelo",
      degrees: "23° 27' Sur",
      divides: "Límite sur de la zona cálida (intertropical)",
      tip: "Está ABAJO del Ecuador (Hemisferio Sur). ¡Dato clave! Pasa por el norte de Argentina (Jujuy, Salta y Formosa), el sur de África y Australia."
    },
    {
      id: "circulo-polar-artico",
      name: "Círculo Polar Ártico",
      kind: "Paralelo",
      degrees: "66° 33' Norte",
      divides: "Inicio de la zona fría del Norte",
      tip: "Es el paralelo que está bien arriba, cerca del Polo Norte y del Océano Glacial Ártico. Pasa por Alaska, Canadá, Groenlandia, Escandinavia y Rusia."
    },
    {
      id: "circulo-polar-antartico",
      name: "Círculo Polar Antártico",
      kind: "Paralelo",
      degrees: "66° 33' Sur",
      divides: "Inicio de la zona fría del Sur",
      tip: "Es el paralelo que está bien abajo, rozando las costas de la Antártida y el Océano Glacial Antártico."
    },
    {
      id: "antimeridiano",
      name: "Antimeridiano (Línea de Cambio de Fecha)",
      kind: "Meridiano opuesto a Greenwich",
      degrees: "180° de longitud",
      divides: "Marca el cambio de día/fecha en el planeta",
      tip: "Está exactamente del lado opuesto al Meridiano de Greenwich (180°), por eso en el planisferio aparece en los dos bordes verticales (izquierdo y derecho), atravesando el Océano Pacífico."
    }
  ],

  trivia: [
    // Líneas imaginarias y hemisferios
    {
      id: "t-hemisferios-arg",
      topic: "Líneas Imaginarias",
      q: "¿En qué hemisferios se encuentra ubicada Argentina?",
      options: ["Hemisferio Sur y Occidental", "Hemisferio Sur y Oriental", "Hemisferio Norte y Occidental", "Hemisferio Norte y Oriental"],
      answer: 0,
      explanation: "Argentina está al sur de la Línea del Ecuador (Hemisferio Sur) y al oeste del Meridiano de Greenwich (Hemisferio Occidental)."
    },
    {
      id: "t-ecuador-divide",
      topic: "Líneas Imaginarias",
      q: "¿En qué dos hemisferios divide a la Tierra la Línea del Ecuador?",
      options: ["Hemisferio Norte y Hemisferio Sur", "Hemisferio Oriental y Hemisferio Occidental", "Hemisferio Boreal y Hemisferio Oriental", "Hemisferio Oeste y Hemisferio Sur"],
      answer: 0,
      explanation: "El Ecuador es el paralelo 0° (horizontal) y divide al planeta en Hemisferio Norte (Boreal) y Hemisferio Sur (Austral)."
    },
    {
      id: "t-greenwich-divide",
      topic: "Líneas Imaginarias",
      q: "¿Qué divide el Meridiano de Greenwich (0°)?",
      options: ["Hemisferio Occidental (Oeste) y Hemisferio Oriental (Este)", "Hemisferio Norte y Hemisferio Sur", "La zona cálida de la zona fría", "América de Europa"],
      answer: 0,
      explanation: "El Meridiano de Greenwich es la línea vertical de 0° de longitud que divide la Tierra en Este (Oriental) y Oeste (Occidental)."
    },
    {
      id: "t-tropico-arg",
      topic: "Líneas Imaginarias",
      q: "¿Qué trópico atraviesa el norte de la República Argentina?",
      options: ["Trópico de Capricornio (23° 27' S)", "Trópico de Cáncer (23° 27' N)", "Línea del Ecuador (0°)", "Círculo Polar Antártico (66° 33' S)"],
      answer: 0,
      explanation: "El Trópico de Capricornio está en el Hemisferio Sur (23° 27' S) y cruza las provincias argentinas de Jujuy, Salta y Formosa."
    },
    {
      id: "t-latitud-longitud",
      topic: "Líneas Imaginarias",
      q: "¿Con qué líneas imaginarias se mide la LATITUD?",
      options: ["Con los paralelos (distancia al Ecuador)", "Con los meridianos (distancia a Greenwich)", "Solo con el Antimeridiano", "Con los océanos"],
      answer: 0,
      explanation: "La latitud es la distancia en grados desde cualquier punto hasta el Ecuador (de 0° a 90° Norte o Sur), y se mide usando los paralelos."
    },
    {
      id: "t-longitud",
      topic: "Líneas Imaginarias",
      q: "¿Con qué líneas imaginarias se mide la LONGITUD?",
      options: ["Con los meridianos (distancia al Meridiano de Greenwich)", "Con los paralelos (distancia al Ecuador)", "Solo con los trópicos", "Con los círculos polares"],
      answer: 0,
      explanation: "La longitud es la distancia en grados desde cualquier punto hasta el Meridiano de Greenwich (de 0° a 180° Este u Oeste), usando los meridianos."
    },
    {
      id: "t-antimeridiano",
      topic: "Líneas Imaginarias",
      q: "¿Para qué sirve el Antimeridiano (180°)?",
      options: ["Es la Línea Internacional de Cambio de Fecha", "Divide el Hemisferio Norte del Sur", "Marca el inicio del verano en Argentina", "Separa Europa de Asia"],
      answer: 0,
      explanation: "El Antimeridiano (180° de longitud) es la continuación opuesta de Greenwich y sirve como referencia para la Línea Internacional de Cambio de Fecha."
    },
    {
      id: "t-circulos-polares",
      topic: "Líneas Imaginarias",
      q: "¿A qué latitud se encuentran los Círculos Polares (Ártico y Antártico)?",
      options: ["66° 33' (Norte y Sur)", "23° 27' (Norte y Sur)", "0°", "90° (Norte y Sur)"],
      answer: 0,
      explanation: "Los Trópicos están a 23° 27', los Círculos Polares a 66° 33' y los Polos a 90°."
    },
    // Continentes y Océanos
    {
      id: "t-oceano-arg",
      topic: "Océanos",
      q: "¿Qué océano baña las costas de la República Argentina?",
      options: ["Océano Atlántico", "Océano Pacífico", "Océano Índico", "Océano Glacial Ártico"],
      answer: 0,
      explanation: "Toda la costa este de Argentina (el Mar Argentino) pertenece al Océano Atlántico."
    },
    {
      id: "t-oceano-grande",
      topic: "Océanos",
      q: "¿Cuál es el océano más grande y profundo del planeta?",
      options: ["Océano Pacífico", "Océano Atlántico", "Océano Índico", "Océano Glacial Antártico"],
      answer: 0,
      explanation: "El Océano Pacífico cubre casi un tercio de toda la superficie terrestre y separa América de Asia y Oceanía."
    },
    {
      id: "t-oceano-separa-am-eu",
      topic: "Océanos",
      q: "¿Qué océano separa América de Europa y África?",
      options: ["Océano Atlántico", "Océano Pacífico", "Océano Índico", "Océano Glacial Ártico"],
      answer: 0,
      explanation: "El Océano Atlántico se extiende de norte a sur entre América (al oeste) y Europa/África (al este)."
    },
    {
      id: "t-continente-grande",
      topic: "Continentes",
      q: "¿Cuál es el continente más grande en superficie y población?",
      options: ["Asia", "América", "África", "Europa"],
      answer: 0,
      explanation: "Asia es el continente más extenso (unos 44 millones de km²) y el más poblado del mundo."
    },
    {
      id: "t-continente-chico",
      topic: "Continentes",
      q: "¿Cuál es el continente más pequeño del planeta?",
      options: ["Oceanía", "Europa", "Antártida", "África"],
      answer: 0,
      explanation: "Oceanía es el continente de menor superficie terrestre, integrado por Australia, Nueva Zelanda y las islas del Pacífico."
    },
    {
      id: "t-continente-4hem",
      topic: "Continentes",
      q: "¿Qué continente tiene tierras en los cuatro hemisferios (Norte, Sur, Este y Oeste)?",
      options: ["África", "Europa", "Oceanía", "Asia"],
      answer: 0,
      explanation: "África es atravesada tanto por el Ecuador (Norte/Sur) como por el Meridiano de Greenwich (Este/Oeste)."
    },
    // Provincias y Capitales trampa
    {
      id: "t-cap-bsas",
      topic: "Capitales",
      q: "¿Cuál es la capital de la provincia de Buenos Aires?",
      options: ["La Plata", "Ciudad Autónoma de Buenos Aires", "Mar del Plata", "Bahía Blanca"],
      answer: 0,
      explanation: "¡Clásica de examen! La capital de la provincia de Buenos Aires es La Plata. CABA es la capital del país."
    },
    {
      id: "t-cap-chubut",
      topic: "Capitales",
      q: "¿Cuál es la capital de Chubut?",
      options: ["Rawson", "Comodoro Rivadavia", "Puerto Madryn", "Trelew"],
      answer: 0,
      explanation: "Aunque Comodoro Rivadavia y Trelew son más grandes, la capital provincial de Chubut es Rawson."
    },
    {
      id: "t-cap-rionegro",
      topic: "Capitales",
      q: "¿Cuál es la capital de Río Negro?",
      options: ["Viedma", "San Carlos de Bariloche", "General Roca", "Cipolletti"],
      answer: 0,
      explanation: "Bariloche es la ciudad turística más famosa, pero la capital de Río Negro es Viedma, sobre el río Negro cerca del mar."
    },
    {
      id: "t-cap-santafe",
      topic: "Capitales",
      q: "¿Cuál es la capital de Santa Fe?",
      options: ["Santa Fe", "Rosario", "Rafaela", "Venado Tuerto"],
      answer: 0,
      explanation: "Rosario es la ciudad más poblada, pero la capital de la provincia es Santa Fe (Santa Fe de la Vera Cruz)."
    },
    {
      id: "t-cap-tdf",
      topic: "Capitales",
      q: "¿Cuál es la capital de Tierra del Fuego?",
      options: ["Ushuaia", "Río Grande", "Río Gallegos", "Tolhuin"],
      answer: 0,
      explanation: "Ushuaia es la capital de Tierra del Fuego y es conocida como la ciudad más austral del mundo. (Río Gallegos es la capital de Santa Cruz)."
    },
    {
      id: "t-prov-mas-chica",
      topic: "Provincias",
      q: "¿Cuál es la provincia más pequeña en superficie de Argentina (sin contar CABA)?",
      options: ["Tucumán", "Misiones", "Jujuy", "Tierra del Fuego"],
      answer: 0,
      explanation: "Tucumán, en el Noroeste, es la provincia de menor superficie de Argentina. Su capital es San Miguel de Tucumán."
    },
    // Bonus Ciencia Geográfica (del pizarrón)
    {
      id: "t-ciencia-objeto",
      topic: "Ciencia Geográfica",
      q: "¿Cuál es el objeto de estudio de la Geografía como ciencia?",
      options: ["El espacio geográfico", "Solo los mapas políticos", "Únicamente el clima y los volcanes", "La historia antigua"],
      answer: 0,
      explanation: "La Geografía estudia el ESPACIO GEOGRÁFICO: el espacio donde la sociedad y la naturaleza interactúan y se transforman mutuamente."
    },
    {
      id: "t-ciencia-rel",
      topic: "Ciencia Geográfica",
      q: "¿Por qué la Geografía se relaciona con otras ciencias (Historia, Economía, Biología, Sociología)?",
      options: [
        "Porque el espacio geográfico es complejo y combina aspectos naturales y sociales",
        "Porque no tiene objeto de estudio propio",
        "Solo para dibujar mapas más coloridos",
        "Porque únicamente estudia la economía"
      ],
      answer: 0,
      explanation: "El espacio geográfico incluye elementos naturales (relieve, clima, biomas) y sociales (población, economía, política), por eso la Geografía trabaja de manera interdisciplinaria."
    }
  ]
};
