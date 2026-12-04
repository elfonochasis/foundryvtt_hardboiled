import { SYSTEM_ID, PATH } from "../config.mjs";

const { renderTemplate } = foundry.applications.handlebars;

export const SOCKET = `system.${SYSTEM_ID}`;

/** Plantilla para cada tipo de tarjeta. */
export const TARJETAS = {
  control: `${PATH}/templates/chat/control.hbs`,
  danio: `${PATH}/templates/chat/danio.hbs`,
  dote: `${PATH}/templates/chat/dote.hbs`,
  parte: `${PATH}/templates/chat/parte.hbs`,
  nota: `${PATH}/templates/chat/nota.hbs`,
  iniciativa: `${PATH}/templates/chat/iniciativa.hbs`
};

/** Renderiza el HTML de una tarjeta a partir de sus datos. */
export async function renderTarjeta(datos) {
  const plantilla = TARJETAS[datos.tarjeta] ?? TARJETAS.nota;
  return renderTemplate(plantilla, datos);
}

/** Crea un mensaje de chat con una tarjeta de Hardboiled. */
export async function crearTarjeta(datos, { actor = null, rolls = [], rollMode = null, speaker = null, whisper = null, sonido = true } = {}) {
  const content = await renderTarjeta(datos);
  const msg = {
    speaker: speaker ?? ChatMessage.getSpeaker({ actor }),
    content,
    rolls: rolls.filter(Boolean),
    flags: { [SYSTEM_ID]: datos }
  };
  if (rolls.length && sonido) msg.sound = CONFIG.sounds.dice;
  if (whisper?.length) msg.whisper = whisper.map(u => u.id ?? u);
  else ChatMessage.applyRollMode(msg, rollMode ?? game.settings.get("core", "rollMode"));
  return ChatMessage.create(msg);
}

/** Vuelve a renderizar una tarjeta con datos nuevos. */
export async function refrescarTarjeta(message, datos) {
  const content = await renderTarjeta(datos);
  return message.update({ content, [`flags.${SYSTEM_ID}`]: datos });
}

/* -------------------------------------------- */
/*  Socket                                       */
/* -------------------------------------------- */

const manejadores = {};

/** Registra una acción que el DJ ejecutará cuando un jugador no tenga permisos. */
export function registrarAccionGM(nombre, fn) {
  manejadores[nombre] = fn;
}

/** Ejecuta la acción localmente si hay permisos; si no, la delega en el DJ activo. */
export async function ejecutarComoGM(nombre, payload, puedeLocal = false) {
  if (puedeLocal || game.user.isGM) return manejadores[nombre]?.(payload);
  if (!game.users.activeGM) {
    ui.notifications.warn("Hace falta un Director de Juego conectado para resolver esta acción.");
    return null;
  }
  game.socket.emit(SOCKET, { accion: nombre, payload, userId: game.user.id });
  return null;
}

export function activarSocket() {
  game.socket.on(SOCKET, async ({ accion, payload }) => {
    if (!game.user.isActiveGM) return;
    try {
      await manejadores[accion]?.(payload);
    } catch (err) {
      console.error(`Hardboiled | Error en la acción remota ${accion}`, err);
    }
  });
}

/* -------------------------------------------- */
/*  Utilidades                                   */
/* -------------------------------------------- */

/** Resuelve un actor a partir de un UUID de token o de actor. */
export function actorDesdeUuid(uuid) {
  if (!uuid) return null;
  const doc = fromUuidSync(uuid);
  if (!doc) return null;
  if (doc.documentName === "Token") return doc.actor;
  if (doc.documentName === "Actor") return doc;
  return null;
}

/** Información serializable de los objetivos actuales del usuario. */
export function objetivosActuales() {
  return Array.from(game.user.targets).map(t => ({
    uuid: t.document.uuid,
    actorUuid: t.actor?.uuid ?? null,
    nombre: t.name,
    img: t.document.texture.src,
    resultado: null,
    aplicado: false
  })).filter(o => o.actorUuid);
}

/** Token controlado o activo de un actor. */
export function tokenDe(actor) {
  if (!actor || !canvas?.ready) return null;
  const activos = actor.getActiveTokens(true);
  return activos.find(t => t.controlled) ?? activos[0] ?? null;
}

/** Distancia en unidades de escena entre dos tokens. */
export function distanciaEntre(a, b) {
  if (!a || !b || !canvas?.ready) return null;
  try {
    const res = canvas.grid.measurePath([a.center, b.center]);
    return Math.round(res.distance * 10) / 10;
  } catch (err) {
    return null;
  }
}

/** Muestra los dados en Dice So Nice si está activo. */
export async function mostrarDados(roll, rollMode) {
  if (!game.dice3d || !roll) return;
  const vis = rollMode ?? game.settings.get("core", "rollMode");
  let whisper = null, blind = false;
  if (["gmroll", "blindroll"].includes(vis)) whisper = ChatMessage.getWhisperRecipients("GM");
  if (vis === "blindroll") blind = true;
  if (vis === "selfroll") whisper = [game.user];
  await game.dice3d.showForRoll(roll, game.user, true, whisper, blind);
}
