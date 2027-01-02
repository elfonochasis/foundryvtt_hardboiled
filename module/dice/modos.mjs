/**
 * Modos de visibilidad de los mensajes.
 *
 * Foundry v14 sustituye los «roll modes» (publicroll, gmroll, blindroll, selfroll)
 * por «message modes» (public, gm, blind, self), guardados en `core.messageMode`
 * y aplicados con `ChatMessage.applyMode`. En v13 sólo existe la API antigua.
 * Este módulo trabaja siempre con las claves nuevas y traduce cuando hace falta.
 */

const ANTIGUO_A_NUEVO = { publicroll: "public", roll: "public", gmroll: "gm", blindroll: "blind", selfroll: "self" };
const NUEVO_A_ANTIGUO = { public: "publicroll", gm: "gmroll", blind: "blindroll", self: "selfroll" };

/** ¿Expone el núcleo la API de modos de mensaje (v14+)? */
export const modosNuevos = () => !!CONFIG.ChatMessage?.modes && typeof ChatMessage.applyMode === "function";

/** Normaliza cualquier clave (antigua o nueva) a la clave nueva. */
export function normalizarModo(modo) {
  if (!modo) return "public";
  return ANTIGUO_A_NUEVO[modo] ?? modo;
}

/** Clave nativa del núcleo en ejecución para un modo dado. */
function nativo(modo) {
  const n = normalizarModo(modo);
  return modosNuevos() ? n : (NUEVO_A_ANTIGUO[n] ?? "publicroll");
}

/** Modo que el usuario tiene seleccionado en el chat, en clave nueva. */
export function modoActual() {
  try {
    if (modosNuevos()) return normalizarModo(game.settings.get("core", "messageMode"));
  } catch (err) { /* ajuste ausente */ }
  return normalizarModo(game.settings.get("core", "rollMode")); // v13:
}

/** Opciones para un <select>: {clave nueva: etiqueta}. */
export function opcionesDeModo() {
  const fuente = modosNuevos() ? CONFIG.ChatMessage.modes : CONFIG.Dice.rollModes; // v13:
  return Object.fromEntries(Object.entries(fuente).map(([k, v]) =>
    [normalizarModo(k), game.i18n.localize(typeof v === "string" ? v : v.label)]));
}

/** Aplica el modo a los datos de un mensaje antes de crearlo. */
export function aplicarModo(datosMensaje, modo) {
  const clave = nativo(modo ?? modoActual());
  if (modosNuevos()) ChatMessage.applyMode(datosMensaje, clave);
  else ChatMessage.applyRollMode(datosMensaje, clave); // v13:
  return datosMensaje;
}

/** Destinatarios y ocultación para Dice So Nice. */
export function visibilidadDados(modo) {
  const n = normalizarModo(modo ?? modoActual());
  if (n === "self") return { whisper: [game.user], blind: false };
  if (n === "gm") return { whisper: game.users.filter(u => u.isGM), blind: false };
  if (n === "blind") return { whisper: game.users.filter(u => u.isGM), blind: true };
  return { whisper: null, blind: false };
}
