import { HB, PATH, SYSTEM_ID, tableValue, pvData, normalizar, costeProgresion } from "../config.mjs";
import { control, conSigno } from "../dice/control.mjs";
import { ataqueCuerpo, ataqueDistancia, detonar, resistirVeneno } from "../dice/combate.mjs";
import { crearTarjeta } from "../dice/chat.mjs";
import { t as tr } from "../i18n.mjs";

/** Retratos por defecto de versiones anteriores. */
export const RETRATOS_ANTIGUOS = /systems\/hardboiled\/icons\/(?:actor|retrato)-(investigador|pnj)\.svg$/;
/** Retrato por defecto actual según el tipo antiguo. */
export const RETRATO_ACTUAL = { investigador: "actor-detective", pnj: "actor-sospechoso" };

export class HBActor extends Actor {

  /* -------------------------------------------- */
  /*  Creación                                     */
  /* -------------------------------------------- */

  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    const investigador = this.type === "investigador";
    const proto = {
      bar1: { attribute: "pv" },
      displayBars: CONST.TOKEN_DISPLAY_MODES.OWNER_HOVER,
      displayName: CONST.TOKEN_DISPLAY_MODES.OWNER_HOVER,
      actorLink: investigador,
      disposition: investigador ? CONST.TOKEN_DISPOSITIONS.FRIENDLY : CONST.TOKEN_DISPOSITIONS.HOSTILE,
      sight: { enabled: investigador }
    };
    const cambios = { prototypeToken: foundry.utils.mergeObject(proto, data.prototypeToken ?? {}) };
    if (!data.img || data.img === CONST.DEFAULT_TOKEN || data.img.includes("mystery-man") || RETRATOS_ANTIGUOS.test(data.img)) {
      cambios.img = `${PATH}/icons/${investigador ? "actor-detective" : "actor-sospechoso"}.svg`;
      cambios.prototypeToken.texture = { src: cambios.img };
    }
    this.updateSource(cambios);
  }

  async _preUpdate(changed, options, user) {
    if ((await super._preUpdate(changed, options, user)) === false) return false;
    if (this.type === "investigador" && foundry.utils.hasProperty(changed, "system.px.total")) {
      options.hbNivelAnterior = this.system.nivel;
    }
  }

  _onUpdate(changed, options, userId) {
    super._onUpdate(changed, options, userId);
    if (userId !== game.user.id) return;
    if (options.hbNivelAnterior !== undefined && this.system.nivel > options.hbNivelAnterior) {
      this._anunciarAscenso(options.hbNivelAnterior, this.system.nivel);
    }
    const pv = foundry.utils.hasProperty(changed, "system.pv") || foundry.utils.hasProperty(changed, "system.atributos.vigor");
    if (pv) this._sincronizarEstados();
  }

  /** Tarjeta con los beneficios de los niveles ganados. */
  _anunciarAscenso(de, a) {
    if (game.settings.get(SYSTEM_ID, "experiencia") === "sinNiveles") return;
    const filas = HB.niveles.filter(n => n.nivel > de && n.nivel <= a)
      .map(n => [tr("hardboiled.UI.NivelNivel", { nivel: n.nivel }), n.atributos ? `+${n.atributos}` : "—", n.habilidades ? `+${n.habilidades}` : "—", n.dotes ? `+${n.dotes}` : "—"]);
    return crearTarjeta({
      tarjeta: "nota",
      estilo: "ficha",
      titulo: tr("hardboiled.UI.AscensoNivelA", { a }),
      actor: { uuid: this.uuid, nombre: this.name, img: this.img },
      tabla: { cabecera: ["", tr("hardboiled.UI.Atributos"), tr("hardboiled.UI.Habilidades"), tr("hardboiled.UI.Dotes")], filas },
      cuerpo: `<p>${tr("hardboiled.UI.ReparteLosPuntosSinSuperarEl")}</p>`
    }, { actor: this });
  }

  /** Activa o desactiva los estados de herida según los PV. */
  async _sincronizarEstados() {
    const h = this.system.heridas;
    if (!h) return;
    if (this.statuses.has("gravementeHerido") !== h.grave) await this.toggleStatusEffect("gravementeHerido", { active: h.grave });
    if (this.statuses.has("moribundo") !== h.moribundo) await this.toggleStatusEffect("moribundo", { active: h.moribundo });
  }

  getRollData() {
    const data = this.system.toObject(false);
    for (const k of Object.keys(HB.atributos)) data[k] = this.system.atributo(k);
    data.pegada = this.system.pegada;
    return data;
  }

  /* -------------------------------------------- */
  /*  Rasgos                                       */
  /* -------------------------------------------- */

  /** Valor base y etiqueta de un Atributo o Habilidad. */
  valorRasgo(tipo, clave) {
    if (tipo === "moral") {
      const inmoral = clave === "inmoralidad";
      return { tipo, clave, etiqueta: inmoral ? tr("hardboiled.UI.Inmoralidad") : tr("hardboiled.UI.Moralidad"), base: inmoral ? this.system.inmoralidad : this.system.moralidad, sinHabilidad: false };
    }
    if (tipo === "atributo") {
      const def = HB.atributos[clave];
      if (!def) return null;
      return { tipo, clave, etiqueta: def.label, base: this.system.atributo(clave), sinHabilidad: false };
    }
    const def = HB.habilidades[clave];
    if (!def) return null;
    const base = this.system.habilidad(clave);
    return { tipo, clave, etiqueta: def.label, base, sinHabilidad: base <= 0, atributoSugerido: def.atributo };
  }

  /** Modificadores que se aplican automáticamente por el estado del personaje. */
  modificadoresAutomaticos(tipo, clave) {
    const mods = [];
    if (tipo === "moral") return mods;
    const h = this.system.heridas;
    const fisico = (tipo === "atributo" && ["vigor", "destreza"].includes(clave))
      || (tipo === "habilidad" && HB.habilidades[clave]?.fisica);
    if (h?.grave && fisico) mods.push({ label: tr("hardboiled.Datos._.GravementeHerido"), value: -20 });
    if (this.statuses.has("fatigado")) mods.push({ label: tr("hardboiled.UI.FatigadoTrasEsprintar"), value: -20 });
    if (this.statuses.has("esposado") && tipo === "habilidad" && HB.habilidades[clave]?.fisica) {
      mods.push({ label: tr("hardboiled.Datos._.Esposado"), value: -30 });
    }
    return mods;
  }

  /* -------------------------------------------- */
  /*  Tiradas                                      */
  /* -------------------------------------------- */

  tirarAtributo(clave, opciones = {}) {
    return control(this, { tipo: "atributo", clave, ...opciones });
  }

  /** Tirada de Moralidad (actúa de forma moral) o de Inmoralidad (la tentación pesa más). */
  tirarMoral(clave = "moralidad", opciones = {}) {
    return control(this, {
      tipo: "moral", clave,
      contexto: clave === "inmoralidad" ? tr("hardboiled.UI.CedeALaTentacion") : tr("hardboiled.UI.ActuaDeFormaMoral"),
      notasExito: [clave === "inmoralidad" ? tr("hardboiled.UI.LaTentacionVenceActuaDeForma") : tr("hardboiled.UI.ActuaDeFormaMoral2")],
      notasFallo: [clave === "inmoralidad" ? tr("hardboiled.UI.ResisteLaTentacion") : tr("hardboiled.UI.ActuaDeFormaInmoral")],
      ...opciones
    });
  }

  tirarHabilidad(clave, opciones = {}) {
    if (clave === "primerosAuxilios") {
      opciones.botonesExito ??= [{ accion: "hb-curar", label: tr("hardboiled.UI.Curar1d10Pv"), datos: { formula: "1d10" } }];
      opciones.notasExito ??= [tr("hardboiled.UI.SoloSiSeAplicaHasta1")];
    }
    return control(this, { tipo: "habilidad", clave, ...opciones });
  }

  /** Atacar con un arma (o con los puños si no se indica). */
  atacar(arma = null, { cuerpo = false } = {}) {
    if (!arma) return ataqueCuerpo(this, null);
    const s = arma.system;
    if (s.esCuerpo && !cuerpo) return ataqueCuerpo(this, arma);
    if (cuerpo && s.esCuerpo) return ataqueCuerpo(this, arma);
    return ataqueDistancia(this, arma);
  }

  usarExplosivo(item) {
    return detonar(this, item);
  }

  resistirVeneno(item) {
    return resistirVeneno(this, item);
  }

  /** Usa una Dote Investigativa: éxito automático en la pista. */
  async usarDote(dote) {
    const limitadas = game.settings.get(SYSTEM_ID, "limitarDotes");
    const conc = this.system.concentracion;
    if (limitadas) {
      if (conc.value <= 0) return ui.notifications.warn(tr("hardboiled.UI.NameNoTieneConcentracionParaUsar", { name: this.name }));
      await this.update({ "system.concentracion.value": conc.value - 1 });
    }
    const habilidades = dote.system.habilidades.map(h => ({
      label: HB.habilidades[h]?.label ?? h,
      valor: this.system.habilidad(h)
    }));
    const tieneHabilidad = habilidades.some(h => h.valor > 0);
    const botones = [];
    const accion = dote.system.accion;
    if (accion === "medicina") {
      botones.push({ accion: "hb-control", label: tr("hardboiled.UI.CurarCienciaNatural"), datos: { tipo: "habilidad", clave: "cienciaNatural", contexto: tr("hardboiled.UI.MedicinaTratarHeridas"), exito: "medicina" } });
    }
    if (accion === "hipnosis") {
      botones.push(
        { accion: "hb-control", label: tr("hardboiled.UI.TrancePersuasion"), datos: { tipo: "habilidad", clave: "persuasion", contexto: tr("hardboiled.UI.HipnosisEstadoHipnotico") } },
        { accion: "hb-control", label: tr("hardboiled.UI.RecuperarRecuerdos20"), datos: { tipo: "habilidad", clave: "persuasion", mod: -20, contexto: tr("hardboiled.UI.HipnosisRecuperarRecuerdos") } },
        { accion: "hb-control", label: tr("hardboiled.UI.AliviarDolor20"), datos: { tipo: "habilidad", clave: "persuasion", mod: -20, contexto: tr("hardboiled.UI.HipnosisAliviarDolor") } },
        { accion: "hb-control", label: tr("hardboiled.UI.Sugestion30"), datos: { tipo: "habilidad", clave: "persuasion", mod: -30, contexto: tr("hardboiled.UI.HipnosisSugestionPosthipnotica") } }
      );
    }
    let idiomas = null;
    if (accion === "idiomas") {
      const v = Math.max(this.system.habilidad("humanidades"), this.system.habilidad("persuasion"));
      idiomas = { cantidad: Math.floor(v / 15), lista: dote.system.idiomas };
    }
    const desc = await foundry.applications.ux.TextEditor.implementation.enrichHTML(dote.system.descripcion, { relativeTo: dote });
    return crearTarjeta({
      tarjeta: "dote",
      actor: { uuid: this.uuid, nombre: this.name, img: this.img },
      titulo: dote.name,
      img: dote.img,
      habilidades,
      tieneHabilidad,
      sinTirada: accion !== "hipnosis",
      concentracion: limitadas ? { value: conc.value - 1, max: conc.max } : null,
      descripcion: desc,
      idiomas,
      botones
    }, { actor: this });
  }

  /* -------------------------------------------- */
  /*  Heridas                                      */
  /* -------------------------------------------- */

  /** Aplica daño y emite el parte médico correspondiente. */
  async aplicarDanio(cantidad, { ko = false, origen = null } = {}) {
    cantidad = Math.max(0, Math.floor(Number(cantidad) || 0));
    if (!cantidad) return;
    const pv = this.system.pv;
    const antes = pv.value;
    const despues = antes - cantidad;
    const mitad = Math.floor(pv.max / 2);
    await this.update({ "system.pv.value": despues });

    const eventos = [];
    const botones = [];
    const suerte = (label, mod, contexto, alfallar) => botones.push({
      accion: "hb-suerte", label, datos: { mod, contexto, alfallar: alfallar ?? "", actor: this.uuid }
    });

    const colapso = despues < -10 && antes >= -10;
    const moribundo = !colapso && antes > 0 && despues <= 0;
    const grave = antes > mitad && despues <= mitad && despues > 0;

    if (colapso) {
      eventos.push({ titulo: tr("hardboiled.UI.Colapso"), texto: tr("hardboiled.UI.ElDanoSuperaEnMasDe") });
      suerte(tr("hardboiled.UI.Suerte20Sobrevivir"), -20, tr("hardboiled.UI.SobrevivirAlColapso"), "dead");
      await this.toggleStatusEffect("inconsciente", { active: true });
    } else if (moribundo) {
      eventos.push({ titulo: tr("hardboiled.UI.Moribundo"), texto: tr("hardboiled.UI.CaeInconsciente1d10MinutosYDebe") });
      suerte(tr("hardboiled.UI.SuerteEvitarLaMuerte"), 0, tr("hardboiled.UI.MoribundoEvitarLaMuerte"), "");
      botones.push({ accion: "hb-tirada", label: tr("hardboiled.UI.MinutosInconsciente1d10"), datos: { formula: "1d10", titulo: tr("hardboiled.UI.MinutosInconsciente") } });
      await this.toggleStatusEffect("inconsciente", { active: true });
    } else if (grave) {
      eventos.push({ titulo: tr("hardboiled.Datos._.GravementeHerido"), texto: tr("hardboiled.UI.MovimientoALaMitad20A") });
      if (game.settings.get(SYSTEM_ID, "inconscienciaGrave")) {
        suerte(tr("hardboiled.UI.Suerte20SeguirConsciente"), 20, tr("hardboiled.UI.EvitarCaerInconscientePorElShock"), "inconsciente");
      }
    }
    if (ko && despues > 0) {
      eventos.push({ titulo: tr("hardboiled.UI.Noqueado"), texto: tr("hardboiled.UI.DebeSuperarUnControlDeSuerte") });
      suerte(tr("hardboiled.UI.SuerteEvitarElKo"), 0, tr("hardboiled.UI.EvitarQuedarInconsciente"), "inconsciente");
    }

    return crearTarjeta({
      tarjeta: "parte",
      actor: { uuid: this.uuid, nombre: this.name, img: this.img },
      origen,
      cantidad,
      antes,
      despues,
      max: pv.max,
      pct: Math.clamp(despues / pv.max, 0, 1) * 100,
      eventos,
      botones
    }, { actor: this, whisper: this.hasPlayerOwner ? null : game.users.filter(u => u.isGM) });
  }

  /** Recupera Puntos de Vida sin superar el máximo. */
  async curar(cantidad) {
    cantidad = Math.max(0, Math.floor(Number(cantidad) || 0));
    const pv = this.system.pv;
    const nuevo = Math.min(pv.max, pv.value + cantidad);
    await this.update({ "system.pv.value": nuevo });
    return nuevo - pv.value;
  }

  /* -------------------------------------------- */
  /*  Creación de personajes                       */
  /* -------------------------------------------- */

  /** Tirada de D100 con modificador de tabla. */
  static async _tiradaTabla(tabla) {
    const roll = await new Roll("1d100").evaluate();
    const mod = tableValue(tabla, roll.total);
    return { roll, tirada: roll.total, mod, valor: Math.clamp(roll.total + mod, 1, 100) };
  }

  /** Genera los Atributos al azar según el manual. */
  async generarAtributos({ edad = null } = {}) {
    const pnj = this.type === "pnj";
    edad ??= this.system.edad ?? "adulto";
    const filas = [];
    const cambios = {};
    const rolls = [];
    for (const k of ["vigor", "destreza", "perspicacia", "carisma"]) {
      let tabla = HB.tablas.atributos;
      if (pnj) tabla = HB.tablas.pnjAtributos;
      else if (edad === "joven") tabla = HB.tablas.atributosJoven[k];
      else if (edad === "nino") tabla = HB.tablas.atributosNino[k];
      const r = await HBActor._tiradaTabla(tabla);
      rolls.push(r.roll);
      filas.push({ label: HB.atributos[k].label, tirada: r.tirada, mod: conSigno(r.mod), valor: r.valor });
      cambios[`system.atributos.${k}.value`] = r.valor;
    }
    const rs = await new Roll("1d100").evaluate();
    rolls.push(rs);
    const extraSuerte = !pnj && edad === "joven" ? 15 : !pnj && edad === "nino" ? 30 : 0;
    const suerte = Math.clamp(Math.floor(rs.total / 2) + extraSuerte, 1, 100);
    filas.push({ label: tr("hardboiled.UI.Suerte"), tirada: rs.total, mod: extraSuerte ? `÷2 +${extraSuerte}` : "÷2", valor: suerte });
    cambios["system.atributos.suerte.value"] = suerte;

    // Puntos de Vida
    const vig = cambios["system.atributos.vigor.value"];
    const pv = pvData(vig);
    const rpv = await new Roll(`${pv.dados}d10`).evaluate();
    rolls.push(rpv);
    const pvMax = pv.base + rpv.total;
    if (pnj) {
      cambios["system.pv.max"] = pvMax;
      cambios["system.pv.value"] = pvMax;
    } else {
      cambios["system.pv.tirada"] = rpv.total;
      cambios["system.pv.dados"] = pv.dados;
      cambios["system.pv.ajuste"] = 0;
      cambios["system.pv.value"] = pvMax;
    }
    await this.update(cambios);
    const s = this.system;

    return crearTarjeta({
      tarjeta: "nota",
      estilo: "ficha",
      titulo: tr("hardboiled.UI.AltaEnElExpediente"),
      actor: { uuid: this.uuid, nombre: this.name, img: this.img },
      tabla: { cabecera: ["Atributo", "D100", "Mod.", "Valor"], filas: filas.map(f => [f.label, f.tirada, f.mod, f.valor]) },
      cuerpo: `<dl class="hb-dl">
        <dt>${tr("hardboiled.UI.PuntosDeVida2")}</dt><dd>${pv.formula} → ${pvMax}</dd>
        <dt>${tr("hardboiled.UI.Pegada")}</dt><dd>+${s.pegada}</dd>
        <dt>${tr("hardboiled.UI.Movimiento")}</dt><dd>${s.movimientoBase} m</dd>
        ${pnj ? "" : `<dt>${tr("hardboiled.UI.BonificacionDePerspicacia")}</dt><dd>${tr("hardboiled.UI.BonoperspicaciaARepartirEntreHabilidades", { bonoPerspicacia: s.bonoPerspicacia })}</dd>
        <dt>${tr("hardboiled.UI.BonificacionDeCarisma")}</dt><dd>${tr("hardboiled.UI.BonocarismaARepartirEntreLiderazgoNegoci", { bonoCarisma: s.bonoCarisma })}</dd>`}
      </dl>`
    }, { actor: this, rolls });
  }

  /** Tira los dados de PV que falten tras subir el Vigor. */
  async tirarDadosPendientes() {
    const pv = this.system.pv;
    if (!pv.pendientes) return ui.notifications.info(tr("hardboiled.UI.NoHayDadosDePuntosDe"));
    const roll = await new Roll(`${pv.pendientes}d10`).evaluate();
    await this.update({
      "system.pv.tirada": pv.tirada + roll.total,
      "system.pv.dados": pv.dados + pv.pendientes,
      "system.pv.value": pv.value + roll.total
    });
    return roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this }), flavor: tr("hardboiled.UI.DadosDePuntosDeVidaPor") });
  }

  /** Genera las Habilidades principales y secundarias marcadas. */
  async generarHabilidades() {
    const pnj = this.type === "pnj";
    const marcadas = Object.entries(this.system.habilidades).filter(([, h]) => h.tipo);
    if (!marcadas.length) return ui.notifications.warn(tr("hardboiled.UI.AsignaPrimeroUnaProfesionOMarca"));
    const cambios = {};
    const filas = [];
    const rolls = [];
    for (const [k, h] of marcadas) {
      const principal = h.tipo === "principal";
      const tabla = pnj
        ? (principal ? HB.tablas.pnjPrincipales : HB.tablas.pnjSecundarias)
        : (principal ? HB.tablas.habilidadesPrincipales : HB.tablas.habilidadesSecundarias);
      const r = await HBActor._tiradaTabla(tabla);
      rolls.push(r.roll);
      cambios[`system.habilidades.${k}.value`] = r.valor;
      filas.push([HB.habilidades[k].label, principal ? "P" : "S", r.tirada, conSigno(r.mod), `${r.valor}%`]);
    }
    await this.update(cambios);
    if (!pnj) {
      const base = Object.fromEntries(Object.entries(this.system.habilidades).map(([k, h]) => [k, h.value]));
      await this.setFlag(SYSTEM_ID, "creacion", { modo: "aleatoria", base });
    }
    filas.sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
    const s = this.system;
    return crearTarjeta({
      tarjeta: "nota",
      estilo: "ficha",
      titulo: tr("hardboiled.UI.Habilidades"),
      actor: { uuid: this.uuid, nombre: this.name, img: this.img },
      tabla: { cabecera: ["Habilidad", "", "D100", "Mod.", "Total"], filas },
      cuerpo: pnj ? "" : `<p>${tr("hardboiled.UI.AhoraReparte")} <strong>+${s.bonoPerspicacia}%</strong> ${tr("hardboiled.UI.PerspicaciaEntreCualquierHabilidadY")} <strong>+${s.bonoCarisma}%</strong> ${tr("hardboiled.UI.CarismaEntreLiderazgoNegociarPersuasionY")}</p>`
    }, { actor: this, rolls });
  }

  /** Regla opcional: creación de personajes por puntos. */
  async creacionPorPuntos() {
    const cambios = {};
    for (const k of Object.keys(HB.atributos)) cambios[`system.atributos.${k}.value`] = 25;
    for (const [k, h] of Object.entries(this.system.habilidades)) {
      cambios[`system.habilidades.${k}.value`] = h.tipo === "principal" ? 45 : h.tipo === "secundaria" ? 20 : 0;
    }
    await this.update(cambios);
    await this.update({ "system.pv.value": this.system.pv.max });
    await this.setFlag(SYSTEM_ID, "creacion", { modo: "puntos" });
  }

  /** Cierra la mesa de creación. */
  cerrarCreacion() {
    return this.unsetFlag(SYSTEM_ID, "creacion");
  }

  /** Estado de la mesa de creación para la hoja. */
  get estadoCreacion() {
    const c = this.getFlag(SYSTEM_ID, "creacion");
    if (!c) return null;
    const s = this.system;
    const habs = Object.entries(s.habilidades);
    if (c.modo === "puntos") {
      const a = k => s.atributo(k);
      const gastoAttr = ["vigor", "destreza", "perspicacia", "carisma"].reduce((t, k) => t + a(k) - 25, 0) + 2 * (a("suerte") - 25);
      const gastoP = habs.filter(([, h]) => h.tipo === "principal").reduce((t, [, h]) => t + h.value - 45, 0);
      const gastoS = habs.filter(([, h]) => h.tipo === "secundaria").reduce((t, [, h]) => t + h.value - 20, 0);
      const avisos = [];
      if (a("suerte") > 50) avisos.push(tr("hardboiled.UI.LaSuerteNoPuedePasarDe"));
      if (habs.some(([, h]) => h.tipo === "secundaria" && h.value > 80)) avisos.push(tr("hardboiled.UI.LasSecundariasNoPuedenPasarDe"));
      if (habs.some(([, h]) => h.tipo && h.value < (h.tipo === "principal" ? 46 : 21))) avisos.push(tr("hardboiled.UI.CadaHabilidadDebeRecibirAlMenos"));
      return {
        modo: "puntos",
        bolsas: [
          { label: tr("hardboiled.UI.Atributos"), total: 150, resto: 150 - gastoAttr, nota: tr("hardboiled.UI.SuerteCuestaElDoble") },
          { label: tr("hardboiled.UI.Principales2"), total: 125, resto: 125 - gastoP, nota: "desde 45%" },
          { label: tr("hardboiled.UI.Secundarias2"), total: 250, resto: 250 - gastoS, nota: tr("hardboiled.UI.Desde20Max80") }
        ],
        avisos
      };
    }
    const base = c.base ?? {};
    let social = 0, total = 0;
    for (const [k, h] of habs) {
      const d = Math.max(0, h.value - (base[k] ?? 0));
      total += d;
      if (HB.habilidadesSociales.includes(k)) social += d;
    }
    const usadoCar = Math.min(social, s.bonoCarisma);
    return {
      modo: "aleatoria",
      bolsas: [
        { label: tr("hardboiled.Datos._.Perspicacia"), total: s.bonoPerspicacia, resto: s.bonoPerspicacia - (total - usadoCar), nota: "cualquier Habilidad" },
        { label: tr("hardboiled.Datos._.Carisma"), total: s.bonoCarisma, resto: s.bonoCarisma - usadoCar, nota: "solo sociales" }
      ],
      avisos: habs.some(([, h]) => h.value > 100) ? [tr("hardboiled.UI.NingunaHabilidadPuedePasarDe100")] : []
    };
  }

  /** Ahorros y posesiones iniciales según la profesión. */
  async generarDinero() {
    const prof = this.system.profesion;
    if (!prof) return ui.notifications.warn(tr("hardboiled.UI.ElPersonajeNoTieneProfesion"));
    const ra = await new Roll(prof.system.ahorros || "0").evaluate();
    const rp = await new Roll(prof.system.posesiones || "0").evaluate();
    await this.update({ "system.dinero.ahorros": ra.total, "system.dinero.posesiones": rp.total });
    return crearTarjeta({
      tarjeta: "nota",
      estilo: "ficha",
      titulo: tr("hardboiled.UI.AhorrosYPosesiones"),
      actor: { uuid: this.uuid, nombre: this.name, img: this.img },
      cuerpo: `<dl class="hb-dl">
        <dt>${tr("hardboiled.UI.AhorrosIniciales")}</dt><dd>${prof.system.ahorros} → <strong>${ra.total} $</strong></dd>
        <dt>${tr("hardboiled.UI.PosesionesIniciales")}</dt><dd>${prof.system.posesiones} → <strong>${rp.total} $</strong> ${tr("hardboiled.UI.ParaGastarEnTodoLoQue")}</dd>
        <dt>${tr("hardboiled.UI.SueldoMensual")}</dt><dd>${prof.system.sueldo} $</dd>
      </dl>`
    }, { actor: this, rolls: [ra, rp] });
  }

  /** Asigna una profesión: marca Habilidades principales y secundarias. */
  async aplicarProfesion(item) {
    const viejas = this.items.filter(i => i.type === "profesion").map(i => i.id);
    if (viejas.length) await this.deleteEmbeddedDocuments("Item", viejas);
    const datos = item.toObject();
    delete datos._id;
    const [creada] = await this.createEmbeddedDocuments("Item", [datos]);
    const cambios = {};
    for (const k of Object.keys(HB.habilidades)) {
      cambios[`system.habilidades.${k}.tipo`] = item.system.habilidades[k] ?? "";
    }
    if (this.type === "pnj") cambios["system.profesionNombre"] = item.name;
    await this.update(cambios);

    // Requisitos
    const req = item.system.requisito;
    if (req) {
      const valor = Number(req.match(/\d+/)?.[0]) || 0;
      const faltan = Object.keys(HB.atributos).filter(k => normalizar(req).includes(normalizar(HB.atributos[k].label)) && this.system.atributo(k) < valor);
      if (faltan.length) ui.notifications.warn(tr("hardboiled.UI.NameRequiereReqName2NoCumple", { name: item.name, req, name2: this.name }));
    }
    // Dotes fijas
    const fijas = item.system.listaDotesFijas;
    if (fijas.length) await this.anadirDotesPorNombre(fijas);
    return creada;
  }

  /** Busca Dotes por nombre en los compendios y las añade. */
  async anadirDotesPorNombre(nombres) {
    const pack = game.packs.get(`${SYSTEM_ID}.dotes`);
    if (!pack) return;
    const indice = await pack.getIndex();
    const existentes = new Set(this.itemTypes.dote.map(d => normalizar(d.name)));
    const crear = [];
    for (let n of nombres) {
      n = HB.aliasDotes[normalizar(n)] ?? n;
      if (existentes.has(normalizar(n))) continue;
      const entrada = indice.find(e => normalizar(e.name) === normalizar(n));
      if (!entrada) continue;
      const doc = await pack.getDocument(entrada._id);
      crear.push(doc.toObject());
    }
    if (crear.length) await this.createEmbeddedDocuments("Item", crear);
  }

  /* -------------------------------------------- */
  /*  Experiencia sin niveles                      */
  /* -------------------------------------------- */

  async mejorarRasgo(tipo, clave) {
    const ruta = tipo === "atributo" ? `system.atributos.${clave}.value` : `system.habilidades.${clave}.value`;
    const valor = foundry.utils.getProperty(this, ruta) ?? 0;
    if (valor >= 100) return ui.notifications.info(tr("hardboiled.UI.YaEstaAl100"));
    const coste = costeProgresion(valor, tipo === "atributo");
    if (this.system.px.disponible < coste) return ui.notifications.warn(tr("hardboiled.UI.HacenFaltaCostePxYSolo", { coste, disponible: this.system.px.disponible }));
    await this.update({ [ruta]: valor + 1, "system.px.gastado": this.system.px.gastado + coste });
  }
}
