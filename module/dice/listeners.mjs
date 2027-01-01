import { SYSTEM_ID } from "../config.mjs";
import { actorDesdeUuid, crearTarjeta } from "./chat.mjs";
import { control, defender, invertirConflicto } from "./control.mjs";
import { tirarDanio, aplicarDanioTarjeta, aplicarASeleccionados, balaPerdida, danioSimple } from "./combate.mjs";
import { t } from "../i18n.mjs";

/** Actor con el que actúa el usuario: token controlado o personaje asignado. */
function actorDelUsuario() {
  return canvas.tokens?.controlled?.[0]?.actor ?? game.user.character ?? null;
}

/** ¿Puede este usuario pulsar el botón? */
function puedeUsar(boton, message, datos) {
  if (game.user.isGM) return true;
  const accion = boton.dataset.action;
  const propio = () => actorDesdeUuid(datos.actor?.uuid)?.isOwner ?? message.isAuthor;
  switch (accion) {
    case "hb-defender":
    case "hb-invertir": {
      const o = datos.opuesto?.objetivos?.[Number(boton.dataset.indice)];
      return !!(actorDesdeUuid(o?.uuid) ?? actorDesdeUuid(o?.actorUuid))?.isOwner;
    }
    case "hb-aplicar": {
      const o = datos.objetivos?.[Number(boton.dataset.indice)];
      return !!(actorDesdeUuid(o?.uuid) ?? actorDesdeUuid(o?.actorUuid))?.isOwner;
    }
    case "hb-suerte":
      return boton.dataset.actor ? !!actorDesdeUuid(boton.dataset.actor)?.isOwner : true;
    case "hb-explosion-suerte":
    case "hb-explosion-danio":
    case "hb-aplicar-sel":
    case "hb-danio-simple":
      return true;
    case "hb-muerte":
      return false;
    default:
      return propio();
  }
}

/** Prepara una tarjeta de Hardboiled al mostrarse en el chat. */
export function prepararMensaje(message, html) {
  const datos = message.flags?.[SYSTEM_ID];
  if (!datos?.tarjeta) return;
  html.classList.add("hb-mensaje", `hb-mensaje-${datos.tarjeta}`);
  for (const boton of html.querySelectorAll("[data-action^='hb-']")) {
    if (!puedeUsar(boton, message, datos)) boton.remove();
  }
  html.querySelectorAll(".hb-acciones").forEach(div => { if (!div.children.length) div.remove(); });
  html.addEventListener("click", ev => {
    const boton = ev.target.closest("[data-action^='hb-']");
    if (!boton) return;
    ev.preventDefault();
    ev.stopPropagation();
    manejarBoton(boton, message).catch(err => console.error("Hardboiled |", err));
  });
}

async function manejarBoton(boton, message) {
  const ds = boton.dataset;
  const datos = message.flags[SYSTEM_ID];
  const indice = ds.indice !== undefined ? Number(ds.indice) : null;
  boton.disabled = true;
  try {
    switch (ds.action) {
      case "hb-defender": return await defender(message, indice, ds.defensa);
      case "hb-invertir": return await invertirConflicto(message, indice);
      case "hb-danio": return await tirarDanio(message, indice);
      case "hb-aplicar": return await aplicarDanioTarjeta(message, indice);
      case "hb-aplicar-sel": return await aplicarASeleccionados(message, Number(ds.factor) || 1);
      case "hb-bala-perdida": return await balaPerdida(message);
      case "hb-danio-simple": return await danioSimple(ds.formula, ds.titulo ?? t("hardboiled.UI.Dano"), message.speaker);
      case "hb-explosion-danio": return await danioSimple(ds.formula, datos.titulo, message.speaker);
      case "hb-explosion-suerte": {
        const actor = actorDelUsuario();
        if (!actor) return ui.notifications.warn(t("hardboiled.UI.SeleccionaTuTokenParaTirarSuerte"));
        return await control(actor, {
          tipo: "atributo", clave: "suerte",
          mods: Number(ds.mod) ? [{ label: datos.titulo, value: Number(ds.mod) }] : [],
          contexto: t("hardboiled.UI.SobrevivirATitulo", { titulo: datos.titulo }),
          alFallar: "dead"
        });
      }
      case "hb-suerte": {
        const actor = actorDesdeUuid(ds.actor) ?? actorDelUsuario();
        if (!actor) return ui.notifications.warn(t("hardboiled.UI.SeleccionaElTokenQueDebeTirar"));
        return await control(actor, {
          tipo: "atributo", clave: "suerte",
          mods: Number(ds.mod) ? [{ label: ds.contexto || t("hardboiled.UI.Situacion"), value: Number(ds.mod) }] : [],
          contexto: ds.contexto || null,
          alFallar: ds.alfallar || null
        });
      }
      case "hb-control": {
        const actor = actorDesdeUuid(datos.actor?.uuid);
        if (!actor) return;
        const extra = {};
        if (ds.exito === "medicina") {
          extra.botonesExito = [
            { accion: "hb-curar", label: t("hardboiled.UI.Curar2d105ConBotiquin"), datos: { formula: "2d10+5" } },
            { accion: "hb-curar", label: t("hardboiled.UI.Curar1d105SinBotiquin"), datos: { formula: "1d10+5" } }
          ];
          extra.notasExito = [t("hardboiled.UI.UnaTiradaAlDiaPorPaciente")];
        }
        return await control(actor, {
          tipo: ds.tipo, clave: ds.clave,
          mods: Number(ds.mod) ? [{ label: ds.contexto, value: Number(ds.mod) }] : [],
          contexto: ds.contexto,
          ...extra
        });
      }
      case "hb-curar": {
        const objetivo = Array.from(game.user.targets)[0]?.actor ?? actorDelUsuario() ?? actorDesdeUuid(datos.actor?.uuid);
        const roll = await new Roll(ds.formula).evaluate();
        let texto = `<p class="hb-grande">${roll.total} PV</p>`;
        if (objetivo?.isOwner) {
          const curado = await objetivo.curar(roll.total);
          texto += `<p>${t("hardboiled.UI.NameRecuperaCuradoPvValueMax", { name: objetivo.name, curado, value: objetivo.system.pv.value, max: objetivo.system.pv.max })}</p>`;
        } else if (objetivo) {
          texto += `<p>${t("hardboiled.UI.ElDjDebeAplicarLaCuracion", { name: objetivo.name })}</p>`;
        }
        return await crearTarjeta({ tarjeta: "nota", estilo: "telegrama", titulo: t("hardboiled.UI.Curacion"), cuerpo: texto }, { rolls: [roll], speaker: message.speaker });
      }
      case "hb-tirada": {
        const roll = await new Roll(ds.formula).evaluate();
        return await roll.toMessage({ speaker: message.speaker, flavor: ds.titulo });
      }
      case "hb-muerte": {
        const actor = actorDesdeUuid(ds.actor);
        return await actor?.toggleStatusEffect("dead", { active: true, overlay: true });
      }
    }
  } finally {
    boton.disabled = false;
  }
}
