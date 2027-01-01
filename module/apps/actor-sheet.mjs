import { HB, PATH, SYSTEM_ID, costeProgresion, normalizar } from "../config.mjs";
import { t, registraDatos } from "../i18n.mjs";

import { delFormulario } from "../guardado.mjs";
const { HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;
const TextEditor = foundry.applications.ux.TextEditor.implementation;

const T = n => `${PATH}/templates/actor/${n}.hbs`;

/** Número de expediente a partir del id del actor. */
function expediente(id) {
  let n = 0;
  for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 99991;
  return `${String(n).padStart(5, "0")}-${id.slice(-2).toUpperCase()}`;
}

/* ============================================ */
/*  Base                                         */
/* ============================================ */

class HBActorSheet extends HandlebarsApplicationMixin(ActorSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }

  static DEFAULT_OPTIONS = {
    classes: ["hardboiled", "hb-hoja"],
    window: { resizable: true },
    form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      tirarAtributo: HBActorSheet.#tirarAtributo,
      tirarHabilidad: HBActorSheet.#tirarHabilidad,
      tipoHabilidad: HBActorSheet.#tipoHabilidad,
      usarItem: HBActorSheet.#usarItem,
      atacarCuerpo: HBActorSheet.#atacarCuerpo,
      punos: HBActorSheet.#punos,
      recargar: HBActorSheet.#recargar,
      desencasquillar: HBActorSheet.#desencasquillar,
      equipar: HBActorSheet.#equipar,
      editarItem: HBActorSheet.#editarItem,
      borrarItem: HBActorSheet.#borrarItem,
      crearItem: HBActorSheet.#crearItem,
      mostrarItem: HBActorSheet.#mostrarItem,
      generarAtributos: HBActorSheet.#generarAtributos,
      generarHabilidades: HBActorSheet.#generarHabilidades,
      anadirDote: HBActorSheet.#anadirDote,
      recuperarConcentracion: HBActorSheet.#recuperarConcentracion,
      alternarEdicion: HBActorSheet.#alternarEdicion,
      reposo: HBActorSheet.#reposo,
      porPuntos: HBActorSheet.#porPuntos,
      cerrarCreacion: HBActorSheet.#cerrarCreacion,
      fatiga: HBActorSheet.#fatiga,
      tirarMoral: HBActorSheet.#tirarMoral,
      abrirCompendio: HBActorSheet.#abrirCompendio,
      editarImagen: HBActorSheet.#editarImagen
    }
  };

  /** Modo edición (muestra todas las Habilidades en la hoja de PNJ). */
  _edicion = false;

  get actor() {
    return this.document;
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const s = actor.system;
    const ajustes = {
      limitarDotes: game.settings.get(SYSTEM_ID, "limitarDotes"),
      moralidad: game.settings.get(SYSTEM_ID, "moralidad"),
      virtudesVicios: game.settings.get(SYSTEM_ID, "virtudesVicios"),
      armaduras: game.settings.get(SYSTEM_ID, "armaduras"),
      sinNiveles: game.settings.get(SYSTEM_ID, "experiencia") === "sinNiveles",
      ultra: game.settings.get(SYSTEM_ID, "letalidadCuerpo") === "ultra"
    };
    const mejorar = ajustes.sinNiveles && actor.type === "investigador" && this.isEditable;

    const atributos = Object.entries(HB.atributos).map(([key, def]) => ({
      key, ...def,
      value: s.atributos[key].value,
      ruta: `system.atributos.${key}.value`,
      coste: mejorar ? costeProgresion(s.atributos[key].value, true) : null,
      penalizado: s.heridas.grave && ["vigor", "destreza"].includes(key)
    }));

    // Dotes del personaje que afectan a cada Habilidad
    const dotesPorHab = {};
    for (const d of actor.itemTypes.dote ?? []) {
      for (const h of d.system.habilidades) (dotesPorHab[h] ??= []).push(d.name);
    }
    const habilidades = Object.entries(HB.habilidades).map(([key, def]) => {
      const h = s.habilidades[key];
      return {
        key, label: def.label,
        value: h.value,
        tipo: h.tipo,
        marca: h.tipo === "principal" ? "P" : h.tipo === "secundaria" ? "S" : "",
        social: !!def.social,
        fisica: !!def.fisica,
        penalizada: s.heridas.grave && def.fisica,
        ruta: `system.habilidades.${key}.value`,
        coste: mejorar ? costeProgresion(h.value) : null,
        vacia: !h.value && !h.tipo,
        dotes: (dotesPorHab[key] ?? []).join(", "),
        numDotes: dotesPorHab[key]?.length ?? 0
      };
    });

    const items = actor.itemTypes;
    const armas = (items.arma ?? []).map(i => this._datosArma(i));
    const dotes = (items.dote ?? []).map(i => ({
      id: i.id, nombre: i.name, img: i.img,
      habilidades: i.system.habilidades.map(h => ({ label: HB.habilidades[h]?.label ?? h, valor: s.habilidad(h) })),
      resiste: i.system.resiste.length ? i.system.resiste.map(h => HB.habilidades[h]?.label).join(" / ") : null,
      sinHabilidad: i.system.habilidades.length > 0 && i.system.habilidades.every(h => !s.habilidad(h))
    })).sort((a, b) => a.nombre.localeCompare(b.nombre));

    const prof = s.profesion;
    let profesion = null;
    if (prof) {
      const tiene = new Set(dotes.map(d => normalizar(d.nombre)));
      const lista = prof.system.listaDotes.map(n => {
        const nombre = HB.aliasDotes[normalizar(n)] ?? n;
        return { nombre, tiene: tiene.has(normalizar(nombre)) };
      });
      profesion = {
        id: prof.id, nombre: prof.name, img: prof.img,
        requisito: prof.system.requisito,
        eleccion: prof.system.eleccion,
        numDotes: prof.system.numDotes,
        sueldo: prof.system.sueldo,
        ahorros: prof.system.ahorros,
        posesiones: prof.system.posesiones,
        dotes: lista,
        dotesElegidas: lista.filter(d => d.tiene).length
      };
    }

    const enriquecer = v => TextEditor.enrichHTML(v ?? "", { relativeTo: actor, secrets: actor.isOwner });

    return Object.assign(context, {
      actor, system: s, source: actor._source.system,
      config: HB,
      ajustes,
      mejorar,
      fatigado: actor.statuses.has("fatigado"),
      creacion: actor.estadoCreacion,
      edicion: this._edicion,
      editable: this.isEditable,
      tabs: this.constructor.TABS?.primary ? this._prepareTabs("primary") : {},
      expediente: expediente(actor.id ?? "nuevo"),
      atributos,
      habilidades,
      columnasHabilidades: [habilidades.slice(0, 12), habilidades.slice(12)],
      armas,
      armasCuerpo: armas.filter(a => a.cuerpo),
      armasFuego: armas.filter(a => !a.cuerpo),
      dotes,
      profesion,
      explosivos: (items.explosivo ?? []).map(i => ({ id: i.id, nombre: i.name, img: i.img, cantidad: i.system.cantidad, resumen: `${i.system.radioPrincipal} m · ${i.system.danioPrincipal || "—"}` })),
      venenos: (items.veneno ?? []).map(i => ({ id: i.id, nombre: i.name, img: i.img, cantidad: i.system.cantidad, resumen: t("hardboiled.UI.VigorP", { p: i.system.modVigor ? (i.system.modVigor > 0 ? "+" : "") + i.system.modVigor + "%" : "±0" }) })),
      equipo: (items.equipo ?? []).map(i => ({ id: i.id, nombre: i.name, img: i.img, cantidad: i.system.cantidad, peso: i.system.peso, coste: i.system.coste, notas: i.system.notas })),
      armaduras: (items.armadura ?? []).map(i => ({ id: i.id, nombre: i.name, img: i.img, rd: i.system.rd, equipada: i.system.equipada })),
      vehiculos: (items.vehiculo ?? []).map(i => ({ id: i.id, nombre: i.name, img: i.img, maniobra: i.system.maniobra, velocidad: i.system.velocidad })),
      notasHTML: await enriquecer(s.notas),
      biografiaHTML: actor.type === "investigador" ? await enriquecer(s.biografia) : "",
      virtudesMax: Math.floor(s.moralidad / 30),
      viciosMax: Math.floor(s.inmoralidad / 30)
    });
  }

  _datosArma(i) {
    const s = i.system;
    const balas = s.municion.max > 0 && s.municion.max <= 40
      ? Array.from({ length: Math.min(200, s.municion.max) }, (_, n) => n < s.municion.value)
      : null;
    return {
      id: i.id, nombre: i.name, img: i.img,
      tipo: HB.tiposArma[s.tipo],
      cuerpo: s.esCuerpo,
      arrojadiza: s.esArrojadiza,
      fuego: s.esFuego,
      mano: HB.armasDeMano.includes(s.tipo),
      danio: s.danio,
      alcance: s.esCuerpo ? (s.alcanceCuerpo > 1 ? `${s.alcanceCuerpo} m` : "—") : s.esArrojadiza ? `${this.actor.system.lanzamiento.parabola} m` : `${s.bocajarro}/${s.alcance}`,
      municion: s.municion,
      balas,
      cdf: s.esAutomatica ? `${s.cdf.corta}/${s.cdf.media}/${s.cdf.vaciar}` : null,
      encasquillada: s.encasquillada,
      equipada: s.equipada,
      notas: [s.anio, s.notas].filter(Boolean).join(" · ")
    };
  }

  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    context.tab = context.tabs?.[partId] ?? null;
    return context;
  }

  /* -------------------------------------------- */
  /*  Renderizado                                  */
  /* -------------------------------------------- */

  async _onRender(context, options) {
    await super._onRender(context, options);
    const html = this.element;

    // Campos de objetos incrustados
    html.querySelectorAll("[data-item-campo]").forEach(el => {
      el.addEventListener("change", async ev => {
        ev.stopPropagation();
        const item = this.actor.items.get(el.closest("[data-item-id]")?.dataset.itemId);
        if (!item) return;
        let valor = el.type === "checkbox" ? el.checked : el.value;
        if (el.type === "number") valor = Number(valor) || 0;
        await item.update({ [el.dataset.itemCampo]: valor });
      });
    });

    // Daño o curación rápida desde la cabecera
    html.querySelectorAll("[data-pv-rapido]").forEach(el => {
      el.addEventListener("change", ev => ev.stopPropagation());
      el.addEventListener("keydown", async ev => {
        if (ev.key !== "Enter") return;
        ev.preventDefault();
        ev.stopPropagation();
        const txt = el.value.trim().replace("−", "-");
        const n = Math.abs(parseInt(txt, 10));
        el.value = "";
        if (!n) return;
        if (txt.startsWith("+")) await this.actor.curar(n);
        else await this.actor.aplicarDanio(n, { origen: "Ajuste manual" });
      });
    });

    // Arrastrar objetos a la barra de macros
    html.querySelectorAll("[data-item-id][draggable='true']").forEach(el => {
      el.addEventListener("dragstart", ev => {
        const item = this.actor.items.get(el.dataset.itemId);
        if (item) ev.dataTransfer.setData("text/plain", JSON.stringify(item.toDragData()));
      });
    });

    // Soltar objetos si la clase base no lo gestiona
    if (!HBActorSheet._dropNativo && !this._dropEnlazado) {
      const DD = foundry.applications.ux.DragDrop.implementation ?? foundry.applications.ux.DragDrop;
      new DD({
        dropSelector: null,
        permissions: { drop: () => this.isEditable },
        callbacks: { drop: this._onDrop.bind(this) }
      }).bind(this.element);
      this._dropEnlazado = true;
    }
  }

  static _dropNativo = typeof ActorSheetV2.prototype._onDrop === "function";

  async _onDrop(event) {
    if (!this.isEditable) return;
    const data = TextEditor.getDragEventData(event);
    // Lo que no sea un objeto lo gestiona la hoja base (efectos, carpetas…)
    if (data?.type !== "Item") return super._onDrop?.(event);
    // Respeta el hook estándar para que los módulos puedan interceptar el soltado
    if (Hooks.call("dropActorSheetData", this.actor, this, data) === false) return;
    const item = await Item.implementation.fromDropData(data);
    if (!item) return;
    if (item.parent?.uuid === this.actor.uuid) return;
    if (item.type === "profesion") return this.actor.aplicarProfesion(item);
    const datos = item.toObject();
    // Apilar equipo idéntico
    if (["equipo", "explosivo", "veneno"].includes(item.type)) {
      const igual = this.actor.items.find(i => i.type === item.type && i.name === item.name);
      if (igual) return igual.update({ "system.cantidad": (igual.system.cantidad || 0) + (datos.system.cantidad || 1) });
    }
    return this.actor.createEmbeddedDocuments("Item", [datos]);
  }

  /* -------------------------------------------- */
  /*  Acciones                                     */
  /* -------------------------------------------- */

  _item(target) {
    return this.actor.items.get(target.closest("[data-item-id]")?.dataset.itemId);
  }

  static #tirarAtributo(event, target) {
    return this.actor.tirarAtributo(target.dataset.clave, { rapido: event.shiftKey });
  }

  static #tirarHabilidad(event, target) {
    return this.actor.tirarHabilidad(target.dataset.clave, { rapido: event.shiftKey });
  }

  static async #tipoHabilidad(event, target) {
    if (!this.isEditable) return;
    const clave = target.dataset.clave;
    const ciclo = { "": "principal", principal: "secundaria", secundaria: "" };
    const actual = this.actor.system.habilidades[clave].tipo;
    return this.actor.update({ [`system.habilidades.${clave}.tipo`]: ciclo[actual] ?? "" });
  }

  static #usarItem(event, target) {
    return this._item(target)?.usar();
  }

  static #atacarCuerpo(event, target) {
    const item = this._item(target);
    return this.actor.atacar(item, { cuerpo: true });
  }

  static #punos() {
    return this.actor.atacar(null);
  }

  static async #recargar(event, target) {
    const item = this._item(target);
    if (!item) return;
    await item.update({ "system.municion.value": item.system.municion.max });
    ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: `<div class="hb-linea-accion"><strong>${this.actor.name}</strong> ${t("hardboiled.UI.RecargaName", { name: item.name })} <em>${t("hardboiled.UI.AccionSimple")}</em></div>`
    });
  }

  static async #desencasquillar(event, target) {
    const item = this._item(target);
    if (!item) return;
    await item.update({ "system.encasquillada": false });
    ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this.actor }),
      content: `<div class="hb-linea-accion"><strong>${this.actor.name}</strong> ${t("hardboiled.UI.DesencasquillaName", { name: item.name })} <em>${t("hardboiled.UI.AccionSimpleYAccionCompleja")}</em></div>`
    });
  }

  static #equipar(event, target) {
    const item = this._item(target);
    return item?.update({ "system.equipada": !item.system.equipada });
  }

  static #editarItem(event, target) {
    return this._item(target)?.sheet.render({ force: true });
  }

  static #mostrarItem(event, target) {
    return this._item(target)?.mostrarEnChat();
  }

  static async #borrarItem(event, target) {
    const item = this._item(target);
    if (!item) return;
    const ok = await DialogV2.confirm({
      window: { title: t("hardboiled.UI.DestruirPrueba") },
      classes: ["hardboiled", "hb-dialogo"],
      content: `<p class="hb-dialogo-texto">${t("hardboiled.UI.Eliminar2")} <strong>${item.name}</strong> ${t("hardboiled.UI.DelExpediente")}</p>`
    });
    if (ok) return item.delete();
  }

  static async #crearItem(event, target) {
    const tipo = target.dataset.tipo;
    const nombres = { arma: t("hardboiled.UI.ArmaNueva"), dote: t("hardboiled.UI.DoteNueva"), equipo: t("hardboiled.UI.ObjetoNuevo"), explosivo: t("hardboiled.UI.Explosivo"), veneno: t("hardboiled.UI.Veneno"), armadura: t("hardboiled.UI.Proteccion"), vehiculo: t("hardboiled.UI.Vehiculo") };
    const datos = { name: nombres[tipo] ?? t("hardboiled.UI.Nuevo"), type: tipo };
    if (tipo === "arma" && target.dataset.subtipo) datos.system = { tipo: target.dataset.subtipo };
    const [item] = await this.actor.createEmbeddedDocuments("Item", [datos]);
    return item?.sheet.render({ force: true });
  }

  static async #generarAtributos() {
    const actor = this.actor;
    let edad = actor.system.edad ?? null;
    const ok = await DialogV2.confirm({
      window: { title: t("hardboiled.UI.GenerarAtributos") },
      classes: ["hardboiled", "hb-dialogo"],
      content: `<p class="hb-dialogo-texto">${t("hardboiled.UI.SeTiraranVigorDestrezaPerspicaciaCarisma", { p: actor.type === "investigador" ? ` (${HB.edades[edad]})` : t("hardboiled.UI.ConLaTablaDePersonajesSecundarios") })}</p>`
    });
    if (ok) return actor.generarAtributos({ edad });
  }

  static #generarHabilidades() {
    return this.actor.generarHabilidades();
  }

  static async #anadirDote(event, target) {
    if (!this.isEditable) return;
    return this.actor.anadirDotesPorNombre([target.dataset.nombre]);
  }

  static #recuperarConcentracion() {
    return this.actor.update({ "system.concentracion.value": this.actor.system.concentracion.max });
  }

  static #alternarEdicion() {
    this._edicion = !this._edicion;
    return this.render();
  }

  static async #reposo(event) {
    const pv = this.actor.system.pv;
    if (pv.value <= 0) return ui.notifications.warn(t("hardboiled.UI.UnPersonajeMoribundoNecesitaAtencionMedi"));
    const curado = await this.actor.curar(event.shiftKey ? 2 : 1);
    if (curado) ui.notifications.info(t("hardboiled.UI.NameRecuperaCuradoPvConUn", { name: this.actor.name, curado }));
  }

  static async #porPuntos() {
    const ok = await DialogV2.confirm({
      window: { title: t("hardboiled.UI.CreacionPorPuntos") },
      classes: ["hardboiled", "hb-dialogo"],
      content: `<p class="hb-dialogo-texto">${t("hardboiled.UI.LosAtributosEmpiezanEn25Las", { p: this.actor.system.profesion ? "" : `<strong>${t("hardboiled.UI.AsignaAntesUnaProfesion")}</strong>` })}</p>`
    });
    if (ok) return this.actor.creacionPorPuntos();
  }

  static #cerrarCreacion() {
    return this.actor.cerrarCreacion();
  }

  static #fatiga() {
    return this.actor.toggleStatusEffect("fatigado");
  }

  static #tirarMoral(event, target) {
    return this.actor.tirarMoral(target.dataset.clave);
  }

  static #abrirCompendio(event, target) {
    return game.packs.get(`${SYSTEM_ID}.${target.dataset.pack}`)?.render({ force: true });
  }

  static async #editarImagen(event, target) {
    if (!this.isEditable) return;
    const FP = foundry.applications.apps.FilePicker.implementation;
    const fp = new FP({
      type: "image",
      current: this.actor.img,
      callback: path => this.actor.update({ img: path })
    });
    return fp.browse();
  }
}

/* ============================================ */
/*  Investigador                                 */
/* ============================================ */

export class HBInvestigadorSheet extends HBActorSheet {

  static DEFAULT_OPTIONS = {
    classes: ["hb-investigador"],
    position: { width: 880, height: 860 },
    actions: {
      generarDinero: HBInvestigadorSheet.#generarDinero,
      dadosPV: HBInvestigadorSheet.#dadosPV,
      mejorar: HBInvestigadorSheet.#mejorar,
      quitarProfesion: HBInvestigadorSheet.#quitarProfesion
    }
  };

  static PARTS = {
    cabecera: { template: T("investigador-cabecera") },
    recursos: { template: T("investigador-recursos"), scrollable: [""] },
    pestanas: { template: T("pestanas") },
    ficha: { template: T("tab-ficha"), scrollable: [""] },
    dotes: { template: T("tab-dotes"), scrollable: [""] },
    arsenal: { template: T("tab-arsenal"), scrollable: [""] },
    equipo: { template: T("tab-equipo"), scrollable: [""] },
    historia: { template: T("tab-historia"), scrollable: [""] }
  };

  static TABS = {
    primary: {
      tabs: [
        { id: "ficha", label: "Ficha" },
        { id: "dotes", label: "Dotes" },
        { id: "arsenal", label: "Arsenal" },
        { id: "equipo", label: "Pertenencias" },
        { id: "historia", label: "Historial" }
      ],
      initial: "ficha"
    }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const s = this.actor.system;
    const sig = s.nivelSiguiente;
    const actual = HB.niveles[s.nivel];
    context.nivel = {
      valor: s.nivel,
      siguiente: sig ? sig.px : null,
      pct: sig ? Math.clamp((s.px.total - actual.px) / (sig.px - actual.px), 0, 1) * 100 : 100,
      beneficios: sig ? [sig.atributos && `+${sig.atributos} Atributos`, sig.habilidades && `+${sig.habilidades} Habilidades`, sig.dotes && `+${sig.dotes} Dote`].filter(Boolean).join(" · ") : t("hardboiled.UI.NivelMaximo")
    };
    context.edades = HB.edades;
    context.sinAtributos = Object.values(s.atributos).every(a => a.value === 50 || a.value === 25);
    return context;
  }

  static #generarDinero() {
    return this.actor.generarDinero();
  }

  static #dadosPV() {
    return this.actor.tirarDadosPendientes();
  }

  static #mejorar(event, target) {
    return this.actor.mejorarRasgo(target.dataset.tipo, target.dataset.clave);
  }

  static async #quitarProfesion() {
    const prof = this.actor.system.profesion;
    if (prof) await prof.delete();
  }
}

/* ============================================ */
/*  PNJ                                          */
/* ============================================ */

export class HBPnjSheet extends HBActorSheet {

  static DEFAULT_OPTIONS = {
    classes: ["hb-pnj"],
    position: { width: 640, height: 780 }
  };

  static PARTS = {
    ficha: { template: T("pnj"), scrollable: [".hb-pnj-cuerpo"] }
  };

  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    context.tiposPnj = HB.tiposPnj;
    context.habilidadesVisibles = context.habilidades.filter(h => this._edicion || h.value > 0 || h.tipo);
    return context;
  }
}

registraDatos({ HBInvestigadorSheet_TABS: HBInvestigadorSheet.TABS });
