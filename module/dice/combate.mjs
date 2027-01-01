import { HB, PATH, SYSTEM_ID } from "../config.mjs";
import { analizarDanio } from "../data/item.mjs";
import {
  crearTarjeta, refrescarTarjeta, registrarAccionGM, ejecutarComoGM,
  actorDesdeUuid, objetivosActuales, tokenDe, distanciaEntre
} from "./chat.mjs";
import { control, dialogo, evaluar, sello, sumaMods, conSigno, resolverOpuesto } from "./control.mjs";
import { t as tr, registraDatos } from "../i18n.mjs";

/* -------------------------------------------- */
/*  Utilidades                                   */
/* -------------------------------------------- */

/** Banda de distancia según la Tabla de modificadores al tiro. */
export function bandaDistancia(distancia, arma) {
  const { bocajarro, alcance } = arma.system;
  if (distancia == null || !alcance) return null;
  if (distancia <= bocajarro) return "bocajarro";
  if (distancia <= alcance) return "basico";
  if (distancia <= alcance * 2) return "doble";
  if (distancia <= alcance * 3) return "triple";
  if (distancia <= alcance * 4) return "cuadruple";
  return "fuera";
}

export const BANDAS = {
  bocajarro: { label: "A bocajarro o menos (+10%)", mod: 10 },
  basico: { label: "Alcance básico (+0%)", mod: 0 },
  doble: { label: "Hasta el doble del alcance (−10%)", mod: -10 },
  triple: { label: "Hasta el triple del alcance (−20%)", mod: -20 },
  cuadruple: { label: "Hasta el cuádruple del alcance (−30%)", mod: -30 },
  fuera: { label: "Fuera de alcance", mod: null }
};

/** Pegada del actor según la regla de letalidad elegida. */
function pegadaDe(actor) {
  return game.settings.get(SYSTEM_ID, "letalidadCuerpo") === "ultra" ? actor.system.pegadaUltra : actor.system.pegada;
}

/* -------------------------------------------- */
/*  Cuerpo a cuerpo                              */
/* -------------------------------------------- */

/**
 * Ataque cuerpo a cuerpo: control opuesto de Pelear contra Destreza (esquivar) o Pelear (parar).
 * @param {Actor} actor
 * @param {Item|null} arma   Arma blanca, arma improvisada o null (puños).
 */
export async function ataqueCuerpo(actor, arma = null) {
  const objetivos = objetivosActuales().filter(o => o.actorUuid !== actor.uuid);
  const rasgo = actor.valorRasgo("habilidad", "pelear");
  const automaticos = actor.modificadoresAutomaticos("habilidad", "pelear");
  if (arma?.system.penalizador) automaticos.push({ label: tr("hardboiled.UI.Arma"), value: arma.system.penalizador });

  const r = await dialogo(tr("hardboiled.UI.NameAtaqueCuerpoACuerpo", { name: actor.name }), `${PATH}/templates/dialog/cuerpo.hbs`, {
    rasgo, automaticos, objetivos, conSigno,
    arma: arma ? { nombre: arma.name, danio: arma.system.danio } : null,
    pegada: pegadaDe(actor),
    maniobras: HB.maniobras
  });
  if (!r) return null;

  const mods = [];
  automaticos.forEach((m, i) => { if (r[`auto${i}`]) mods.push(m); });
  if (r.oportunidad) mods.push({ label: tr("hardboiled.UI.AtaqueDeOportunidad"), value: -20 });
  const dif = HB.dificultades[r.dificultad];
  if (dif?.mod) mods.push({ label: dif.label, value: dif.mod });
  if (Number(r.mod)) mods.push({ label: tr("hardboiled.UI.Modificador"), value: Number(r.mod) });
  mods.push(...(r.modsVirtud ?? []));

  let base = rasgo.base;
  const notas = [];
  if (rasgo.sinHabilidad) {
    base = Math.floor(actor.system.atributo("destreza") / 10);
    notas.push(tr("hardboiled.UI.SinLaHabilidadPelearDecenasDe"));
  }
  const objetivo = base + sumaMods(mods);
  const roll = await new Roll("1d100").evaluate();
  const res = evaluar(roll.total, objetivo);
  const maniobra = HB.maniobras[r.maniobra] ? r.maniobra : "golpear";

  let defensas = [
    { id: "esquivar", label: tr("hardboiled.UI.Esquivar"), tipo: "atributo", clave: "destreza" },
    { id: "parar", label: tr("hardboiled.UI.Parar"), tipo: "habilidad", clave: "pelear" }
  ];
  if (maniobra === "arrebatar") defensas = [
    { id: "vigor", label: tr("hardboiled.UI.Vigor10"), tipo: "atributo", clave: "vigor", bono: 10, bonoLabel: tr("hardboiled.UI.RetenerElArma") },
    { id: "destreza", label: tr("hardboiled.UI.Destreza10"), tipo: "atributo", clave: "destreza", bono: 10, bonoLabel: tr("hardboiled.UI.RetenerElArma") }
  ];
  if (maniobra === "liberarse") defensas = [{ id: "pelear", label: tr("hardboiled.UI.Pelear"), tipo: "habilidad", clave: "pelear" }];
  if (game.settings.get(SYSTEM_ID, "defensaSuerte")) {
    defensas.push({ id: "suerte", label: tr("hardboiled.UI.SuerteSorprendido"), tipo: "atributo", clave: "suerte" });
  }

  const datos = {
    tarjeta: "control",
    clase: "cuerpo",
    actor: { uuid: actor.uuid, nombre: actor.name, img: actor.img },
    titulo: HB.maniobras[maniobra].label,
    subtitulo: arma ? tr("hardboiled.UI.CuerpoACuerpoName", { name: arma.name }) : tr("hardboiled.UI.CuerpoACuerpoSinArmas"),
    rasgo: { tipo: "habilidad", clave: "pelear" },
    base,
    mods: mods.map(m => ({ label: m.label, value: m.value, txt: conSigno(m.value) })),
    ...res,
    sello: sello(res, { ataque: true }),
    notas,
    maniobra,
    maniobraTexto: HB.maniobras[maniobra].hint,
    arma: arma ? { id: arma.id, uuid: arma.uuid, nombre: arma.name, img: arma.img, danio: arma.system.danio } : null,
    oportunidad: !!r.oportunidad,
    botones: [],
    opuesto: null
  };

  const hayDanio = ["golpear", "inconsciente"].includes(maniobra);
  if (objetivos.length) {
    datos.opuesto = {
      tipo: "cuerpo",
      defensas,
      objetivos: objetivos.map(o => ({ ...o, resultado: null, desenlace: null }))
    };
    if (r.oportunidad) {
      for (const o of datos.opuesto.objetivos) {
        o.resultado = { etiqueta: tr("hardboiled.UI.SinDefensa2"), sinDefensa: true, exito: false, ne: 0, critico: false };
        o.desenlace = resolverOpuesto(datos, o);
      }
    }
  } else if (res.exito && hayDanio) {
    datos.botones.push({ accion: "hb-danio", label: res.critico ? tr("hardboiled.UI.DanoCritico") : tr("hardboiled.UI.TirarDano") });
  }
  datos.hayDanio = hayDanio;
  return crearTarjeta(datos, { actor, rolls: [roll], rollMode: r.rollMode });
}

/* -------------------------------------------- */
/*  A distancia                                  */
/* -------------------------------------------- */

/**
 * Disparo con un arma de fuego, o lanzamiento de un arma arrojadiza.
 */
export async function ataqueDistancia(actor, arma) {
  const s = arma.system;
  const arrojadiza = s.esArrojadiza;
  if (s.encasquillada) return ui.notifications.warn(tr("hardboiled.UI.NameEstaEncasquilladaDesencasquillalaPri", { name: arma.name }));

  const objetivos = objetivosActuales().filter(o => o.actorUuid !== actor.uuid);
  const tokenPropio = tokenDe(actor);
  let distancia = null;
  if (objetivos.length && tokenPropio) {
    const t = fromUuidSync(objetivos[0].uuid)?.object;
    distancia = distanciaEntre(tokenPropio, t);
  }

  const rasgo = arrojadiza ? actor.valorRasgo("atributo", "destreza") : actor.valorRasgo("habilidad", "disparar");
  const automaticos = arrojadiza
    ? actor.modificadoresAutomaticos("atributo", "destreza")
    : actor.modificadoresAutomaticos("habilidad", "disparar");
  if (s.penalizador) automaticos.push({ label: tr("hardboiled.UI.Arma"), value: s.penalizador });

  // Alcance de las arrojadizas: (Vigor + Destreza) / 10
  const alcanceEfectivo = arrojadiza ? actor.system.lanzamiento.parabola : s.alcance;
  const armaRango = arrojadiza ? { system: { bocajarro: 0, alcance: alcanceEfectivo } } : arma;
  const banda = bandaDistancia(distancia, armaRango) ?? "basico";

  const modos = { simple: HB.tiro.modo.simple };
  if (s.cdf.corta) modos.corta = HB.tiro.modo.corta;
  if (s.cdf.media) modos.media = HB.tiro.modo.media;
  if (s.cdf.vaciar) modos.vaciar = HB.tiro.modo.vaciar;

  const r = await dialogo(`${actor.name} — ${arrojadiza ? "Lanzar" : "Disparar"} ${arma.name}`,
    `${PATH}/templates/dialog/distancia.hbs`, {
      rasgo, automaticos, objetivos, conSigno, arrojadiza,
      arma: { nombre: arma.name, danio: s.danio, bocajarro: s.bocajarro, alcance: alcanceEfectivo, municion: s.municion, cdf: s.cdf, mano: HB.armasDeMano.includes(s.tipo), dobleCanon: s.dobleCanon },
      distancia, banda, bandas: BANDAS, modos,
      tiro: HB.tiro,
      mira: /mira|telesc/i.test(`${s.notas} ${arma.name}`)
    }, { ancho: 460 });
  if (!r) return null;

  const mods = [];
  automaticos.forEach((m, i) => { if (r[`auto${i}`]) mods.push(m); });
  const cuerpoACuerpo = !!r.cuerpo;
  const bandaElegida = BANDAS[r.banda] ?? BANDAS.basico;
  if (bandaElegida.mod === null) return ui.notifications.warn(tr("hardboiled.UI.ElObjetivoEstaFueraDeAlcance"));
  if (!(cuerpoACuerpo && r.banda === "bocajarro") && bandaElegida.mod) mods.push({ label: tr("hardboiled.UI.Distancia"), value: bandaElegida.mod });
  if (cuerpoACuerpo) mods.push({ label: tr("hardboiled.UI.DisparandoEnCuerpoACuerpo"), value: -20 });
  const add = (cond, label, value) => { if (cond) mods.push({ label, value }); };
  add(r.apuntar, "Apuntar", 10);
  add(r.mira, "Mira telescópica", 10);
  add(r.dosArmas, "Dos armas", -30);
  add(r.localizado, "Disparo localizado", -30);
  add(r.melee, "Contra un grupo en cuerpo a cuerpo", -30);
  const so = HB.tiro.situacionObjetivo[r.situacion];
  add(so?.mod, so?.label, so?.mod);
  const co = HB.tiro.cobertura[r.cobertura];
  add(co?.mod, "Cobertura", co?.mod);
  const ve = HB.tiro.vehiculo[r.vehiculo];
  add(ve?.mod, "Disparo desde vehículo", ve?.mod);
  const modo = modos[r.modo] ? r.modo : "simple";
  add(HB.tiro.modo[modo].mod, HB.tiro.modo[modo].label, HB.tiro.modo[modo].mod);
  const adicionales = Math.max(0, Number(r.adicionales) || 0);
  add(adicionales, `${adicionales} objetivo(s) adicional(es)`, -10 * adicionales);
  const dif = HB.dificultades[r.dificultad];
  add(dif?.mod, dif?.label, dif?.mod);
  add(Number(r.mod), "Modificador", Number(r.mod));
  mods.push(...(r.modsVirtud ?? []));

  // Munición
  let gasto = 0;
  const conMunicion = !arrojadiza && s.municion.max > 0;
  if (conMunicion) {
    const disp = s.municion.value;
    if (modo === "simple") gasto = r.dobleDisparo && s.dobleCanon ? 2 : 1;
    if (modo === "corta") gasto = s.cdf.corta;
    if (modo === "media") gasto = Math.min(s.cdf.media, disp);
    if (modo === "vaciar") {
      if (disp < Math.ceil(s.cdf.vaciar / 2)) return ui.notifications.warn(tr("hardboiled.UI.SoloSePuedeVaciarElCargador"));
      gasto = disp;
    }
    if (disp <= 0) return ui.notifications.warn(tr("hardboiled.UI.NameElCargadorEstaVacioRecarga", { name: arma.name }));
    if (gasto > disp) gasto = disp;
  }
  if (r.dobleDisparo && s.dobleCanon) add(true, "Ambos cañones", -10);

  let base = rasgo.base;
  const notas = [];
  if (rasgo.sinHabilidad) {
    base = Math.floor(actor.system.atributo("destreza") / 10);
    notas.push(tr("hardboiled.UI.SinLaHabilidadDispararDecenasDe"));
  }
  const objetivo = base + sumaMods(mods);
  const roll = await new Roll("1d100").evaluate();
  const res = evaluar(roll.total, objetivo);
  const encasquillada = !arrojadiza && s.esFuego && roll.total >= s.encasquilla;

  // Actualizar el arma
  const cambios = {};
  if (conMunicion) cambios["system.municion.value"] = Math.max(0, s.municion.value - gasto);
  if (encasquillada) cambios["system.encasquillada"] = true;
  if (!foundry.utils.isEmpty(cambios)) await arma.update(cambios);

  // Bonificación por ráfaga
  const menosLetal = game.settings.get(SYSTEM_ID, "automaticasMenosLetales");
  let extra = 0;
  if (modo === "media") extra = gasto * (menosLetal ? 1 : 2);
  if (modo === "vaciar") extra = gasto * (menosLetal ? 2 : 3);

  if (encasquillada) notas.push(tr("hardboiled.UI.ElArmaSeEncasquillaHaceFalta"));
  if (conMunicion) notas.push(tr("hardboiled.UI.GastaGastoProyectilPQuedanGasto2", { gasto, p: gasto === 1 ? "" : tr("hardboiled.UI.Es"), gasto2: Math.max(0, s.municion.value - gasto) }));
  if (!res.exito && !encasquillada) notas.push(tr("hardboiled.UI.SiElObjetivoTieneAAlguien"));

  const datos = {
    tarjeta: "control",
    clase: "distancia",
    actor: { uuid: actor.uuid, nombre: actor.name, img: actor.img },
    titulo: arma.name,
    subtitulo: arrojadiza ? tr("hardboiled.UI.Lanzamiento") : `${HB.tiro.modo[modo].label.replace(/ \(.*\)/, "")}${distancia != null ? ` · ${distancia} m` : ""}`,
    rasgo: arrojadiza ? { tipo: "atributo", clave: "destreza" } : { tipo: "habilidad", clave: "disparar" },
    base,
    mods: mods.map(m => ({ label: m.label, value: m.value, txt: conSigno(m.value) })),
    ...res,
    encasquillada,
    sello: sello(res, { ataque: true, encasquillada: encasquillada && !res.exito }),
    notas,
    arma: { id: arma.id, uuid: arma.uuid, nombre: arma.name, img: arma.img, danio: s.danio },
    disparo: { modo, gasto, extra, distancia, adicionales, dividir: adicionales + 1, dobleDisparo: !!(r.dobleDisparo && s.dobleCanon) },
    objetivosDanio: objetivos,
    botones: [],
    opuesto: null
  };

  if (res.exito) datos.botones.push({ accion: "hb-danio", label: res.critico ? tr("hardboiled.UI.DanoCritico") : tr("hardboiled.UI.TirarDano") });
  else if (!encasquillada) datos.botones.push({ accion: "hb-bala-perdida", label: tr("hardboiled.UI.BalaPerdida1d10") });

  // Ráfagas contra varios objetivos: pueden intentar evitarlas con Destreza
  if (res.exito && adicionales > 0 && objetivos.length > 1) {
    datos.opuesto = {
      tipo: "generico",
      evitar: true,
      defensas: [{ id: "oponer", label: tr("hardboiled.UI.EvitarLosDisparos") }],
      objetivos: objetivos.map(o => ({ ...o, resultado: null, desenlace: null }))
    };
  }
  return crearTarjeta(datos, { actor, rolls: [roll], rollMode: r.rollMode });
}

/* -------------------------------------------- */
/*  Daño                                         */
/* -------------------------------------------- */

/** Calcula el daño final a partir de las partes, descontando la RD de una armadura. */
export function calcularDanio(p, rd = 0) {
  const usados = rd > 0 ? p.dados.slice(Math.min(rd, p.dados.length)) : p.dados;
  let base = p.critico && !p.sinArma
    ? (usados.length * p.caras + p.plano) * 2
    : usados.reduce((a, b) => a + b, 0) + p.plano;
  base = Math.max(0, base);
  let total = base + (p.pegada || 0) + (p.extra || 0);
  if (p.dosVeces) total *= 2;
  if (p.mitad) total = Math.floor(total / 2);
  if (p.dividir > 1) total = Math.floor(total / p.dividir);
  return Math.max(0, total);
}

/** RD aplicable a un actor (regla opcional de armaduras). */
function rdDe(actor) {
  if (!game.settings.get(SYSTEM_ID, "armaduras")) return 0;
  return Number(actor?.system.rd) || 0;
}

/**
 * Tira el daño de un ataque a partir de su tarjeta.
 * @param {ChatMessage} message
 * @param {number|null} indice   Índice del objetivo (cuerpo a cuerpo con defensa).
 */
export async function tirarDanio(message, indice = null) {
  const d = message.flags[SYSTEM_ID];
  const actor = await fromUuid(d.actor.uuid);
  if (!actor?.isOwner) return ui.notifications.warn(tr("hardboiled.UI.SoloQuienHaAtacadoPuedeTirar"));
  const arma = d.arma ? (actor.items.get(d.arma.id) ?? await fromUuid(d.arma.uuid)) : null;
  const cuerpo = d.clase === "cuerpo";

  let objetivos;
  let critico = d.critico;
  if (indice !== null && d.opuesto) {
    const o = d.opuesto.objetivos[indice];
    objetivos = [o];
    critico = o.desenlace?.critico ?? false;
  } else if (cuerpo && d.opuesto) {
    objetivos = d.opuesto.objetivos.filter(o => o.desenlace?.ganador === "atacante");
  } else if (d.opuesto?.evitar) {
    objetivos = d.opuesto.objetivos.filter(o => !o.desenlace || o.desenlace.ganador !== "defensor");
  } else {
    objetivos = d.objetivosDanio ?? [];
  }

  const analizado = arma ? analizarDanio(arma.system.danio) : { dados: 0, caras: 10, plano: 0 };
  let nDados = analizado.dados;
  const notas = [];
  const desglose = [];
  const esFuego = arma?.system.esFuego;

  if (esFuego && game.settings.get(SYSTEM_ID, "fuegoReducido") && nDados > 0) {
    nDados -= 1;
    notas.push(tr("hardboiled.UI.DanoDeArmasDeFuegoReducido2"));
  }
  if (arma?.system.reduccion && d.disparo?.distancia) {
    const menos = Math.floor(d.disparo.distancia / arma.system.reduccion);
    if (menos > 0) {
      nDados = Math.max(0, nDados - menos);
      notas.push(tr("hardboiled.UI.PerdigonesDispersosADistanciaMMenos", { distancia: d.disparo.distancia, menos }));
    }
  }

  let roll = null;
  let dados = [];
  if (nDados > 0 && !critico) {
    roll = await new Roll(`${nDados}d${analizado.caras}`).evaluate();
    dados = roll.dice[0].results.map(x => x.result);
  } else if (nDados > 0) {
    dados = Array(nDados).fill(analizado.caras);
  }

  const partes = {
    dados, caras: analizado.caras, plano: analizado.plano,
    pegada: 0, extra: 0, critico, mitad: false, dividir: 1, sinArma: !arma, dosVeces: false
  };

  const ko = cuerpo && ((critico && !arma) || d.maniobra === "inconsciente");
  if (cuerpo) {
    const peg = pegadaDe(actor);
    partes.pegada = critico && !arma ? peg * 3 : peg;
    if (game.settings.get(SYSTEM_ID, "letalidadCuerpo") === "ne") {
      partes.extra += Math.floor((d.ne || 0) / 10);
      if (partes.extra) desglose.push(tr("hardboiled.UI.ExtraPorNivelDeExito", { extra: partes.extra }));
    }
    if (d.maniobra === "inconsciente") {
      partes.mitad = true;
      notas.push(tr("hardboiled.UI.IntentoDeDejarInconscienteMitadDe"));
    }
    desglose.unshift(critico && !arma ? tr("hardboiled.UI.Pegada3Pegada", { pegada: partes.pegada }) : tr("hardboiled.UI.PegadaPegada2", { pegada: partes.pegada }));
  } else if (d.disparo) {
    partes.extra += d.disparo.extra || 0;
    if (d.disparo.extra) desglose.push(tr("hardboiled.UI.ExtraPorLaRafaga", { extra: d.disparo.extra }));
    if (d.disparo.dividir > 1) {
      partes.dividir = d.disparo.dividir;
      notas.push(tr("hardboiled.UI.ElDanoSeReparteEntreDividir", { dividir: d.disparo.dividir }));
    }
    if (d.disparo.dobleDisparo) {
      partes.dosVeces = true;
      notas.push(tr("hardboiled.UI.AmbosCanonesElDanoSeAplica"));
    }
  }
  if (critico) notas.unshift(arma ? tr("hardboiled.UI.ImpactoCriticoDanoMaximoDelArma") : tr("hardboiled.UI.ImpactoCriticoSinArmasPegada3"));

  const total = calcularDanio(partes, 0);
  const datos = {
    tarjeta: "danio",
    actor: d.actor,
    arma: d.arma,
    titulo: arma ? arma.name : tr("hardboiled.UI.Punetazo2"),
    formula: [arma?.system.danio, cuerpo ? `Pegada` : null].filter(Boolean).join(" + "),
    partes,
    dadosTexto: dados.length ? dados.join(" · ") : "—",
    desglose,
    total,
    critico,
    ko,
    notas,
    objetivos: objetivos.map(o => {
      const a = actorDesdeUuid(o.uuid) ?? actorDesdeUuid(o.actorUuid);
      const rd = rdDe(a);
      return { uuid: o.uuid, actorUuid: o.actorUuid, nombre: o.nombre, img: o.img, rd, cantidad: calcularDanio(partes, rd), aplicado: false };
    })
  };
  return crearTarjeta(datos, { actor, rolls: roll ? [roll] : [] });
}

/** Bala perdida: el DJ asigna números del 1 al 10 a los adyacentes. */
export async function balaPerdida(message) {
  const roll = await new Roll("1d10").evaluate();
  return crearTarjeta({
    tarjeta: "nota",
    estilo: "telegrama",
    titulo: tr("hardboiled.UI.BalaPerdida"),
    cuerpo: `<p>${tr("hardboiled.UI.ElDjAsignaDosNumerosDel")}</p><p class="hb-grande">${roll.total}</p><p>${tr("hardboiled.UI.SiElNumeroNoEstaAsignado")}</p>`
  }, { rolls: [roll], speaker: message.speaker });
}

/** Aplica el daño de una tarjeta a uno de sus objetivos. */
export async function aplicarDanioTarjeta(message, indice) {
  const d = message.flags[SYSTEM_ID];
  const o = d.objetivos?.[indice];
  if (!o) return;
  if (o.aplicado) return ui.notifications.info(tr("hardboiled.UI.EseDanoYaSeAplico"));
  const actor = actorDesdeUuid(o.uuid) ?? actorDesdeUuid(o.actorUuid);
  if (!actor) return ui.notifications.warn(tr("hardboiled.UI.NoSeEncuentraElObjetivo"));
  const payload = { messageId: message.id, indice };
  return ejecutarComoGM("aplicarDanio", payload, actor.isOwner && message.canUserModify(game.user, "update"));
}

registrarAccionGM("aplicarDanio", async ({ messageId, indice }) => {
  const message = game.messages.get(messageId);
  const d = foundry.utils.deepClone(message?.flags[SYSTEM_ID]);
  const o = d?.objetivos?.[indice];
  if (!o || o.aplicado) return;
  const actor = actorDesdeUuid(o.uuid) ?? actorDesdeUuid(o.actorUuid);
  if (!actor) return;
  o.aplicado = true;
  await refrescarTarjeta(message, d);
  await actor.aplicarDanio(o.cantidad, { ko: d.ko, origen: d.titulo });
});

/** Aplica el daño de la tarjeta a los tokens seleccionados (DJ o propietarios). */
export async function aplicarASeleccionados(message, factor = 1) {
  const d = message.flags[SYSTEM_ID];
  const tokens = canvas.tokens?.controlled ?? [];
  if (!tokens.length) return ui.notifications.warn(tr("hardboiled.UI.SeleccionaUnoOMasTokens"));
  for (const t of tokens) {
    if (!t.actor?.isOwner) continue;
    const cantidad = factor < 0
      ? d.total
      : Math.floor(calcularDanio(d.partes, rdDe(t.actor)) * factor);
    if (factor < 0) await t.actor.curar(cantidad);
    else await t.actor.aplicarDanio(cantidad, { ko: d.ko, origen: d.titulo });
  }
}

/* -------------------------------------------- */
/*  Explosivos y venenos                         */
/* -------------------------------------------- */

/** Detona un explosivo: muestra los radios y permite tirar Suerte y daño. */
export async function detonar(actor, item) {
  const s = item.system;
  const objetivos = objetivosActuales();
  const datos = {
    tarjeta: "nota",
    estilo: "explosion",
    titulo: item.name,
    img: item.img,
    actor: actor ? { uuid: actor.uuid, nombre: actor.name, img: actor.img } : null,
    cuerpo: `<dl class="hb-dl">
      <dt>${tr("hardboiled.UI.RadioPrincipal")}</dt><dd>${tr("hardboiled.UI.RadioprincipalMSuerteSuertemodOMuerte", { radioPrincipal: s.radioPrincipal, suerteMod: conSigno(s.suerteMod), p: s.danioPrincipal || tr("hardboiled.UI.SinDano") })}</dd>
      ${s.radioSecundario ? `<dt>${tr("hardboiled.UI.RadioSecundario")}</dt><dd>${tr("hardboiled.UI.RadiosecundarioMMasPP2P3", { radioSecundario: s.radioSecundario, p: s.suerteSecundario ? tr("hardboiled.UI.SuerteSuertemodO", { suerteMod: conSigno(s.suerteMod) }) : "", p2: s.danioSecundario || "—", p3: s.suerteSecundario ? tr("hardboiled.UI.NadaSiSeSupera") : "" })}</dd>` : ""}
      ${s.arrojadizo && actor ? `<dt>${tr("hardboiled.UI.AlcanceDeLanzamiento")}</dt><dd>${actor.system.lanzamiento.parabola} m</dd>` : ""}
    </dl>${s.notas ? `<p>${s.notas}</p>` : ""}`,
    botones: [
      ...(s.arrojadizo && actor ? [{ accion: "hb-control", label: tr("hardboiled.UI.LanzarDestrezaParabolaM", { parabola: actor.system.lanzamiento.parabola }), datos: { tipo: "atributo", clave: "destreza", contexto: tr("hardboiled.UI.LanzarNameSiFallaCaeDesviado", { name: item.name }) } }] : []),
      { accion: "hb-explosion-suerte", label: tr("hardboiled.UI.SuerteRadioPrincipal"), datos: { mod: s.suerteMod } },
      ...(s.danioPrincipal ? [{ accion: "hb-explosion-danio", label: tr("hardboiled.UI.DanoDanioprincipal", { danioPrincipal: s.danioPrincipal }), datos: { formula: s.danioPrincipal } }] : []),
      ...(s.danioSecundario ? [{ accion: "hb-explosion-danio", label: tr("hardboiled.UI.DanoSecundarioDaniosecundario", { danioSecundario: s.danioSecundario }), datos: { formula: s.danioSecundario } }] : [])
    ],
    objetivos
  };
  if (s.cantidad > 0 && actor?.isOwner) await item.update({ "system.cantidad": s.cantidad - 1 });
  return crearTarjeta(datos, { actor });
}

/** Daño plano de explosión o veneno: se aplica a los tokens seleccionados. */
export async function danioSimple(formula, titulo, speaker) {
  const roll = await new Roll(formula).evaluate();
  const dados = roll.dice.flatMap(x => x.results.map(r => r.result));
  const plano = roll.total - dados.reduce((a, b) => a + b, 0);
  const datos = {
    tarjeta: "danio",
    titulo,
    formula,
    partes: { dados, caras: 10, plano, pegada: 0, extra: 0, critico: false, mitad: false, dividir: 1, sinArma: true },
    dadosTexto: dados.join(" · ") || "—",
    desglose: [],
    total: roll.total,
    notas: [tr("hardboiled.UI.SeleccionaLosTokensAfectadosYAplica")],
    objetivos: []
  };
  return crearTarjeta(datos, { rolls: [roll], speaker });
}

/** Control de Vigor contra un veneno. */
export async function resistirVeneno(actor, veneno) {
  const s = veneno.system;
  const botonesExito = s.danioSupera ? [{ accion: "hb-danio-simple", label: tr("hardboiled.UI.DanoDaniosupera", { danioSupera: s.danioSupera }), datos: { formula: s.danioSupera, titulo: veneno.name } }] : [];
  const botonesFallo = s.danioFalla ? [{ accion: "hb-danio-simple", label: tr("hardboiled.UI.DanoDaniofalla", { danioFalla: s.danioFalla }), datos: { formula: s.danioFalla, titulo: veneno.name } }] : [];
  if (/suerte/i.test(s.efectoFalla)) botonesFallo.push({ accion: "hb-suerte", label: tr("hardboiled.UI.ControlDeSuerte"), datos: { mod: Number(s.efectoFalla.match(/([+-−]\s?\d+)\s?%/)?.[1]?.replace("−", "-").replace(/\s/g, "")) || 0, contexto: tr("hardboiled.UI.VenenoName", { name: veneno.name }) } });
  return control(actor, {
    tipo: "atributo",
    clave: "vigor",
    contexto: tr("hardboiled.UI.ResistirName", { name: veneno.name }),
    mods: s.modVigor ? [{ label: veneno.name, value: s.modVigor }] : [],
    notasExito: [s.efectoSupera || tr("hardboiled.UI.SinEfectos")],
    notasFallo: [s.efectoFalla || "—"],
    botonesExito,
    botonesFallo
  });
}

registraDatos({ BANDAS });
