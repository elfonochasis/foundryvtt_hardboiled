import { registraDatos, D } from "./i18n.mjs";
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
  vigor: { label: D("hardboiled.Datos._.Vigor", "Vigor"), abbr: "VIG", hint: D("hardboiled.Datos._.FortalezaResistenciaConstitucion", "Fortaleza, resistencia, constitución") },
  destreza: { label: D("hardboiled.Datos._.Destreza", "Destreza"), abbr: "DES", hint: D("hardboiled.Datos._.AgilidadReflejosIniciativa", "Agilidad, reflejos, iniciativa") },
  perspicacia: { label: D("hardboiled.Datos._.Perspicacia", "Perspicacia"), abbr: "PER", hint: D("hardboiled.Datos._.IngenioDiscernimientoRazonamiento", "Ingenio, discernimiento, razonamiento") },
  carisma: { label: D("hardboiled.Datos._.Carisma", "Carisma"), abbr: "CAR", hint: D("hardboiled.Datos._.PresenciaMagnetismoPersuasion", "Presencia, magnetismo, persuasión") },
  suerte: { label: D("hardboiled.UI.Suerte", "Suerte"), abbr: "SUE", hint: D("hardboiled.Datos._.LaUltimaOportunidadDelHeroe", "La última oportunidad del héroe") }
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
  cienciaNatural: { label: D("hardboiled.Datos._.CienciaNatural", "Ciencia Natural"), atributo: "perspicacia" },
  conducir: { label: D("hardboiled.Datos._.Conducir", "Conducir"), atributo: "destreza", fisica: true },
  conocimientoAcademico: { label: D("hardboiled.Datos._.ConocimientoAcademico", "Conocimiento Académico"), atributo: "perspicacia" },
  disfraz: { label: D("hardboiled.Datos._.Disfraz", "Disfraz"), atributo: "carisma" },
  disparar: { label: D("hardboiled.UI.Disparar", "Disparar"), atributo: "destreza", fisica: true },
  explosivos: { label: D("hardboiled.UI.Explosivos", "Explosivos"), atributo: "perspicacia" },
  humanidades: { label: D("hardboiled.Datos._.Humanidades", "Humanidades"), atributo: "perspicacia" },
  hurtar: { label: D("hardboiled.Datos._.Hurtar", "Hurtar"), atributo: "destreza", fisica: true },
  infiltracion: { label: D("hardboiled.Datos._.Infiltracion", "Infiltración"), atributo: "destreza", fisica: true },
  juego: { label: D("hardboiled.Datos._.Juego", "Juego"), atributo: "perspicacia" },
  liderazgo: { label: D("hardboiled.Datos._.Liderazgo", "Liderazgo"), atributo: "carisma", social: true },
  mantenimiento: { label: D("hardboiled.Datos._.Mantenimiento", "Mantenimiento"), atributo: "perspicacia" },
  montar: { label: D("hardboiled.Datos._.Montar", "Montar"), atributo: "destreza", fisica: true },
  negociar: { label: D("hardboiled.Datos._.Negociar", "Negociar"), atributo: "carisma", social: true },
  ocultar: { label: D("hardboiled.UI.Ocultar", "Ocultar"), atributo: "destreza" },
  pelear: { label: D("hardboiled.UI.Pelear", "Pelear"), atributo: "destreza", fisica: true },
  percepcion: { label: D("hardboiled.Datos._.Percepcion", "Percepción"), atributo: "perspicacia" },
  persuasion: { label: D("hardboiled.Datos._.Persuasion", "Persuasión"), atributo: "carisma", social: true },
  pilotar: { label: D("hardboiled.Datos._.Pilotar", "Pilotar"), atributo: "destreza", fisica: true },
  preparacion: { label: D("hardboiled.Datos._.Preparacion", "Preparación"), atributo: "perspicacia" },
  presencia: { label: D("hardboiled.Datos._.Presencia", "Presencia"), atributo: "carisma", social: true },
  primerosAuxilios: { label: D("hardboiled.Datos._.PrimerosAuxilios", "Primeros Auxilios"), atributo: "perspicacia" },
  supervivencia: { label: D("hardboiled.Datos._.Supervivencia", "Supervivencia"), atributo: "vigor", fisica: true },
  vigilancia: { label: D("hardboiled.Datos._.Vigilancia", "Vigilancia"), atributo: "perspicacia" }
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
  facilisimo: { label: D("hardboiled.Datos._.Facilisimo", "Facilísimo"), mod: 30 },
  muyFacil: { label: D("hardboiled.Datos._.MuyFacil", "Muy fácil"), mod: 20 },
  facil: { label: D("hardboiled.Datos._.Facil", "Fácil"), mod: 10 },
  normal: { label: D("hardboiled.Datos._.Normal", "Normal"), mod: 0 },
  dificil: { label: D("hardboiled.Datos._.Dificil", "Difícil"), mod: -10 },
  muyDificil: { label: D("hardboiled.Datos._.MuyDificil", "Muy difícil"), mod: -20 },
  dificilisimo: { label: D("hardboiled.Datos._.Dificilisimo", "Dificilísimo"), mod: -30 }
};

HB.tiro = {
  situacionObjetivo: {
    ninguna: { label: D("hardboiled.Datos._.SinModificador", "Sin modificador"), mod: 0 },
    inmovilizado: { label: D("hardboiled.Datos._.Inmovilizado10", "Inmovilizado (+10%)"), mod: 10 },
    esprintando: { label: D("hardboiled.Datos._.EsprintandoOSaltando10", "Esprintando o saltando (−10%)"), mod: -10 },
    arrodillado: { label: D("hardboiled.Datos._.ArrodilladoOGateando10", "Arrodillado o gateando (−10%)"), mod: -10 },
    tierra: { label: D("hardboiled.Datos._.CuerpoATierra20", "Cuerpo a tierra (−20%)"), mod: -20 }
  },
  cobertura: {
    ninguna: { label: D("hardboiled.Datos._.AlDescubierto", "Al descubierto"), mod: 0 },
    algo: { label: D("hardboiled.Datos._.AlgoDeCoberturaVehiculoLento10", "Algo de cobertura / vehículo lento (−10%)"), mod: -10 },
    parcial: { label: D("hardboiled.Datos._.ParcialmenteACubiertoVehiculoEnMarcha", "Parcialmente a cubierto / vehículo en marcha (−20%)"), mod: -20 },
    total: { label: D("hardboiled.Datos._.CasiTotalmenteACubiertoVehiculoVeloz", "Casi totalmente a cubierto / vehículo veloz (−30%)"), mod: -30 }
  },
  vehiculo: {
    ninguno: { label: "A pie", mod: 0 },
    lento: { label: D("hardboiled.Datos._.DesdeUnCocheAPocaVelocidad", "Desde un coche a poca velocidad (−10%)"), mod: -10 },
    moderado: { label: D("hardboiled.Datos._.DesdeUnCocheAVelocidadModerada", "Desde un coche a velocidad moderada (−20%)"), mod: -20 },
    rapido: { label: D("hardboiled.Datos._.DesdeUnCocheAAltaVelocidad", "Desde un coche a alta velocidad (−30%)"), mod: -30 }
  },
  modo: {
    simple: { label: D("hardboiled.Datos._.Disparo", "Disparo"), mod: 0 },
    corta: { label: D("hardboiled.Datos._.RafagaCorta10", "Ráfaga corta (+10%)"), mod: 10 },
    media: { label: D("hardboiled.Datos._.RafagaMedia10", "Ráfaga media (−10%)"), mod: -10 },
    vaciar: { label: D("hardboiled.Datos._.VaciarElCargador30", "Vaciar el cargador (−30%)"), mod: -30 }
  }
};

HB.maniobras = {
  golpear: { label: D("hardboiled.UI.Golpear", "Golpear"), hint: D("hardboiled.Datos._.DanoDelArmaPegada", "Daño del arma + Pegada") },
  inconsciente: { label: D("hardboiled.Datos._.DejarInconsciente", "Dejar inconsciente"), hint: D("hardboiled.Datos._.MitadDeDanoElObjetivoTira", "Mitad de daño; el objetivo tira Suerte o cae inconsciente") },
  desarmar: { label: D("hardboiled.Datos._.Desarmar", "Desarmar"), hint: D("hardboiled.Datos._.ElArmaDelDefensorCaeAl", "El arma del defensor cae al suelo") },
  arrebatar: { label: D("hardboiled.Datos._.ArrebatarElArma", "Arrebatar el arma"), hint: D("hardboiled.Datos._.ElDefensorPuedeUsarVigorO", "El defensor puede usar Vigor o Destreza con +10%") },
  apresar: { label: D("hardboiled.Datos._.Apresar", "Apresar"), hint: D("hardboiled.Datos._.ElObjetivoSoloPodraIntentarLiberarse", "El objetivo solo podrá intentar liberarse") },
  liberarse: { label: D("hardboiled.Datos._.LiberarseDeUnaPresa", "Liberarse de una presa"), hint: D("hardboiled.Datos._.PelearContraPelear", "Pelear contra Pelear") },
  abandonar: { label: D("hardboiled.Datos._.AbandonarElCuerpoACuerpo", "Abandonar el cuerpo a cuerpo"), hint: D("hardboiled.Datos._.AccionComplejaPermiteEsquivarLosAtaques", "Acción compleja; permite esquivar los ataques de oportunidad") }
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
    recta: { label: D("hardboiled.Datos._.RectaLlanaYConBuenaVisibilidad", "Recta, llana y con buena visibilidad (+10%)"), mod: 10 },
    normal: { label: D("hardboiled.Datos._.NormalCurvasOcasionales0", "Normal, curvas ocasionales (+0%)"), mod: 0 },
    un: { label: D("hardboiled.Datos._.UnImpedimentoCurvasObstaculosORasantes", "Un impedimento: curvas, obstáculos o rasantes (−10%)"), mod: -10 },
    dos: { label: D("hardboiled.Datos._.DosImpedimentosCombinados20", "Dos impedimentos combinados (−20%)"), mod: -20 },
    caos: { label: D("hardboiled.Datos._.GranCantidadDeObstaculos30", "Gran cantidad de obstáculos (−30%)"), mod: -30 }
  },
  clima: {
    despejado: { label: D("hardboiled.Datos._.Despejado", "Despejado"), mod: 0 },
    ligera: { label: D("hardboiled.Datos._.LluviaOVientoLigeros10", "Lluvia o viento ligeros (−10%)"), mod: -10 },
    intensa: { label: D("hardboiled.Datos._.LluviaOVientoIntensos20", "Lluvia o viento intensos (−20%)"), mod: -20 },
    tormenta: { label: D("hardboiled.Datos._.TormentaHuracanONevada30", "Tormenta, huracán o nevada (−30%)"), mod: -30 }
  },
  maniobra: {
    "20": D("hardboiled.Datos._.ExtremadamenteManiobrable20", "Extremadamente maniobrable (+20%)"),
    "10": D("hardboiled.Datos._.MuyManiobrable10", "Muy maniobrable (+10%)"),
    "0": D("hardboiled.Datos._.MedioDeLaEpoca0", "Medio de la época (0%)"),
    "-10": D("hardboiled.Datos._.PocoManiobrable10", "Poco maniobrable (−10%)")
  },
  velocidad: {
    "15": D("hardboiled.Datos._.ExtremadamenteVeloz15Ne", "Extremadamente veloz (+15 NE)"),
    "10": D("hardboiled.Datos._.MuyVeloz10Ne", "Muy veloz (+10 NE)"),
    "5": D("hardboiled.Datos._.Veloz5Ne", "Veloz (+5 NE)"),
    "0": D("hardboiled.Datos._.Normal0", "Normal (0)"),
    "-5": D("hardboiled.Datos._.Lento5Ne", "Lento (−5 NE)"),
    "-10": D("hardboiled.Datos._.MuyLento10Ne", "Muy lento (−10 NE)"),
    "-15": D("hardboiled.Datos._.ExtremadamenteLento15Ne", "Extremadamente lento (−15 NE)")
  },
  habilidad: {
    destreza: "A pie (Destreza)",
    conducir: D("hardboiled.Datos._.VehiculoDeRuedasConducir", "Vehículo de ruedas (Conducir)"),
    pilotar: D("hardboiled.Datos._.AereoOAcuaticoPilotar", "Aéreo o acuático (Pilotar)")
  }
};

/* -------------------------------------------- */
/*  Atención policial                            */
/* -------------------------------------------- */

HB.crimenes = [
  { label: D("hardboiled.Datos._.ParticiparEnUnaCarreraDeCoches", "Participar en una carrera de coches"), mod: 5 },
  { label: D("hardboiled.Datos._.RobarUnCocheEnUnaZona", "Robar un coche en una zona pobre"), mod: 5 },
  { label: D("hardboiled.Datos._.MatarAUnTerroristaOCriminal", "Matar a un terrorista o criminal conocido"), mod: 10 },
  { label: D("hardboiled.Datos._.RoboOAsaltoEnZonaPobre", "Robo o asalto en zona pobre"), mod: 10 },
  { label: D("hardboiled.Datos._.TraficarConBienesIlegalesNoAlcohol", "Traficar con bienes ilegales (no alcohol, drogas ni armas)"), mod: 10 },
  { label: D("hardboiled.Datos._.RobarUnCocheEnUnBarrio", "Robar un coche en un barrio residencial medio"), mod: 15 },
  { label: D("hardboiled.Datos._.IntrusionFallidaEnUnaBaseDe", "Intrusión fallida en una base de datos privada"), mod: 20 },
  { label: D("hardboiled.Datos._.MatarAUnCivil", "Matar a un civil"), mod: 20 },
  { label: D("hardboiled.Datos._.RoboOAsaltoConArmaDe", "Robo o asalto con arma de fuego"), mod: 20 },
  { label: D("hardboiled.Datos._.PersecucionDeCochesConLaPolicia", "Persecución de coches con la policía involucrada"), mod: 25 },
  { label: D("hardboiled.Datos._.RaptarOSecuestrarAUnAdulto", "Raptar o secuestrar a un adulto"), mod: 25 },
  { label: D("hardboiled.Datos._.RobarUnCocheEnUnaZona2", "Robar un coche en una zona rica"), mod: 25 },
  { label: D("hardboiled.Datos._.TraficarConAlcoholDrogasOArmas", "Traficar con alcohol, drogas o armas"), mod: 25 },
  { label: D("hardboiled.Datos._.IncendioOExplosionEnZonaRica", "Incendio o explosión en zona rica o industrial"), mod: 30 },
  { label: D("hardboiled.Datos._.IntrusionFallidaEnUnaBaseDe2", "Intrusión fallida en una base de datos gubernamental"), mod: 30 },
  { label: D("hardboiled.Datos._.RoboOAsaltoConHeridosO", "Robo o asalto con heridos o en zona rica"), mod: 30 },
  { label: D("hardboiled.Datos._.InfiltrarseEnUnEdificioPolicialO", "Infiltrarse en un edificio policial o militar"), mod: 35 },
  { label: D("hardboiled.Datos._.PersecucionEspectacularConDisparosYMucho", "Persecución espectacular con disparos y muchos vehículos"), mod: 35 },
  { label: D("hardboiled.Datos._.SecuestrarAUnNinoOA", "Secuestrar a un niño o a alguien rico, poderoso o famoso"), mod: 35 },
  { label: D("hardboiled.Datos._.MatarAUnGobernanteOAlto", "Matar a un gobernante o alto cargo del gobierno"), mod: 50 }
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
  cuerpo: D("hardboiled.Datos._.ArmaBlancaDeMano", "Arma blanca de mano"),
  cuerpoDos: D("hardboiled.Datos._.ArmaBlancaADosManos", "Arma blanca a dos manos"),
  arrojadiza: D("hardboiled.Datos._.ArmaArrojadiza", "Arma arrojadiza"),
  revolver: D("hardboiled.Datos._.Revolver", "Revólver"),
  pistola: D("hardboiled.Datos._.PistolaSemiautomatica", "Pistola semiautomática"),
  rifle: D("hardboiled.Datos._.Rifle", "Rifle"),
  subfusil: D("hardboiled.Datos._.Subfusil", "Subfusil"),
  ametralladora: D("hardboiled.Datos._.Ametralladora", "Ametralladora"),
  escopeta: D("hardboiled.Datos._.Escopeta", "Escopeta"),
  moderna: D("hardboiled.Datos._.ArmaModerna", "Arma moderna"),
  futurista: D("hardboiled.Datos._.ArmaFuturista", "Arma futurista")
};

/** Armas que se disparan (habilidad Disparar). */
HB.armasDeFuego = ["revolver", "pistola", "rifle", "subfusil", "ametralladora", "escopeta", "moderna", "futurista"];
/** Armas de fuego de mano: utilizables en cuerpo a cuerpo con −20%. */
HB.armasDeMano = ["revolver", "pistola"];

HB.categoriasEquipo = {
  general: D("hardboiled.Datos._.EquipoGeneral", "Equipo general"),
  ropa: D("hardboiled.Datos._.Ropa", "Ropa"),
  comunicacion: D("hardboiled.Datos._.Comunicacion", "Comunicación"),
  alojamiento: D("hardboiled.Datos._.AlojamientoYComida", "Alojamiento y comida"),
  transporte: D("hardboiled.Datos._.Transporte", "Transporte"),
  vivienda: D("hardboiled.Datos._.CasasYAlquileres", "Casas y alquileres"),
  otro: D("hardboiled.Datos._.Otro", "Otro")
};

HB.habilidadesVehiculo = { conducir: D("hardboiled.Datos._.Conducir", "Conducir"), pilotar: D("hardboiled.Datos._.Pilotar", "Pilotar"), montar: D("hardboiled.Datos._.Montar", "Montar") };

HB.tiposPnj = {
  secundario: D("hardboiled.Datos._.PersonajeSecundario", "Personaje secundario"),
  antagonista: D("hardboiled.Datos._.Antagonista", "Antagonista")
};

HB.edades = {
  adulto: D("hardboiled.Datos._.Adulto", "Adulto"),
  joven: D("hardboiled.Datos._.Juvenil1317", "Juvenil (13–17)"),
  nino: D("hardboiled.Datos._.Infantil812", "Infantil (8–12)")
};

/** Estados con iconos propios. */
HB.estados = [
  { id: "gravementeHerido", name: D("hardboiled.Datos._.GravementeHerido", "Gravemente herido"), img: `${PATH}/icons/estado-herido.svg` },
  { id: "moribundo", name: D("hardboiled.UI.Moribundo", "Moribundo"), img: `${PATH}/icons/estado-moribundo.svg` },
  { id: "inconsciente", name: D("hardboiled.Datos._.Inconsciente", "Inconsciente"), img: `${PATH}/icons/estado-inconsciente.svg` },
  { id: "dead", name: D("hardboiled.Datos._.Muerto", "Muerto"), img: `${PATH}/icons/estado-muerto.svg` },
  { id: "sorprendido", name: D("hardboiled.Datos._.Sorprendido", "Sorprendido"), img: `${PATH}/icons/estado-sorprendido.svg` },
  { id: "apresado", name: D("hardboiled.Datos._.Apresado", "Apresado"), img: `${PATH}/icons/estado-apresado.svg` },
  { id: "fatigado", name: D("hardboiled.Datos._.FatigadoTrasEsprintar20", "Fatigado tras esprintar (−20%)"), img: `${PATH}/icons/estado-fatigado.svg` },
  { id: "cuerpoATierra", name: D("hardboiled.Datos._.CuerpoATierra", "Cuerpo a tierra"), img: `${PATH}/icons/estado-tierra.svg` },
  { id: "aCubierto", name: "A cubierto", img: `${PATH}/icons/estado-cubierto.svg` },
  { id: "esposado", name: D("hardboiled.Datos._.Esposado", "Esposado"), img: `${PATH}/icons/estado-esposado.svg` },
  { id: "envenenado", name: D("hardboiled.Datos._.Envenenado", "Envenenado"), img: `${PATH}/icons/estado-envenenado.svg` }
];

/** Alias de nombres de Dotes tal como aparecen en el manual. */
HB.aliasDotes = {
  "negociador nato": D("hardboiled.Datos._.NegociadorInnato", "Negociador Innato"),
  "intimidar": D("hardboiled.Datos._.Intimidacion", "Intimidación"),
  "tozuda": D("hardboiled.Datos._.Tozudo", "Tozudo"),
  "lenguas": D("hardboiled.UI.Idiomas", "Idiomas"),
  "alta sociedad": D("hardboiled.Datos._.AltaSociedad", "Alta Sociedad")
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

registraDatos({ HB });
