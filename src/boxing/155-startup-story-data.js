  // INICIO DE JUEGO, Inicio_fin_PunchHub_V2.docx, table 1.
  // Merged cells are common; left = male, right = female.
  // Preserve spelling, case, punctuation and whitespace while splitting long Word rows into
  // shorter cinematic frames. Concatenating frames with the same sourceRow reproduces the
  // source cell byte-for-byte. Stable IDs are intended for later video synchronization.
  const STARTUP_STORY_REVISION = 'opening-v1';
  const STARTUP_STORY_FRAMES = Object.freeze(([
  {
    "id": "opening.fate",
    "sourceRow": 1,
    "minMs": 3000,
    "text": "Has tenido un destino terrible, ¿no es cierto?"
  },
  {
    "id": "opening.unexpected-meeting",
    "sourceRow": 2,
    "minMs": 3000,
    "text": "No, no es necesario que me veas así...\n\nYo tampoco esperaba encontrarte aquí."
  },
  {
    "id": "opening.search",
    "sourceRow": 3,
    "minMs": 3000,
    "text": "Estaba buscando a alguien más, ¿sabes?\n\nAlguien a quien debía acompañar."
  },
  {
    "id": "opening.lost-trail",
    "sourceRow": 4,
    "minMs": 3000,
    "text": "Pero el camino era especialmente hermoso ese día.\n\nMe distraje un momento... apenas un momento.\n\n"
  },
  {
    "id": "opening.lost-trail-found",
    "sourceRow": 4,
    "minMs": 3000,
    "text": "Cuando volví a mirar, había perdido su rastro.\n\nY entonces te encontré a ti."
  },
  {
    "id": "opening.different-path",
    "sourceRow": 5,
    "minMs": 3000,
    "text": "Sucede más de lo que imaginas.\n\nA veces uno toma un camino pensando que sabe exactamente adónde lleva... y termina encontrando algo completamente distinto.\n\nAunque supongo que yo debería ser el último en sorprenderme por ese tipo de cosas. A fin de cuentas, todos sirven."
  },
  {
    "id": "opening.identity-pause",
    "sourceRow": 6,
    "minMs": 3000,
    "text": "...\n\n"
  },
  {
    "id": "opening.identity-question",
    "sourceRow": 6,
    "minMs": 3000,
    "text": "Pero mírame.\n\nHablando y hablando, y ni siquiera sé cómo llamarte.\n\n"
  },
  {
    "id": "opening.identity-ask",
    "sourceRow": 6,
    "minMs": 3000,
    "text": "¿Cuál es tu nombre?\n\n"
  },
  {
    "id": "opening.identity-name",
    "sourceRow": 6,
    "minMs": 3000,
    "requiresProfile": true,
    "text": "{Nombre}..."
  },
  {
    "id": "opening.name-memory",
    "sourceRow": 7,
    "minMs": 3000,
    "variants": {
      "male": "Qué curioso.\n\nEse nombre me trae el recuerdo de voces jóvenes perdiéndose entre los árboles.\n\n",
      "female": "Qué curioso.\n\nEse nombre me hace pensar en hojas cubiertas de líneas.\n\n"
    }
  },
  {
    "id": "opening.name-memory-details",
    "sourceRow": 7,
    "minMs": 3000,
    "variants": {
      "male": "Reuniones que parecían eternas.\nCaminos por recorrer.\n",
      "female": "Espacios vacíos que alguien mira durante horas hasta imaginar algo donde antes no había nada.\n\nLugares que todavía no existen.\n\n"
    }
  },
  {
    "id": "opening.name-memory-afterimage",
    "sourceRow": 7,
    "minMs": 3000,
    "variants": {
      "male": "Un último año que todavía parecía larguísimo.\n",
      "female": "Supongo que hay personas con cierta habilidad para mirar el mundo y pensar:\n\n“Esto podría ser distinto.”"
    }
  },
  {
    "id": "opening.time",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Dime, {Nombre}...\n\n¿Alguna vez has pensado en lo extraño que es el tiempo?\n\n"
  },
  {
    "id": "opening.time-abundance",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "La gente habla de él como si tuviera muchísimo.\n\n"
  },
  {
    "id": "opening.time-plans",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Mañana lo hago.\n\nEl próximo año voy.\n\nCuando termine esto comienzo aquello.\n\n"
  },
  {
    "id": "opening.time-someday",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Algún día.\n\nMe gusta especialmente esa última.\n\n"
  },
  {
    "id": "opening.time-someday-echo",
    "autoAdvanceMs": 3000,
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Algún día...\n\n"
  },
  {
    "id": "opening.time-precious",
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Es una expresión preciosa.\n\nCabe una vida entera dentro de dos palabras.\n\n"
  },
  {
    "id": "opening.time-yet",
    "autoAdvanceMs": 3000,
    "sourceRow": 8,
    "minMs": 3000,
    "text": "Y, sin embargo..."
  },
  {
    "id": "opening.destinations-pause",
    "sourceRow": 9,
    "minMs": 3000,
    "text": "...\n\n"
  },
  {
    "id": "opening.destinations-observe",
    "sourceRow": 9,
    "minMs": 3000,
    "text": "Perdona.\n\nA veces observo demasiado a las personas.\n\n"
  },
  {
    "id": "opening.destinations-crossings",
    "sourceRow": 9,
    "minMs": 3000,
    "text": "Es inevitable cuando uno pasa tanto tiempo cruzándose con ellas.\n\nTodos tienen algún lugar al que quieren llegar.\n\n"
  },
  {
    "id": "opening.destinations-wants",
    "sourceRow": 9,
    "minMs": 3000,
    "text": "Algo que quieren construir.\n\nAlguien a quien quieren volver a ver."
  },
  {
    "id": "opening.unfinished-paths",
    "sourceRow": 10,
    "minMs": 3000,
    "variants": {
      "male": "Es curioso.\n\nHay quienes consiguen atravesar fronteras y aun así dejan todo un mundo pendiente justo donde comenzaron.\n\n",
      "female": "Es curioso.\n\nTantas ciudades.\n\n"
    }
  },
  {
    "id": "opening.unfinished-paths-list",
    "sourceRow": 10,
    "minMs": 3000,
    "variants": {
      "male": "Personas.\n\nPromesas.\n\n",
      "female": "Tantos caminos.\n\nTantas cosas que ver por primera vez.\n\n"
    }
  },
  {
    "id": "opening.unfinished-paths-time",
    "sourceRow": 10,
    "minMs": 3000,
    "variants": {
      "male": "Otro camino.\n\nParecen cosas pequeñas cuando uno cree que habrá cientos más.",
      "female": "Aunque supongo que nunca tuviste demasiada prisa.\n\nCuando uno tiene una vida completa por delante, no existe razón para tenerla."
    }
  },
  {
    "id": "opening.last-time",
    "sourceRow": 11,
    "minMs": 3000,
    "text": "Ese es el problema del tiempo.\n\nNunca avisa cuándo algo será la última vez.\n\n"
  },
  {
    "id": "opening.last-time-examples",
    "sourceRow": 11,
    "minMs": 3000,
    "text": "La última conversación.\n\nLa última mañana.\n\nLa última vez que sales de casa pensando que regresarás unas horas después."
  },
  {
    "id": "opening.fragility",
    "sourceRow": 12,
    "minMs": 3000,
    "variants": {
      "male": "A veces basta con estar en el lugar equivocado.\n\nUna noche cualquiera.\n\n",
      "female": "Algunos días simplemente son extraños.\n\nUna rutina que, por casualidad, cambió.\n\n"
    }
  },
  {
    "id": "opening.fragility-reminder",
    "autoAdvanceMs": 3000,
    "sourceRow": 12,
    "minMs": 3000,
    "variants": {
      "male": "Un camino conocido.\n\ny recordamos lo efímeros que somos.",
      "female": "Y durante unos segundos...\n\nrecordamos lo pequeños que somos."
    }
  },
  {
    "id": "opening.possibility-pause",
    "sourceRow": 13,
    "minMs": 3000,
    "text": "...\n\n"
  },
  {
    "id": "opening.possibility-apology",
    "sourceRow": 13,
    "minMs": 3000,
    "text": "Otra vez estoy haciendo eso.\n\nPerdona.\n\n"
  },
  {
    "id": "opening.possibility-thought",
    "sourceRow": 13,
    "minMs": 3000,
    "text": "A veces olvido quién soy y lo que digo.\n\nAunque...\n\nahora que lo pienso...\n\n"
  },
  {
    "id": "opening.possibility-offer",
    "sourceRow": 13,
    "minMs": 3000,
    "text": "quizás encontrarte no haya sido una pérdida de tiempo.\n\nQuizás podamos hacer algo."
  },
  {
    "id": "opening.a-while",
    "sourceRow": 14,
    "minMs": 5000,
    "autoAdvanceMs": 5000,
    "text": "Nada demasiado importante, claro.\n\n"
  },
  {
    "id": "opening.a-while-only",
    "sourceRow": 14,
    "minMs": 5000,
    "autoAdvanceMs": 5000,
    "text": "quizás podamos cambiar las cosas durante un rato.\n\nSólo un rato."
  },
  {
    "id": "opening.dream",
    "sourceRow": 15,
    "minMs": 5000,
    "autoAdvanceMs": 5000,
    "text": "¿qué daño podría hacer un sueño?"
  }
]).map((frame) => {
    if (frame.variants) Object.freeze(frame.variants);
    return Object.freeze(frame);
  }));
