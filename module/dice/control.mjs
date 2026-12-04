import { HB, PATH, SYSTEM_ID, tableValue } from "../config.mjs";
import {
  crearTarjeta, refrescarTarjeta, registrarAccionGM, ejecutarComoGM,
  actorDesdeUuid, objetivosActuales, mostrarDados
} from "./chat.mjs";

const { renderTemplate } = foundry.applications.handlebars;
const { DialogV2 } = foundry.applications.api;
const FormDataExtended = foundry.applications.ux.FormDataExtended;

/* -------------------------------------------- */
/*  Evaluación                                   */
/* -------------------------------------------- */

/** ¿Es crítico? Depende de la regla elegida en la configuración. */
export function esCritico(tirada, objetivo) {
  if (tirada > objetivo) return false;
  const regla = game.settings.get(SYSTEM_ID, "reglaCritico");
  if (regla === "bajo") return tirada <= 5;
  return objetivo - tirada <= 4;
}

/** Evalúa una tirada D100 contra un valor objetivo. */
export function evaluar(tirada, objetivo) {
  const exito = tirada <= objetivo;
  return {
    tirada,
    objetivo,
    exito,
    ne: exito ? tirada : 0,
    critico: exito && esCritico(tirada, objetivo),
    margen: objetivo - tirada
  };
}

/** Sello de goma que se estampa en la tarjeta. */
export function sello(res, { ataque = false, encasquillada = false } = {}) {
  if (encasquillada) return { texto: "Encasquillada", clase: "negro" };
  if (res.critico && ataque) return { texto: "Crítico", clase: "rojo doble" };
  if (res.exito) return { texto: "Éxito", clase: "verde" };
  return { texto: "Fracaso", clase: "rojo" };
}

/** Suma de modificadores activos. */
export function sumaMods(mods) {
  return mods.reduce((t, m) => t + (Number(m.value) || 0), 0);
}

/** Formatea un modificador con signo. */
export function conSigno(n) {
  n = Number(n) || 0;
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "±0";
}

/** Modos de tirada como {clave: etiqueta} (en v13 son objetos {label, icon}). */
export function modosDeTirada() {
  return Object.fromEntries(Object.entries(CONFIG.Dice.rollModes).map(([k, v]) =>
    [k, game.i18n.localize(typeof v === "string" ? v : v.label)]));
}

/* -------------------------------------------- */
/*  Diálogo                                      */
/* -------------------------------------------- */

/**
 * Muestra el diálogo de un control y devuelve los datos del formulario.
 * @returns {Promise<object|null>}
 */
export async function dialogo(titulo, plantilla, contexto, { etiquetaBoton = "Tirar", ancho = 420 } = {}) {
  const content = await renderTemplate(plantilla, {
    ...contexto,
    dificultades: HB.dificultades,
    rollModes: modosDeTirada(),
    rollMode: game.settings.get("core", "rollMode"),
    virtudesVicios: game.settings.get(SYSTEM_ID, "virtudesVicios")
  });
  return DialogV2.wait({
    window: { title: titulo, icon: "fa-solid fa-dice-d10" },
    classes: ["hardboiled", "hb-dialogo"],
    position: { width: ancho },
    content,
    buttons: [{
      action: "tirar",
      label: etiquetaBoton,
      icon: "fa-solid fa-dice",
      default: true,
      callback: (event, button) => new FormDataExtended(button.form).object
    }, {
      action: "cancelar",
      label: "Cancelar"
    }],
    rejectClose: false
  }).then(r => {
    if (!r || typeof r !== "object") return null;
    r.modsVirtud = [];
    if (r.virtudFavor) r.modsVirtud.push({ label: "Virtud o vicio a favor", value: 20 });
    if (r.virtudContra) r.modsVirtud.push({ label: "Virtud o vicio en contra", value: -20 });
    return r;
  });
}

/** Lee del formulario los modificadores automáticos marcados. */
function modsDesdeFormulario(datos, automaticos) {
  const mods = [];
  automaticos.forEach((m, i) => {
    if (datos[`auto${i}`]) mods.push({ label: m.label, value: m.value });
  });
  const dif = HB.dificultades[datos.dificultad];
  if (dif && dif.mod) mods.push({ label: dif.label, value: dif.mod });
  const libre = Number(datos.mod) || 0;
  if (libre) mods.push({ label: "Modificador", value: libre });
  mods.push(...(datos.modsVirtud ?? []));
  return mods;
}

/* -------------------------------------------- */
/*  Control básico                               */
/* -------------------------------------------- */

/**
 * Realiza un control de Atributo o Habilidad.
 * @param {Actor} actor
 * @param {object} opciones
 * @param {"atributo"|"habilidad"} opciones.tipo
 * @param {string} opciones.clave
 * @param {boolean} [opciones.rapido]       Omitir el diálogo.
 * @param {object[]} [opciones.mods]        Modificadores extra.
 * @param {string} [opciones.contexto]      Texto de contexto (p. ej. "Evitar la muerte").
 * @param {string} [opciones.alFallar]      Estado a aplicar si falla.
 * @param {object[]} [opciones.botonesExito] Botones que aparecen en la tarjeta si hay éxito.
 * @param {object[]} [opciones.botonesFallo] Botones que aparecen si falla.
 * @param {object[]} [opciones.objetivos]   Objetivos forzados para un control opuesto.
 * @param {string} [opciones.tipoOpuesto]   "social" | "generico".
 */
export async function control(actor, opciones = {}) {
  const { tipo, clave } = opciones;
  const rasgo = actor.valorRasgo(tipo, clave);
  if (!rasgo) return null;

  const automaticos = actor.modificadoresAutomaticos(tipo, clave);
  const extras = opciones.mods ?? [];
  const esSocial = tipo === "habilidad" && HB.habilidadesSociales.includes(clave);
  let objetivos = opciones.objetivos ?? objetivosActuales().filter(o => o.actorUuid !== actor.uuid);
  const tipoOpuesto = opciones.tipoOpuesto ?? (esSocial ? "social" : "generico");

  let datosForm = {
    dificultad: "normal", mod: 0, rollMode: game.settings.get("core", "rollMode"),
    opuesto: !!opciones.objetivos || (esSocial && objetivos.length > 0),
    atributoBase: HB.habilidades[clave]?.atributo
  };
  automaticos.forEach((m, i) => datosForm[`auto${i}`] = true);

  if (!opciones.rapido) {
    const titulo = `${actor.name} — ${rasgo.etiqueta}`;
    const r = await dialogo(titulo, `${PATH}/templates/dialog/control.hbs`, {
      rasgo, automaticos, extras, objetivos, esSocial,
      contexto: opciones.contexto,
      atributos: HB.atributos,
      opuestoMarcado: datosForm.opuesto,
      forzado: !!opciones.objetivos,
      conSigno
    });
    if (!r) return null;
    datosForm = { ...datosForm, ...r };
  }

  // Sin la Habilidad: decenas del Atributo como unidades
  let base = rasgo.base;
  const notas = [];
  if (rasgo.sinHabilidad) {
    const attr = datosForm.atributoBase in HB.atributos ? datosForm.atributoBase : HB.habilidades[clave].atributo;
    base = Math.floor(actor.system.atributo(attr) / 10);
    notas.push(`Sin la Habilidad: decenas de ${HB.atributos[attr].label} como unidades.`);
  }

  const mods = [...extras, ...modsDesdeFormulario(datosForm, automaticos)];
  const objetivo = base + sumaMods(mods);
  const roll = await new Roll("1d100").evaluate();
  const res = evaluar(roll.total, objetivo);

  const datos = {
    tarjeta: "control",
    clase: tipo,
    actor: { uuid: actor.uuid, nombre: actor.name, img: actor.img },
    titulo: rasgo.etiqueta,
    subtitulo: tipo === "atributo" ? "Control de Atributo" : tipo === "moral" ? "Moralidad e Inmoralidad" : "Control de Habilidad",
    contexto: opciones.contexto ?? null,
    rasgo: { tipo, clave },
    base,
    mods: mods.map(m => ({ label: m.label, value: m.value, txt: conSigno(m.value) })),
    ...res,
    sello: sello(res),
    notas,
    alFallar: opciones.alFallar ?? null,
    botones: res.exito ? (opciones.botonesExito ?? []) : (opciones.botonesFallo ?? []),
    opuesto: null
  };

  if (opciones.sorpresa && !res.exito) {
    const prolongada = game.settings.get(SYSTEM_ID, "sorpresaProlongada");
    const turnos = prolongada ? tableValue(HB.tablas.sorpresa, roll.total - actor.system.atributo("perspicacia")) : 1;
    datos.notas.push(`Sorprendido durante ${turnos} turno${turnos > 1 ? "s" : ""}: no puede actuar, aunque sí parar o esquivar${prolongada ? " (salvo en el primer turno, si el DJ lo decide)" : ""}.`);
    await aplicarConsecuencia(actor, "sorprendido");
  } else if (opciones.sorpresa) {
    datos.notas.push("No le pillan desprevenido: actúa con normalidad en el primer turno.");
  }
  if (res.exito && opciones.notasExito) datos.notas.push(...opciones.notasExito);
  if (!res.exito && opciones.notasFallo) datos.notas.push(...opciones.notasFallo);
  if (datos.alFallar && !res.exito) await aplicarConsecuencia(actor, datos.alFallar);

  if (datosForm.opuesto && objetivos.length) {
    datos.opuesto = {
      tipo: tipoOpuesto,
      defensas: tipoOpuesto === "social"
        ? [{ id: "resistir", label: "Resistir" }]
        : [{ id: "oponer", label: "Oponerse" }],
      objetivos: objetivos.map(o => ({ ...o, resultado: null, desenlace: null }))
    };
  }

  return crearTarjeta(datos, { actor, rolls: [roll], rollMode: datosForm.rollMode });
}

/** Aplica un estado tras un control fallido (inconsciencia, muerte…). */
export async function aplicarConsecuencia(actor, estado) {
  if (!estado || !actor) return;
  if (actor.isOwner) return actor.toggleStatusEffect(estado, { active: true });
  return ejecutarComoGM("estado", { actorUuid: actor.uuid, estado, activo: true });
}

registrarAccionGM("estado", async ({ actorUuid, estado, activo }) => {
  const actor = actorDesdeUuid(actorUuid);
  await actor?.toggleStatusEffect(estado, { active: activo });
});

/* -------------------------------------------- */
/*  Controles opuestos                           */
/* -------------------------------------------- */

/** Opciones de defensa disponibles para un actor según el tipo de control. */
export function opcionesDefensa(actor, datos, idDefensa) {
  const op = datos.opuesto;
  if (op.tipo === "social") {
    const opciones = [{ id: "carisma", label: "Carisma", tipo: "atributo", clave: "carisma" }];
    const extra = new Set();
    for (const dote of actor.itemTypes.dote ?? []) for (const h of dote.system.resiste) extra.add(h);
    for (const h of extra) {
      opciones.push({ id: h, label: `${HB.habilidades[h].label} (Dote)`, tipo: "habilidad", clave: h });
    }
    return opciones;
  }
  if (op.tipo === "cuerpo") {
    const defensa = op.defensas.find(d => d.id === idDefensa);
    if (!defensa) return [];
    if (defensa.id === "parar") {
      let bono = 0;
      for (const arma of actor.itemTypes.arma ?? []) {
        if (arma.system.equipada) bono = Math.max(bono, Number(arma.system.parada) || 0);
      }
      if (bono) return [{ ...defensa, bono, bonoLabel: "Arma o escudo para parar" }];
    }
    return [defensa];
  }
  if (op.evitar) return [{ id: "destreza", label: "Destreza (evitar los disparos)", tipo: "atributo", clave: "destreza" }];
  // Genérico: sugerido primero y luego cualquier rasgo
  const opciones = [];
  const sugerido = HB.oposicionSugerida[datos.rasgo?.clave];
  if (sugerido) opciones.push({ ...sugerido, id: `s-${sugerido.clave}` });
  for (const [k, a] of Object.entries(HB.atributos)) opciones.push({ id: `a-${k}`, label: a.label, tipo: "atributo", clave: k });
  for (const [k, h] of Object.entries(HB.habilidades)) opciones.push({ id: `h-${k}`, label: h.label, tipo: "habilidad", clave: k });
  return opciones;
}

/** El objetivo de un control opuesto realiza su tirada. */
export async function defender(message, indice, idDefensa) {
  const datos = foundry.utils.deepClone(message.flags[SYSTEM_ID]);
  const obj = datos.opuesto?.objetivos?.[indice];
  if (!obj) return;
  const actor = actorDesdeUuid(obj.uuid) ?? actorDesdeUuid(obj.actorUuid);
  if (!actor) return ui.notifications.warn("No se encuentra al actor objetivo.");
  if (!actor.isOwner) return ui.notifications.warn("Solo quien controla a ese personaje puede responder.");
  if (obj.resultado) return ui.notifications.info("Ese personaje ya ha respondido.");

  if (idDefensa === "ninguna") {
    const resultado = { etiqueta: "Sin defensa", sinDefensa: true, exito: false, ne: 0, critico: false, tirada: null, objetivo: null };
    return ejecutarComoGM("defensa", { messageId: message.id, indice, resultado }, message.canUserModify(game.user, "update"));
  }

  const opciones = opcionesDefensa(actor, datos, idDefensa);
  if (!opciones.length) return;
  const primera = opciones[0];
  const automaticosPor = o => o.tipo === "libre" ? [] : actor.modificadoresAutomaticos(o.tipo, o.clave);

  const r = await dialogo(`${actor.name} — ${datos.opuesto.tipo === "social" ? "Resistir" : "Responder"}`,
    `${PATH}/templates/dialog/defensa.hbs`, {
      actor, opciones, unica: opciones.length === 1,
      atacante: datos.actor.nombre, titulo: datos.titulo,
      automaticos: automaticosPor(primera), conSigno
    }, { etiquetaBoton: "Tirar", ancho: 380 });
  if (!r) return;

  const opcion = opciones.find(o => o.id === r.opcion) ?? primera;
  const automaticos = automaticosPor(opcion);
  const rasgo = opcion.tipo === "libre"
    ? { base: Number(opcion.valor) || 0, etiqueta: opcion.label }
    : actor.valorRasgo(opcion.tipo, opcion.clave);
  let base = rasgo.base;
  if (rasgo.sinHabilidad) base = Math.floor(actor.system.atributo(HB.habilidades[opcion.clave].atributo) / 10);
  const mods = [];
  if (opcion.bono) mods.push({ label: opcion.bonoLabel ?? "Bonificador", value: opcion.bono });
  // Solo se aplican los automáticos de la primera opción si coincide
  if (opcion.id === primera.id) automaticos.forEach((m, i) => { if (r[`auto${i}`]) mods.push(m); });
  else mods.push(...automaticos);
  const dif = HB.dificultades[r.dificultad];
  if (dif?.mod) mods.push({ label: dif.label, value: dif.mod });
  if (Number(r.mod)) mods.push({ label: "Modificador", value: Number(r.mod) });
  mods.push(...(r.modsVirtud ?? []));

  const objetivo = base + sumaMods(mods);
  const roll = await new Roll("1d100").evaluate();
  await mostrarDados(roll, r.rollMode);
  const resultado = {
    etiqueta: opcion.label,
    base,
    mods: mods.map(m => ({ label: m.label, value: m.value, txt: conSigno(m.value) })),
    ...evaluar(roll.total, objetivo)
  };
  return ejecutarComoGM("defensa", { messageId: message.id, indice, resultado }, message.canUserModify(game.user, "update"));
}

registrarAccionGM("defensa", async ({ messageId, indice, resultado }) => {
  const message = game.messages.get(messageId);
  if (!message) return;
  const datos = foundry.utils.deepClone(message.flags[SYSTEM_ID]);
  const obj = datos.opuesto?.objetivos?.[indice];
  if (!obj || obj.resultado) return;
  obj.resultado = resultado;
  obj.desenlace = resolverOpuesto(datos, obj);
  await refrescarTarjeta(message, datos);
});

/**
 * Determina el ganador de un control opuesto.
 * En cuerpo a cuerpo, un impacto crítico solo se evita con otro crítico.
 */
export function resolverOpuesto(datos, obj) {
  const A = datos;
  const D = obj.resultado;
  const cuerpo = datos.opuesto.tipo === "cuerpo";
  let ganador;
  let critico = false;

  if (D.sinDefensa) {
    ganador = A.exito ? "atacante" : "nadie";
    critico = A.exito && A.critico;
  } else if (cuerpo && A.exito && A.critico && !(D.exito && D.critico)) {
    ganador = "atacante";
    critico = true;
  } else if (cuerpo && D.exito && D.critico && !(A.exito && A.critico)) {
    ganador = "defensor";
  } else if (A.exito && D.exito) {
    ganador = A.ne > D.ne ? "atacante" : A.ne < D.ne ? "defensor" : "empate";
    critico = ganador === "atacante" && A.critico && cuerpo;
  } else if (A.exito) {
    ganador = "atacante";
    critico = cuerpo && A.critico;
  } else if (D.exito) {
    ganador = "defensor";
  } else {
    ganador = "nadie";
  }

  const textos = {
    social: {
      atacante: `${obj.nombre} queda convencido.`,
      defensor: `${obj.nombre} resiste y puede invertir el conflicto.`,
      empate: "Empate: el DJ interpreta la escena.",
      nadie: "Nadie convence a nadie."
    },
    cuerpo: {
      atacante: critico ? "¡Impacto crítico!" : "Impacta.",
      defensor: D.sinDefensa ? "Falla." : `${obj.nombre} lo evita (${D.etiqueta}).`,
      empate: "Empate: el golpe no llega a entrar.",
      nadie: "Ambos fallan: el golpe no entra."
    },
    generico: {
      atacante: `Gana ${datos.actor.nombre}.`,
      defensor: `Gana ${obj.nombre}.`,
      empate: "Empate: el DJ interpreta la escena.",
      nadie: "Ambos fallan."
    }
  };
  const t = textos[datos.opuesto.tipo] ?? textos.generico;
  return { ganador, critico, texto: t[ganador] };
}

/* -------------------------------------------- */
/*  Inversión de un conflicto social             */
/* -------------------------------------------- */

/** El que resistió intenta ahora convencer al iniciador. */
export async function invertirConflicto(message, indice) {
  const datos = message.flags[SYSTEM_ID];
  const obj = datos.opuesto?.objetivos?.[indice];
  const actor = actorDesdeUuid(obj?.uuid) ?? actorDesdeUuid(obj?.actorUuid);
  if (!actor?.isOwner) return ui.notifications.warn("Solo quien controla a ese personaje puede invertir el conflicto.");
  const iniciador = await fromUuid(datos.actor.uuid);
  if (!iniciador) return;

  const r = await DialogV2.wait({
    window: { title: `${actor.name} — Invertir el conflicto` },
    classes: ["hardboiled", "hb-dialogo"],
    content: `<p class="hb-dialogo-texto">¿Con qué Habilidad social intenta ${actor.name} convencer a ${iniciador.name}?</p>
      <div class="hb-campo"><select name="habilidad">${HB.habilidadesSociales.map(h =>
        `<option value="${h}">${HB.habilidades[h].label} (${actor.system.habilidad(h)}%)</option>`).join("")}</select></div>`,
    buttons: [{ action: "ok", label: "Continuar", default: true, callback: (e, b) => new FormDataExtended(b.form).object }],
    rejectClose: false
  });
  if (!r?.habilidad) return;
  const tok = iniciador.getActiveTokens?.()[0];
  return control(actor, {
    tipo: "habilidad",
    clave: r.habilidad,
    contexto: `Invierte el conflicto social contra ${iniciador.name}`,
    tipoOpuesto: "social",
    objetivos: [{
      uuid: tok?.document.uuid ?? iniciador.uuid,
      actorUuid: iniciador.uuid,
      nombre: iniciador.name,
      img: iniciador.img
    }]
  });
}

/* -------------------------------------------- */
/*  Controles de grupo                           */
/* -------------------------------------------- */

/**
 * Control de grupo: cada participante que tiene éxito da +10% al conductor
 * del esfuerzo y cada fallo resta −10%. Usa los tokens seleccionados; el primero conduce.
 */
export async function controlGrupo() {
  const tokens = (canvas.tokens?.controlled ?? []).filter(t => t.actor);
  if (tokens.length < 2) return ui.notifications.warn("Selecciona al menos dos tokens: el conductor del esfuerzo y quienes le ayudan.");
  const rasgos = [
    ...Object.entries(HB.atributos).map(([k, a]) => ({ id: `atributo.${k}`, label: a.label })),
    ...Object.entries(HB.habilidades).map(([k, h]) => ({ id: `habilidad.${k}`, label: h.label }))
  ];
  const r = await DialogV2.wait({
    window: { title: "Control de grupo", icon: "fa-solid fa-people-group" },
    classes: ["hardboiled", "hb-dialogo"],
    position: { width: 400 },
    content: `<div class="hb-dialogo-cuerpo">
      <label class="hb-campo"><span>Conductor del esfuerzo</span><select name="lider">${tokens.map(t => `<option value="${t.id}">${t.name}</option>`).join("")}</select></label>
      <label class="hb-campo"><span>Rasgo</span><select name="rasgo">${rasgos.map(x => `<option value="${x.id}">${x.label}</option>`).join("")}</select></label>
      <p class="hb-dialogo-nota">Los demás tiran primero: +10% por cada éxito y −10% por cada fallo para el conductor.</p>
    </div>`,
    buttons: [{ action: "ok", label: "Tirar", default: true, callback: (e, b) => new FormDataExtended(b.form).object }, { action: "cancelar", label: "Cancelar" }],
    rejectClose: false
  });
  if (!r?.rasgo) return null;
  const [tipo, clave] = r.rasgo.split(".");
  const lider = tokens.find(t => t.id === r.lider) ?? tokens[0];
  const notas = [];
  let mod = 0;
  for (const t of tokens.filter(x => x !== lider)) {
    const rasgo = t.actor.valorRasgo(tipo, clave);
    let base = rasgo.base;
    if (rasgo.sinHabilidad) base = Math.floor(t.actor.system.atributo(HB.habilidades[clave].atributo) / 10);
    const objetivo = base + sumaMods(t.actor.modificadoresAutomaticos(tipo, clave));
    const roll = await new Roll("1d100").evaluate();
    await mostrarDados(roll);
    const ok = roll.total <= objetivo;
    mod += ok ? 10 : -10;
    notas.push(`${t.name}: ${roll.total} contra ${objetivo} → ${ok ? "ayuda (+10%)" : "estorba (−10%)"}`);
  }
  return control(lider.actor, {
    tipo, clave,
    contexto: `Control de grupo (${tokens.length} participantes)`,
    mods: mod ? [{ label: "Ayuda del grupo", value: mod }] : [],
    notasExito: notas,
    notasFallo: notas
  });
}
