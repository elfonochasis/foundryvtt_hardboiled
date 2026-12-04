import { PATH } from "../config.mjs";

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

  /** Acción principal del objeto desde la hoja o una macro. */
  async usar() {
    const actor = this.actor;
    if (!actor) return ui.notifications.warn("El objeto debe estar en posesión de un personaje.");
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
