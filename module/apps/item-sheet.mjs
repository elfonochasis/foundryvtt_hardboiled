import { HB, PATH } from "../config.mjs";
import { t, registraDatos } from "../i18n.mjs";

import { delFormulario } from "../guardado.mjs";
const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;
const TextEditor = foundry.applications.ux.TextEditor.implementation;

const ETIQUETAS = {
  profesion: "Profesión",
  dote: "Dote Investigativa",
  arma: "Arma",
  equipo: "Equipo",
  explosivo: "Explosivo",
  veneno: "Veneno",
  armadura: "Protección",
  vehiculo: "Vehículo"
};

export class HBItemSheet extends HandlebarsApplicationMixin(ItemSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }

  static DEFAULT_OPTIONS = {
    classes: ["hardboiled", "hb-hoja", "hb-objeto"],
    position: { width: 560, height: 640 },
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      editarImagen: HBItemSheet.#editarImagen,
      usar: HBItemSheet.#usar
    }
  };

  static PARTS = {
    ficha: { template: `${PATH}/templates/item/item.hbs`, scrollable: [".hb-objeto-cuerpo"] }
  };

  get item() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const item = this.item;
    const s = item.system;
    const habilidades = Object.entries(HB.habilidades).map(([k, d]) => ({ key: k, label: d.label }));
    Object.assign(context, {
      item, system: s, source: item._source.system,
      config: HB,
      editable: this.isEditable,
      tipoEtiqueta: ETIQUETAS[item.type],
      parcial: `${PATH}/templates/item/partes/${item.type}.hbs`,
      descripcionHTML: await TextEditor.enrichHTML(s.descripcion ?? "", { relativeTo: item, secrets: item.isOwner }),
      habilidades,
      enActor: !!item.actor
    });
    if (item.type === "profesion") {
      context.asignacion = habilidades.map(h => ({ ...h, valor: s.habilidades[h.key] }));
      context.principales = s.principales.map(k => HB.habilidades[k].label).join(", ");
      context.secundarias = s.secundarias.map(k => HB.habilidades[k].label).join(", ");
    }
    if (item.type === "dote") {
      context.habilidadesDote = habilidades.map(h => ({ ...h, sel: s.habilidades.includes(h.key), res: s.resiste.includes(h.key) }));
      context.acciones = { "": t("hardboiled.UI.Ninguna"), medicina: t("hardboiled.UI.CuracionMedicina"), hipnosis: t("hardboiled.UI.Hipnosis"), idiomas: t("hardboiled.UI.Idiomas") };
    }
    if (item.type === "arma") {
      context.fuego = s.esFuego;
      context.cuerpo = s.esCuerpo;
    }
    return context;
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    // Casillas de Habilidades de una Dote: se guardan como lista.
    this.element.querySelectorAll("[data-lista]").forEach(el => {
      el.addEventListener("change", async ev => {
        ev.stopPropagation();
        const campo = el.dataset.lista;
        const marcadas = Array.from(this.element.querySelectorAll(`[data-lista="${campo}"]:checked`)).map(c => c.value);
        await this.item.update({ [`system.${campo}`]: marcadas });
      });
    });
  }

  static async #editarImagen() {
    if (!this.isEditable) return;
    const FP = foundry.applications.apps.FilePicker.implementation;
    return new FP({ type: "image", current: this.item.img, callback: path => this.item.update({ img: path }) }).browse();
  }

  static #usar() {
    return this.item.usar();
  }
}

registraDatos({ ETIQUETAS });
