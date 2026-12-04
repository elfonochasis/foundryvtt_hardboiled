import { HB, PATH, SYSTEM_ID, tableRow } from "../config.mjs";
import { crearTarjeta } from "../dice/chat.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/** Registro de atención policial (regla opcional del capítulo 5). */
export class HBAtencionPolicial extends HandlebarsApplicationMixin(ApplicationV2) {

  static DEFAULT_OPTIONS = {
    id: "hb-atencion-policial",
    classes: ["hardboiled", "hb-app", "hb-atencion"],
    window: { title: "Atención policial", icon: "fa-solid fa-building-shield", resizable: true },
    position: { width: 560, height: 680 },
    actions: {
      sumar: HBAtencionPolicial.#sumar,
      tirar: HBAtencionPolicial.#tirar,
      pasarTiempo: HBAtencionPolicial.#pasarTiempo,
      ajustar: HBAtencionPolicial.#ajustar,
      limpiar: HBAtencionPolicial.#limpiar
    }
  };

  static PARTS = {
    cuerpo: { template: `${PATH}/templates/apps/atencion.hbs`, scrollable: [".hb-app-cuerpo"] }
  };

  static get estado() {
    const e = game.settings.get(SYSTEM_ID, "atencionValor") ?? {};
    return { valor: Number(e.valor) || 0, registro: Array.isArray(e.registro) ? e.registro : [] };
  }

  static async guardar(valor, entrada) {
    const e = this.estado;
    e.valor = Math.clamp(Math.round(valor), 0, 100);
    if (entrada) e.registro = [{ fecha: new Date().toLocaleDateString("es-ES"), ...entrada }, ...e.registro].slice(0, 30);
    await game.settings.set(SYSTEM_ID, "atencionValor", e);
  }

  async _prepareContext() {
    const { valor, registro } = HBAtencionPolicial.estado;
    const [, intervalo, reduccion] = tableRow(HB.reduccionAtencion, Math.max(1, valor));
    return {
      valor,
      registro,
      crimenes: HB.crimenes,
      intervalo, reduccion,
      esGM: game.user.isGM,
      zona: valor >= 60 ? "roja" : valor >= 30 ? "ambar" : "calma",
      marcas: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
    };
  }

  static async #sumar(event, target) {
    if (!game.user.isGM) return;
    const mod = Number(target.dataset.mod) || 0;
    const { valor } = HBAtencionPolicial.estado;
    await HBAtencionPolicial.guardar(valor + mod, { texto: target.dataset.texto ?? "Ajuste manual", mod });
  }

  static async #ajustar() {
    if (!game.user.isGM) return;
    const input = this.element.querySelector("[name='ajuste']");
    const mod = Number(input?.value) || 0;
    if (!mod) return;
    const { valor } = HBAtencionPolicial.estado;
    await HBAtencionPolicial.guardar(valor + mod, { texto: "Ajuste manual", mod });
  }

  static async #pasarTiempo() {
    if (!game.user.isGM) return;
    const { valor } = HBAtencionPolicial.estado;
    if (valor <= 0) return;
    const [, intervalo, reduccion] = tableRow(HB.reduccionAtencion, valor);
    await HBAtencionPolicial.guardar(valor - reduccion, { texto: `Pasa el tiempo sin incidentes (${intervalo})`, mod: -reduccion });
  }

  static async #limpiar() {
    if (!game.user.isGM) return;
    await HBAtencionPolicial.guardar(0, { texto: "Expediente archivado", mod: 0 });
  }

  static async #tirar() {
    if (!game.user.isGM) return;
    const { valor } = HBAtencionPolicial.estado;
    const roll = await new Roll("1d100").evaluate();
    const actua = roll.total < valor;
    const publica = game.settings.get(SYSTEM_ID, "atencionPublica");
    await crearTarjeta({
      tarjeta: "nota",
      estilo: "policia",
      titulo: actua ? "La policía llama a la puerta" : "La jefatura no mueve ficha",
      cuerpo: `<p class="hb-grande">${roll.total} <small>contra</small> ${valor}%</p>
        <p>${actua
          ? "Los agentes han identificado a los personajes como sospechosos: acudirán a interrogarlos o incluso a detenerlos. Si el crimen es federal, puede intervenir una agencia nacional."
          : "Por ahora nadie ha atado cabos."}</p>`
    }, { rolls: [roll], rollMode: publica ? "publicroll" : "gmroll" });
    await HBAtencionPolicial.guardar(valor, { texto: `Tirada de atención: ${roll.total} → ${actua ? "actúan" : "nada"}`, mod: 0 });
  }
}
