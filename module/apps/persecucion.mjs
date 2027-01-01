import { HB, PATH, SYSTEM_ID } from "../config.mjs";
import { evaluar, sumaMods } from "../dice/control.mjs";
import { crearTarjeta } from "../dice/chat.mjs";
import { t as tr } from "../i18n.mjs";

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;

const NUEVA = () => ({
  tipo: "persecucion",
  meta: 100,
  perder: 50,
  localizacion: "normal",
  clima: "despejado",
  ronda: 0,
  participantes: [],
  final: null
});

/** Tablero de carreras y persecuciones (capítulo 2). */
export class HBPersecucion extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: "hb-persecucion",
    classes: ["hardboiled", "hb-app", "hb-persecucion"],
    window: { title: "hardboiled.UI.CarrerasYPersecuciones", icon: "fa-solid fa-car-side", resizable: true },
    position: { width: 840, height: 640 },
    actions: {
      anadir: HBPersecucion.#anadir,
      quitar: HBPersecucion.#quitar,
      tirar: HBPersecucion.#tirar,
      reiniciar: HBPersecucion.#reiniciar,
      nueva: HBPersecucion.#nueva
    }
  };

  static PARTS = {
    cuerpo: { template: `${PATH}/templates/apps/persecucion.hbs`, scrollable: [""] }
  };

  static get estado() {
    return foundry.utils.mergeObject(NUEVA(), game.settings.get(SYSTEM_ID, "persecucion") ?? {}, { inplace: false });
  }

  static async guardar(estado) {
    await game.settings.set(SYSTEM_ID, "persecucion", estado);
  }

  async _prepareContext() {
    const e = HBPersecucion.estado;
    const carrera = e.tipo === "carrera";
    const totalDe = p => p.acumulado + (p.rol === "perseguido" ? (p.inicial || 0) : 0);
    const maxPerseguidor = Math.max(0, ...e.participantes.filter(p => p.rol === "perseguidor").map(totalDe));
    const tope = carrera
      ? Math.max(e.meta, ...e.participantes.map(totalDe))
      : Math.max(1, ...e.participantes.map(totalDe), maxPerseguidor + e.perder);
    const participantes = e.participantes.map(p => {
      const total = totalDe(p);
      let estado = "";
      if (carrera && total >= e.meta) estado = tr("hardboiled.UI.EnMeta");
      if (!carrera && p.rol === "perseguido") {
        const ventaja = total - maxPerseguidor;
        estado = ventaja >= e.perder ? "Escapa" : ventaja <= 0 && e.ronda > 0 ? "Alcanzado" : tr("hardboiled.UI.VentajaVentaja", { ventaja });
      }
      return {
        ...p, total,
        pos: Math.clamp(total / tope, 0, 1) * 100,
        estado,
        aPie: p.habilidad === "destreza"
      };
    });
    return {
      e, carrera, participantes,
      esGM: game.user.isGM,
      tope,
      metaPos: carrera ? Math.clamp(e.meta / tope, 0, 1) * 100 : null,
      escapePos: !carrera ? Math.clamp((maxPerseguidor + e.perder) / tope, 0, 1) * 100 : null,
      config: HB.persecucion,
      roles: carrera ? { corredor: "Competidor" } : { perseguido: tr("hardboiled.UI.Perseguido"), perseguidor: tr("hardboiled.UI.Perseguidor") }
    };
  }

  async _onRender(context, options) {
    await super._onRender(context, options);
    if (!game.user.isGM) return;
    this.element.querySelectorAll("[data-campo]").forEach(el => {
      el.addEventListener("change", async () => {
        const e = HBPersecucion.estado;
        const id = el.closest("[data-pid]")?.dataset.pid;
        let valor = el.type === "number" || el.dataset.numero ? Number(el.value) || 0 : el.value;
        if (id) {
          const p = e.participantes.find(x => x.id === id);
          if (p) p[el.dataset.campo] = valor;
        } else {
          e[el.dataset.campo] = valor;
          if (el.dataset.campo === "tipo") for (const p of e.participantes) p.rol = valor === "carrera" ? "corredor" : (p.rol === "corredor" ? "perseguidor" : p.rol);
        }
        await HBPersecucion.guardar(e);
      });
    });
  }

  static async #anadir() {
    const tokens = canvas.tokens?.controlled ?? [];
    if (!tokens.length) return ui.notifications.warn(tr("hardboiled.UI.SeleccionaLosTokensQueParticipan"));
    const e = HBPersecucion.estado;
    for (const t of tokens) {
      if (!t.actor || e.participantes.some(p => p.uuid === t.document.uuid)) continue;
      const vehiculo = t.actor.itemTypes.vehiculo?.[0];
      e.participantes.push({
        id: foundry.utils.randomID(),
        uuid: t.document.uuid,
        actorUuid: t.actor.uuid,
        nombre: t.name,
        img: t.document.texture.src,
        rol: e.tipo === "carrera" ? "corredor" : (e.participantes.length ? "perseguidor" : "perseguido"),
        habilidad: vehiculo ? vehiculo.system.habilidad : "destreza",
        maniobra: vehiculo?.system.maniobra ?? 0,
        velocidad: vehiculo?.system.velocidad ?? 0,
        inicial: 0,
        acumulado: 0,
        ultimo: null
      });
    }
    await HBPersecucion.guardar(e);
  }

  static async #quitar(event, target) {
    const e = HBPersecucion.estado;
    e.participantes = e.participantes.filter(p => p.id !== target.closest("[data-pid]").dataset.pid);
    await HBPersecucion.guardar(e);
  }

  static async #reiniciar() {
    const e = HBPersecucion.estado;
    e.ronda = 0;
    e.final = null;
    for (const p of e.participantes) { p.acumulado = 0; p.ultimo = null; }
    await HBPersecucion.guardar(e);
  }

  static async #nueva() {
    const ok = await DialogV2.confirm({
      window: { title: tr("hardboiled.UI.NuevaEscena") },
      classes: ["hardboiled", "hb-dialogo"],
      content: `<p class="hb-dialogo-texto">${tr("hardboiled.UI.BorrarTodosLosParticipantesYEmpezar")}</p>`
    });
    if (ok) await HBPersecucion.guardar(NUEVA());
  }

  /** Tira una ronda de controles opuestos para todos los participantes. */
  static async #tirar() {
    const e = HBPersecucion.estado;
    if (!e.participantes.length) return ui.notifications.warn(tr("hardboiled.UI.NoHayParticipantes"));
    const modLugar = HB.persecucion.localizacion[e.localizacion]?.mod ?? 0;
    const modClima = HB.persecucion.clima[e.clima]?.mod ?? 0;
    const rolls = [];
    const filas = [];
    e.ronda += 1;

    for (const p of e.participantes) {
      const actor = fromUuidSync(p.uuid)?.actor ?? fromUuidSync(p.actorUuid);
      if (!actor) continue;
      const tipo = p.habilidad === "destreza" ? "atributo" : "habilidad";
      const rasgo = actor.valorRasgo(tipo, p.habilidad);
      const aPie = p.habilidad === "destreza";
      const mods = [
        { label: tr("hardboiled.UI.Lugar"), value: modLugar },
        { label: tr("hardboiled.UI.Clima"), value: modClima },
        ...actor.modificadoresAutomaticos(tipo, p.habilidad)
      ];
      if (!aPie) mods.push({ label: tr("hardboiled.UI.Maniobrabilidad"), value: Number(p.maniobra) || 0 });
      let base = rasgo.base;
      if (rasgo.sinHabilidad) base = Math.floor(actor.system.atributo("destreza") / 10);
      const objetivo = base + sumaMods(mods);
      const roll = await new Roll("1d100").evaluate();
      rolls.push(roll);
      const r = evaluar(roll.total, objetivo);
      let ne = 0;
      if (r.exito) {
        const extra = aPie ? actor.system.movimiento * 5 : Number(p.velocidad) || 0;
        ne = Math.max(0, r.ne + extra);
      }
      p.acumulado += ne;
      p.ultimo = { tirada: roll.total, objetivo, exito: r.exito, ne, acciones: r.exito ? Math.floor(r.ne / 25) : 0 };
      filas.push([p.nombre, `${roll.total} / ${objetivo}`, r.exito ? `+${ne}` : "falla", p.acumulado + (p.rol === "perseguido" ? p.inicial || 0 : 0), p.ultimo.acciones || "—"]);
    }

    // Resultado
    const carrera = e.tipo === "carrera";
    const totalDe = p => p.acumulado + (p.rol === "perseguido" ? (p.inicial || 0) : 0);
    let desenlace = "";
    if (carrera) {
      const llegan = e.participantes.filter(p => totalDe(p) >= e.meta).sort((a, b) => totalDe(b) - totalDe(a));
      if (llegan.length) {
        desenlace = tr("hardboiled.UI.NombreCruzaLaMetaPrimero", { nombre: llegan[0].nombre });
        e.final = desenlace;
      }
    } else {
      const maxP = Math.max(0, ...e.participantes.filter(p => p.rol === "perseguidor").map(totalDe));
      const partes = [];
      for (const p of e.participantes.filter(x => x.rol === "perseguido")) {
        const v = totalDe(p) - maxP;
        if (v >= e.perder) partes.push(`${p.nombre} les da esquinazo.`);
        else if (v <= 0) partes.push(`${p.nombre} es alcanzado.`);
      }
      desenlace = partes.join(" ");
      if (desenlace) e.final = desenlace;
    }

    await HBPersecucion.guardar(e);
    await crearTarjeta({
      tarjeta: "nota",
      estilo: "persecucion",
      titulo: tr("hardboiled.UI.PTiradaRonda", { p: carrera ? tr("hardboiled.UI.Carrera") : tr("hardboiled.UI.Persecucion"), ronda: e.ronda }),
      tabla: { cabecera: ["Participante", "D100", "NE", "Acumulado", "Acciones"], filas },
      cuerpo: `${desenlace ? `<p class="hb-desenlace">${desenlace}</p>` : ""}<p class="hb-pie">${tr("hardboiled.UI.Cada25PuntosDeNivelDe")}</p>`
    }, { rolls, modo: "public" });
  }
}
