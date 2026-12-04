/**
 * Hardboiled — constantes y tablas del manual.
 * Todas las tablas usan el formato [umbral, valor]: se toma la primera fila
 * cuyo umbral sea mayor o igual que el valor consultado.
 */

export const SYSTEM_ID = "hardboiled";
export const PATH = `systems/${SYSTEM_ID}`;

export const HB = {};

/* -------------------------------------------- */
/*  Atributos                                    */
/* -------------------------------------------- */

HB.atributos = {
  vigor: { label: "Vigor", abbr: "VIG", hint: "Fortaleza, resistencia, constitución" },
  destreza: { label: "Destreza", abbr: "DES", hint: "Agilidad, reflejos, iniciativa" },
  perspicacia: { label: "Perspicacia", abbr: "PER", hint: "Ingenio, discernimiento, razonamiento" },
  carisma: { label: "Carisma", abbr: "CAR", hint: "Presencia, magnetismo, persuasión" },
  suerte: { label: "Suerte", abbr: "SUE", hint: "La última oportunidad del héroe" }
};

/* -------------------------------------------- */
/*  Habilidades                                  */
/* -------------------------------------------- */

/**
 * fisica: sufre la penalización de "gravemente herido" (-20%).
 * social: Liderazgo, Negociar, Persuasión y Presencia (conflictos sociales y bonificador de Carisma).
 * atributo: atributo sugerido cuando se intenta sin poseer la Habilidad.
 */
HB.habilidades = {
  cienciaNatural: { label: "Ciencia Natural", atributo: "perspicacia" },
  conducir: { label: "Conducir", atributo: "destreza", fisica: true },
  conocimientoAcademico: { label: "Conocimiento Académico", atributo: "perspicacia" },
  disfraz: { label: "Disfraz", atributo: "carisma" },
  disparar: { label: "Disparar", atributo: "destreza", fisica: true },
  explosivos: { label: "Explosivos", atributo: "perspicacia" },
  humanidades: { label: "Humanidades", atributo: "perspicacia" },
  hurtar: { label: "Hurtar", atributo: "destreza", fisica: true },
  infiltracion: { label: "Infiltración", atributo: "destreza", fisica: true },
  juego: { label: "Juego", atributo: "perspicacia" },
  liderazgo: { label: "Liderazgo", atributo: "carisma", social: true },
  mantenimiento: { label: "Mantenimiento", atributo: "perspicacia" },
  montar: { label: "Montar", atributo: "destreza", fisica: true },
  negociar: { label: "Negociar", atributo: "carisma", social: true },
  ocultar: { label: "Ocultar", atributo: "destreza" },
  pelear: { label: "Pelear", atributo: "destreza", fisica: true },
  percepcion: { label: "Percepción", atributo: "perspicacia" },
  persuasion: { label: "Persuasión", atributo: "carisma", social: true },
  pilotar: { label: "Pilotar", atributo: "destreza", fisica: true },
  preparacion: { label: "Preparación", atributo: "perspicacia" },
  presencia: { label: "Presencia", atributo: "carisma", social: true },
  primerosAuxilios: { label: "Primeros Auxilios", atributo: "perspicacia" },
  supervivencia: { label: "Supervivencia", atributo: "vigor", fisica: true },
  vigilancia: { label: "Vigilancia", atributo: "perspicacia" }
};

HB.habilidadesSociales = ["liderazgo", "negociar", "persuasion", "presencia"];

HB.tiposHabilidad = {
  "": "—",
  principal: "Principal",
  secundaria: "Secundaria"
};

/* -------------------------------------------- */
/*  Tablas de creación                           */
/* -------------------------------------------- */

HB.tablas = {
  /** Tabla de generación de Atributos: D100 + modificador. */
  atributos: [[25, 25], [50, 15], [70, 10], [90, 5], [100, 0]],

  /** Atributos para personajes juveniles (13-17 años). */
  atributosJoven: {
    vigor: [[25, 20], [50, 0], [70, -20], [90, -40], [100, -50]],
    destreza: [[25, 20], [50, 0], [70, -20], [90, -40], [100, -50]],
    perspicacia: [[25, 25], [50, 10], [70, 0], [90, -20], [100, -30]],
    carisma: [[25, 25], [50, 5], [70, 0], [90, -5], [100, -10]]
  },

  /** Atributos para personajes infantiles (8-12 años). */
  atributosNino: {
    vigor: [[25, 10], [50, -15], [70, -35], [90, -55], [100, -65]],
    destreza: [[25, 10], [50, -10], [70, -30], [90, -50], [100, -60]],
    perspicacia: [[25, 15], [50, 0], [70, -15], [90, -30], [100, -45]],
    carisma: [[25, 15], [50, -5], [70, -10], [90, -15], [100, -20]]
  },

  /** Tabla de generación aleatoria de Habilidades. */
  habilidadesPrincipales: [[25, 45], [50, 30], [70, 15], [90, 0], [100, 0]],
  habilidadesSecundarias: [[25, 20], [50, 10], [70, 0], [90, -10], [100, -20]],

  /** Tabla de rasgos de personajes secundarios (PNJ). */
  pnjAtributos: [[25, 20], [50, 10], [70, 5], [90, 0], [100, -5]],
  pnjPrincipales: [[25, 40], [50, 25], [70, 10], [90, 0], [100, -5]],
  pnjSecundarias: [[25, 15], [50, 5], [70, 0], [90, -15], [100, -25]],

  /** Bonificadores a las Habilidades por Perspicacia y Carisma. */
  bonoPerspicacia: [[20, 10], [40, 20], [60, 30], [80, 40], [90, 45], [100, 50]],
  bonoCarisma: [[20, 5], [40, 10], [60, 15], [80, 20], [90, 25], [100, 30]],

  /** Tabla de Puntos de Vida: [umbral, base, dados]. */
  puntosVida: [[10, 0, 1], [20, 10, 1], [30, 20, 1], [40, 30, 1], [50, 40, 1], [60, 50, 1], [70, 50, 2], [80, 50, 3], [90, 50, 4], [100, 50, 5]],

  /** Tabla de Pegada. */
  pegada: [[10, 1], [20, 2], [30, 3], [40, 4], [50, 5], [60, 6], [70, 7], [80, 8], [90, 9], [100, 10]],

  /** Tabla de Rango de Movimiento (Vigor + Destreza). */
  movimiento: [[20, 2], [40, 3], [100, 4], [140, 5], [180, 6], [190, 7], [200, 8]],

  /** Tabla de Concentración (regla opcional). */
  concentracion: [[10, 1], [20, 2], [30, 3], [40, 4], [50, 5], [60, 6], [70, 7], [80, 8], [90, 9], [100, 10]],

  /** Tabla de sorpresa (regla opcional): tirada menos Perspicacia. */
  sorpresa: [[20, 1], [40, 2], [999, 3]]
};

/** Tabla de progresión según nivel. */
HB.niveles = [
  { nivel: 0, px: 0, atributos: 0, habilidades: 0, dotes: 0 },
  { nivel: 1, px: 10, atributos: 0, habilidades: 25, dotes: 0 },
  { nivel: 2, px: 25, atributos: 0, habilidades: 20, dotes: 1 },
  { nivel: 3, px: 50, atributos: 10, habilidades: 15, dotes: 0 },
  { nivel: 4, px: 100, atributos: 0, habilidades: 20, dotes: 1 },
  { nivel: 5, px: 150, atributos: 0, habilidades: 25, dotes: 0 },
  { nivel: 6, px: 200, atributos: 10, habilidades: 10, dotes: 1 },
  { nivel: 7, px: 250, atributos: 0, habilidades: 25, dotes: 0 },
  { nivel: 8, px: 350, atributos: 0, habilidades: 20, dotes: 1 },
  { nivel: 9, px: 450, atributos: 10, habilidades: 15, dotes: 0 },
  { nivel: 10, px: 600, atributos: 0, habilidades: 20, dotes: 1 }
];

/* -------------------------------------------- */
/*  Modificadores                                */
/* -------------------------------------------- */

HB.dificultades = {
  facilisimo: { label: "Facilísimo", mod: 30 },
  muyFacil: { label: "Muy fácil", mod: 20 },
  facil: { label: "Fácil", mod: 10 },
  normal: { label: "Normal", mod: 0 },
  dificil: { label: "Difícil", mod: -10 },
  muyDificil: { label: "Muy difícil", mod: -20 },
  dificilisimo: { label: "Dificilísimo", mod: -30 }
};

HB.tiro = {
  situacionObjetivo: {
    ninguna: { label: "Sin modificador", mod: 0 },
    inmovilizado: { label: "Inmovilizado (+10%)", mod: 10 },
    esprintando: { label: "Esprintando o saltando (−10%)", mod: -10 },
    arrodillado: { label: "Arrodillado o gateando (−10%)", mod: -10 },
    tierra: { label: "Cuerpo a tierra (−20%)", mod: -20 }
  },
  cobertura: {
    ninguna: { label: "Al descubierto", mod: 0 },
    algo: { label: "Algo de cobertura / vehículo lento (−10%)", mod: -10 },
    parcial: { label: "Parcialmente a cubierto / vehículo en marcha (−20%)", mod: -20 },
    total: { label: "Casi totalmente a cubierto / vehículo veloz (−30%)", mod: -30 }
  },
  vehiculo: {
    ninguno: { label: "A pie", mod: 0 },
    lento: { label: "Desde un coche a poca velocidad (−10%)", mod: -10 },
    moderado: { label: "Desde un coche a velocidad moderada (−20%)", mod: -20 },
    rapido: { label: "Desde un coche a alta velocidad (−30%)", mod: -30 }
  },
  modo: {
    simple: { label: "Disparo", mod: 0 },
    corta: { label: "Ráfaga corta (+10%)", mod: 10 },
    media: { label: "Ráfaga media (−10%)", mod: -10 },
    vaciar: { label: "Vaciar el cargador (−30%)", mod: -30 }
  }
};

HB.maniobras = {
  golpear: { label: "Golpear", hint: "Daño del arma + Pegada" },
  inconsciente: { label: "Dejar inconsciente", hint: "Mitad de daño; el objetivo tira Suerte o cae inconsciente" },
  desarmar: { label: "Desarmar", hint: "El arma del defensor cae al suelo" },
  arrebatar: { label: "Arrebatar el arma", hint: "El defensor puede usar Vigor o Destreza con +10%" },
  apresar: { label: "Apresar", hint: "El objetivo solo podrá intentar liberarse" },
  liberarse: { label: "Liberarse de una presa", hint: "Pelear contra Pelear" },
  abandonar: { label: "Abandonar el cuerpo a cuerpo", hint: "Acción compleja; permite esquivar los ataques de oportunidad" }
};

/** Rasgo sugerido para oponerse a cada control (controles opuestos genéricos). */
const _h = (clave) => ({ label: HB.habilidades[clave].label, tipo: "habilidad", clave });
const _a = (clave) => ({ label: HB.atributos[clave].label, tipo: "atributo", clave });
HB.oposicionSugerida = {
  infiltracion: _h("percepcion"),
  ocultar: _h("percepcion"),
  disfraz: _h("percepcion"),
  hurtar: _h("percepcion"),
  vigilancia: _h("percepcion"),
  percepcion: _h("infiltracion"),
  juego: _h("juego"),
  conducir: _h("conducir"),
  pilotar: _h("pilotar"),
  montar: _h("montar"),
  pelear: _h("pelear"),
  vigor: _a("vigor"),
  destreza: _a("destreza"),
  perspicacia: _a("perspicacia"),
  carisma: _a("carisma"),
  suerte: _a("suerte")
};

/* -------------------------------------------- */
/*  Persecuciones                                */
/* -------------------------------------------- */

HB.persecucion = {
  localizacion: {
    recta: { label: "Recta, llana y con buena visibilidad (+10%)", mod: 10 },
    normal: { label: "Normal, curvas ocasionales (+0%)", mod: 0 },
    un: { label: "Un impedimento: curvas, obstáculos o rasantes (−10%)", mod: -10 },
    dos: { label: "Dos impedimentos combinados (−20%)", mod: -20 },
    caos: { label: "Gran cantidad de obstáculos (−30%)", mod: -30 }
  },
  clima: {
    despejado: { label: "Despejado", mod: 0 },
    ligera: { label: "Lluvia o viento ligeros (−10%)", mod: -10 },
    intensa: { label: "Lluvia o viento intensos (−20%)", mod: -20 },
    tormenta: { label: "Tormenta, huracán o nevada (−30%)", mod: -30 }
  },
  maniobra: {
    "20": "Extremadamente maniobrable (+20%)",
    "10": "Muy maniobrable (+10%)",
    "0": "Medio de la época (0%)",
    "-10": "Poco maniobrable (−10%)"
  },
  velocidad: {
    "15": "Extremadamente veloz (+15 NE)",
    "10": "Muy veloz (+10 NE)",
    "5": "Veloz (+5 NE)",
    "0": "Normal (0)",
    "-5": "Lento (−5 NE)",
    "-10": "Muy lento (−10 NE)",
    "-15": "Extremadamente lento (−15 NE)"
  },
  habilidad: {
    destreza: "A pie (Destreza)",
    conducir: "Vehículo de ruedas (Conducir)",
    pilotar: "Aéreo o acuático (Pilotar)"
  }
};

/* -------------------------------------------- */
/*  Atención policial                            */
/* -------------------------------------------- */

HB.crimenes = [
  { label: "Participar en una carrera de coches", mod: 5 },
  { label: "Robar un coche en una zona pobre", mod: 5 },
  { label: "Matar a un terrorista o criminal conocido", mod: 10 },
  { label: "Robo o asalto en zona pobre", mod: 10 },
  { label: "Traficar con bienes ilegales (no alcohol, drogas ni armas)", mod: 10 },
  { label: "Robar un coche en un barrio residencial medio", mod: 15 },
  { label: "Intrusión fallida en una base de datos privada", mod: 20 },
  { label: "Matar a un civil", mod: 20 },
  { label: "Robo o asalto con arma de fuego", mod: 20 },
  { label: "Persecución de coches con la policía involucrada", mod: 25 },
  { label: "Raptar o secuestrar a un adulto", mod: 25 },
  { label: "Robar un coche en una zona rica", mod: 25 },
  { label: "Traficar con alcohol, drogas o armas", mod: 25 },
  { label: "Incendio o explosión en zona rica o industrial", mod: 30 },
  { label: "Intrusión fallida en una base de datos gubernamental", mod: 30 },
  { label: "Robo o asalto con heridos o en zona rica", mod: 30 },
  { label: "Infiltrarse en un edificio policial o militar", mod: 35 },
  { label: "Persecución espectacular con disparos y muchos vehículos", mod: 35 },
  { label: "Secuestrar a un niño o a alguien rico, poderoso o famoso", mod: 35 },
  { label: "Matar a un gobernante o alto cargo del gobierno", mod: 50 }
];

/** Tabla de reducciones en atención policial: [umbral, intervalo, reducción]. */
HB.reduccionAtencion = [
  [20, "1 semana", 15], [40, "2 semanas", 14], [50, "3 semanas", 12], [60, "1 mes", 10],
  [70, "1 mes", 8], [80, "2 meses", 6], [85, "2 meses", 5], [90, "3 meses", 4],
  [95, "3 meses", 3], [98, "3 meses", 2], [100, "4 meses", 1]
];

/* -------------------------------------------- */
/*  Ítems                                        */
/* -------------------------------------------- */

HB.tiposArma = {
  cuerpo: "Arma blanca de mano",
  cuerpoDos: "Arma blanca a dos manos",
  arrojadiza: "Arma arrojadiza",
  revolver: "Revólver",
  pistola: "Pistola semiautomática",
  rifle: "Rifle",
  subfusil: "Subfusil",
  ametralladora: "Ametralladora",
  escopeta: "Escopeta",
  moderna: "Arma moderna",
  futurista: "Arma futurista"
};

/** Armas que se disparan (habilidad Disparar). */
HB.armasDeFuego = ["revolver", "pistola", "rifle", "subfusil", "ametralladora", "escopeta", "moderna", "futurista"];
/** Armas de fuego de mano: utilizables en cuerpo a cuerpo con −20%. */
HB.armasDeMano = ["revolver", "pistola"];

HB.categoriasEquipo = {
  general: "Equipo general",
  ropa: "Ropa",
  comunicacion: "Comunicación",
  alojamiento: "Alojamiento y comida",
  transporte: "Transporte",
  vivienda: "Casas y alquileres",
  otro: "Otro"
};

HB.habilidadesVehiculo = { conducir: "Conducir", pilotar: "Pilotar", montar: "Montar" };

HB.tiposPnj = {
  secundario: "Personaje secundario",
  antagonista: "Antagonista"
};

HB.edades = {
  adulto: "Adulto",
  joven: "Juvenil (13–17)",
  nino: "Infantil (8–12)"
};

/** Estados con iconos propios. */
HB.estados = [
  { id: "gravementeHerido", name: "Gravemente herido", img: `${PATH}/icons/estado-herido.svg` },
  { id: "moribundo", name: "Moribundo", img: `${PATH}/icons/estado-moribundo.svg` },
  { id: "inconsciente", name: "Inconsciente", img: `${PATH}/icons/estado-inconsciente.svg` },
  { id: "dead", name: "Muerto", img: `${PATH}/icons/estado-muerto.svg` },
  { id: "sorprendido", name: "Sorprendido", img: `${PATH}/icons/estado-sorprendido.svg` },
  { id: "apresado", name: "Apresado", img: `${PATH}/icons/estado-apresado.svg` },
  { id: "fatigado", name: "Fatigado tras esprintar (−20%)", img: `${PATH}/icons/estado-fatigado.svg` },
  { id: "cuerpoATierra", name: "Cuerpo a tierra", img: `${PATH}/icons/estado-tierra.svg` },
  { id: "aCubierto", name: "A cubierto", img: `${PATH}/icons/estado-cubierto.svg` },
  { id: "esposado", name: "Esposado", img: `${PATH}/icons/estado-esposado.svg` },
  { id: "envenenado", name: "Envenenado", img: `${PATH}/icons/estado-envenenado.svg` }
];

/** Alias de nombres de Dotes tal como aparecen en el manual. */
HB.aliasDotes = {
  "negociador nato": "Negociador Innato",
  "intimidar": "Intimidación",
  "tozuda": "Tozudo",
  "lenguas": "Idiomas",
  "alta sociedad": "Alta Sociedad"
};

/* -------------------------------------------- */
/*  Utilidades de tabla                          */
/* -------------------------------------------- */

/** Devuelve la fila de la tabla correspondiente al valor. */
export function tableRow(table, value) {
  const v = Math.max(1, Math.round(Number(value) || 0));
  for (const row of table) if (v <= row[0]) return row;
  return table.at(-1);
}

/** Devuelve el segundo valor de la fila. */
export function tableValue(table, value) {
  return tableRow(table, value)[1];
}

/** Datos de Puntos de Vida para un valor de Vigor. */
export function pvData(vigor) {
  const [, base, dados] = tableRow(HB.tablas.puntosVida, vigor);
  return { base, dados, formula: base ? `${base}+${dados}d10` : `${dados}d10` };
}

/** Nivel de personaje según PX. */
export function nivelPorPx(px) {
  let actual = HB.niveles[0];
  for (const n of HB.niveles) if (px >= n.px) actual = n;
  const siguiente = HB.niveles.find(n => n.px > px) ?? null;
  return { actual, siguiente };
}

/** Coste en PX de subir un 1% (regla opcional de experiencia sin niveles). */
export function costeProgresion(valor, esAtributo = false) {
  const v = Math.max(1, Number(valor) || 0);
  const base = v < 20 ? 1 : Math.min(10, Math.floor(v / 10));
  return esAtributo ? base * 2 : base;
}

/** Normaliza un nombre para comparar (minúsculas sin tildes). */
export function normalizar(str) {
  return String(str ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}
