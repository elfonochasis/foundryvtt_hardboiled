import { PATH, SYSTEM_ID } from "./config.mjs";
import { RETRATOS_ANTIGUOS, RETRATO_ACTUAL } from "./documents/actor.mjs";
import { t as tr } from "./i18n.mjs";

/** Sustituye una ruta de retrato antiguo por la nueva. */
function rutaNueva(ruta) {
  const m = ruta?.match(RETRATOS_ANTIGUOS);
  return m ? `${PATH}/icons/${RETRATO_ACTUAL[m[1]]}.svg` : null;
}

/**
 * Migración al cargar el mundo (solo el DJ activo):
 * cambia los retratos por defecto antiguos de actores, prototipos y tokens de escena.
 */
export async function migrarMundo() {
  if (!game.user.isActiveGM) return;
  let cambios = 0;

  for (const actor of game.actors) {
    const upd = {};
    const img = rutaNueva(actor.img);
    const tok = rutaNueva(actor.prototypeToken?.texture?.src);
    if (img) upd.img = img;
    if (tok) upd["prototypeToken.texture.src"] = tok;
    if (!foundry.utils.isEmpty(upd)) { await actor.update(upd); cambios++; }
  }

  for (const escena of game.scenes) {
    const upds = [];
    for (const t of escena.tokens) {
      const src = rutaNueva(t.texture?.src);
      const delta = {};
      if (src) delta["texture.src"] = src;
      const imgDelta = rutaNueva(t.delta?.img);
      if (imgDelta) delta["delta.img"] = imgDelta;
      if (!foundry.utils.isEmpty(delta)) upds.push({ _id: t.id, ...delta });
    }
    if (upds.length) { await escena.updateEmbeddedDocuments("Token", upds); cambios += upds.length; }
  }

  if (cambios) ui.notifications.info(tr("hardboiled.UI.HardboiledCambiosRetratoSActualizadosAl", { cambios }));
  await game.settings.set(SYSTEM_ID, "versionMigrada", game.system.version);
}
