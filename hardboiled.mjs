/**
 * Hardboiled para Foundry VTT
 * Juego de rol de investigación noir · The Maltese Falcon System
 */
import { HB, PATH, SYSTEM_ID } from "./module/config.mjs";
import { InvestigadorData, PnjData } from "./module/data/actor.mjs";
import {
  ProfesionData, DoteData, ArmaData, EquipoData, ExplosivoData, VenenoData, ArmaduraData, VehiculoData
} from "./module/data/item.mjs";
import { HBActor } from "./module/documents/actor.mjs";
import { HBItem } from "./module/documents/item.mjs";
import { HBCombat } from "./module/documents/combat.mjs";
import { HBInvestigadorSheet, HBPnjSheet } from "./module/apps/actor-sheet.mjs";
import { HBItemSheet } from "./module/apps/item-sheet.mjs";
import { HBAtencionPolicial } from "./module/apps/atencion.mjs";
import { HBPersecucion } from "./module/apps/persecucion.mjs";
import { registrarAjustes } from "./module/settings.mjs";
import { migrarMundo } from "./module/migracion.mjs";
import { activarSocket } from "./module/dice/chat.mjs";
import { prepararMensaje } from "./module/dice/listeners.mjs";
import { control, controlGrupo, conSigno } from "./module/dice/control.mjs";
import { registrarSoporte } from "./module/soporte.mjs";
import { t, D } from "./module/i18n.mjs";

registrarSoporte({ id: "hardboiled", tipo: "system", titulo: D("hardboiled.Datos._.Hardboiled", "Hardboiled"), repo: "https://github.com/elfonochasis/foundryvtt_hardboiled", oficial: true });

/* -------------------------------------------- */
/*  Inicialización                               */
/* -------------------------------------------- */

Hooks.once("init", () => {
  console.log("Hardboiled | La ciudad nunca duerme. Cargando el sistema…");

  CONFIG.HB = HB;
  game.hardboiled = {
    config: HB,
    apps: {},
    control,
    controlGrupo,
    abrirPersecucion,
    abrirAtencion,
    usarObjeto
  };

  // Documentos y modelos
  CONFIG.Actor.documentClass = HBActor;
  CONFIG.Item.documentClass = HBItem;
  CONFIG.Combat.documentClass = HBCombat;
  CONFIG.Actor.dataModels = { investigador: InvestigadorData, pnj: PnjData };
  CONFIG.Item.dataModels = {
    profesion: ProfesionData,
    dote: DoteData,
    arma: ArmaData,
    equipo: EquipoData,
    explosivo: ExplosivoData,
    veneno: VenenoData,
    armadura: ArmaduraData,
    vehiculo: VehiculoData
  };
  CONFIG.Actor.trackableAttributes = {
    investigador: { bar: ["pv"], value: ["concentracion.value"] },
    pnj: { bar: ["pv"], value: ["concentracion.value"] }
  };

  CONFIG.Combat.initiative = { formula: "@atributos.destreza.value + (@atributos.perspicacia.value / 1000)", decimals: 3 };

  // Estados
  // v13 usa un array; v14 un registro indexado por id. Se respeta la forma del núcleo.
  const estados = HB.estados.map(e => ({ ...e }));
  CONFIG.statusEffects = Array.isArray(CONFIG.statusEffects)
    ? estados
    : Object.fromEntries(estados.map(e => [e.id, e]));
  CONFIG.specialStatusEffects.DEFEATED = "dead";

  // Hojas
  const DC = foundry.documents.collections;
  DC.Actors.registerSheet(SYSTEM_ID, HBInvestigadorSheet, { types: ["investigador"], makeDefault: true, label: t("hardboiled.UI.ExpedienteDelInvestigador") });
  DC.Actors.registerSheet(SYSTEM_ID, HBPnjSheet, { types: ["pnj"], makeDefault: true, label: t("hardboiled.UI.FichaPolicialPnj") });
  DC.Items.registerSheet(SYSTEM_ID, HBItemSheet, { makeDefault: true, label: t("hardboiled.UI.FichaDePrueba") });

  registrarAjustes();
  registrarHelpers();
  precargarPlantillas();
});

Hooks.once("ready", () => {
  activarSocket();
  document.body.classList.toggle("hb-noir", game.settings.get(SYSTEM_ID, "temaNoir"));
  if (game.settings.get(SYSTEM_ID, "versionMigrada") !== game.system.version) migrarMundo();
});

/* -------------------------------------------- */
/*  Chat                                         */
/* -------------------------------------------- */

Hooks.on("renderChatMessageHTML", (message, html) => prepararMensaje(message, html));

/* -------------------------------------------- */
/*  Controles de escena para el DJ               */
/* -------------------------------------------- */

Hooks.on("getSceneControlButtons", controls => {
  if (!game.user.isGM) return;
  const tokens = controls.tokens ?? controls.token;
  if (!tokens?.tools) return;
  tokens.tools.hbPersecucion = {
    name: "hbPersecucion",
    title: t("hardboiled.UI.CarrerasYPersecuciones"),
    icon: "fa-solid fa-car-side",
    order: 90,
    button: true,
    visible: true,
    onChange: () => abrirPersecucion()
  };
  tokens.tools.hbGrupo = {
    name: "hbGrupo",
    title: t("hardboiled.UI.ControlDeGrupoTokensSeleccionados"),
    icon: "fa-solid fa-people-group",
    order: 92,
    button: true,
    visible: true,
    onChange: () => controlGrupo()
  };
  if (game.settings.get(SYSTEM_ID, "atencionPolicial")) {
    tokens.tools.hbAtencion = {
      name: "hbAtencion",
      title: t("hardboiled.UI.AtencionPolicial"),
      icon: "fa-solid fa-building-shield",
      order: 91,
      button: true,
      visible: true,
      onChange: () => abrirAtencion()
    };
  }
});

/* -------------------------------------------- */
/*  Macros                                       */
/* -------------------------------------------- */

Hooks.on("hotbarDrop", (bar, data, slot) => {
  if (data.type !== "Item" || !data.uuid) return;
  crearMacroObjeto(data, slot);
  return false;
});

async function crearMacroObjeto(data, slot) {
  const item = await fromUuid(data.uuid);
  if (!item?.actor) return ui.notifications.warn(t("hardboiled.UI.ArrastraElObjetoDesdeLaHoja"));
  const command = `game.hardboiled.usarObjeto("${item.uuid}");`;
  let macro = game.macros.find(m => m.command === command && m.isOwner);
  macro ??= await Macro.create({ name: item.name, type: "script", img: item.img, command, flags: { [SYSTEM_ID]: { objeto: true } } });
  return game.user.assignHotbarMacro(macro, slot);
}

async function usarObjeto(uuid) {
  const item = await fromUuid(uuid);
  if (!item) return ui.notifications.warn(t("hardboiled.UI.ElObjetoYaNoExiste"));
  return item.usar();
}

function abrirPersecucion() {
  game.hardboiled.apps.persecucion ??= new HBPersecucion();
  return game.hardboiled.apps.persecucion.render({ force: true });
}

function abrirAtencion() {
  game.hardboiled.apps.atencion ??= new HBAtencionPolicial();
  return game.hardboiled.apps.atencion.render({ force: true });
}

/* -------------------------------------------- */
/*  Handlebars                                   */
/* -------------------------------------------- */

function registrarHelpers() {
  Handlebars.registerHelper("hbSigno", conSigno);
  Handlebars.registerHelper("hbIgual", (a, b) => a === b);
  Handlebars.registerHelper("hbAbs", n => Math.abs(Number(n) || 0));
  Handlebars.registerHelper("hbMayor", (a, b) => Number(a) > Number(b));
  Handlebars.registerHelper("hbRango", n => Array.from({ length: Math.min(200, Number(n) || 0) }, (_, i) => i));
  Handlebars.registerHelper("hbDecenas", n => String(Math.floor((Number(n) || 0) / 10) % 10));
  Handlebars.registerHelper("hbUnidades", n => String((Number(n) || 0) % 10));
  Handlebars.registerHelper("hbDosCifras", n => {
    n = Number(n) || 0;
    return n >= 100 ? "00" : String(n).padStart(2, "0");
  });
}

function precargarPlantillas() {
  const rutas = [
    "actor/investigador-cabecera", "actor/pestanas", "actor/tab-ficha", "actor/tab-dotes",
    "actor/tab-arsenal", "actor/tab-equipo", "actor/tab-historia", "actor/pnj",
    "actor/parcial-armas", "actor/parcial-habilidades",
    "item/item", "item/partes/profesion", "item/partes/dote", "item/partes/arma", "item/partes/equipo",
    "item/partes/explosivo", "item/partes/veneno", "item/partes/armadura", "item/partes/vehiculo",
    "chat/control", "chat/danio", "chat/dote", "chat/parte", "chat/nota", "chat/iniciativa",
    "dialog/control", "dialog/defensa", "dialog/cuerpo", "dialog/distancia", "dialog/parcial-mods",
    "apps/atencion", "apps/persecucion"
  ].map(r => `${PATH}/templates/${r}.hbs`);
  return foundry.applications.handlebars.loadTemplates(rutas);
}
