import { PATH } from "../config.mjs";
import { t } from "../i18n.mjs";

const IMAGENES = {
  profesion: "item-profesion",
  dote: "item-dote",
  arma: "arma-pistola",
  equipo: "item-equipo",
  explosivo: "explosivo-dinamita",
  veneno: "veneno-frasco",
  armadura: "item-armadura",
  vehiculo: "item-vehiculo"
};

export class HBItem extends Item {

  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    if (!data.img || data.img === Item.DEFAULT_ICON || data.img.startsWith("icons/svg/")) {
      this.updateSource({ img: `${PATH}/icons/${IMAGENES[this.type] ?? "item-equipo"}.svg` });
    }
  }

  /** Si se edita la profesión de un personaje, sus Habilidades se marcan de nuevo. */
  _onUpdate(changed, options, userId) {
    super._onUpdate(changed, options, userId);
    if (userId !== game.user.id || this.type !== "profesion" || !this.actor) return;
    const habs = changed.system?.habilidades;
    if (!habs) return;
    const cambios = {};
    for (const [k, t] of Object.entries(habs)) cambios[`system.habilidades.${k}.tipo`] = t;
    this.actor.update(cambios);
  }

  /** Acción principal del objeto desde la hoja o una macro. */
  async usar() {
    const actor = this.actor;
    if (!actor) return ui.notifications.warn(t("hardboiled.UI.ElObjetoDebeEstarEnPosesion"));
    switch (this.type) {
      case "arma": return actor.atacar(this);
      case "dote": return actor.usarDote(this);
      case "explosivo": return actor.usarExplosivo(this);
      case "veneno": return actor.resistirVeneno(this);
      default: return this.mostrarEnChat();
    }
  }

  /** Muestra la ficha del objeto en el chat. */
  async mostrarEnChat() {
    const { crearTarjeta } = await import("../dice/chat.mjs");
    const desc = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.system.descripcion ?? "", { relativeTo: this });
    return crearTarjeta({
      tarjeta: "nota",
      estilo: "ficha",
      titulo: this.name,
      img: this.img,
      cuerpo: desc || `<p>${this.system.notas ?? ""}</p>`
    }, { actor: this.actor });
  }
}
