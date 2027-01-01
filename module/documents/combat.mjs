import { PATH, SYSTEM_ID } from "../config.mjs";
import { evaluar } from "../dice/control.mjs";
import { crearTarjeta } from "../dice/chat.mjs";
import { t as tr, registraDatos } from "../i18n.mjs";

const RANGOS = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king", "ace"];
const NOMBRE_RANGO = { jack: "J", queen: "Q", king: "K", ace: "A" };
const PALOS = { spades: { valor: 4, simbolo: "♠", nombre: "picas" }, hearts: { valor: 3, simbolo: "♥", nombre: "corazones" }, diamonds: { valor: 2, simbolo: "♦", nombre: "diamantes" }, clubs: { valor: 1, simbolo: "♣", nombre: "tréboles" } };

function mazoNuevo() {
  const mazo = ["joker-1", "joker-2"];
  for (const r of RANGOS) for (const p of Object.keys(PALOS)) mazo.push(`${r}-${p}`);
  for (let i = mazo.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mazo[i], mazo[j]] = [mazo[j], mazo[i]];
  }
  return mazo;
}

/** Datos de una carta de póquer: valor de iniciativa, texto e icono. */
export function datosCarta(codigo) {
  if (codigo.startsWith("joker")) {
    return { valor: codigo === "joker-1" ? 200 : 199, texto: tr("hardboiled.UI.Comodin"), img: `${PATH}/icons/cartas/card-joker.svg`, comodin: true };
  }
  const [rango, palo] = codigo.split("-");
  const valor = (RANGOS.indexOf(rango) + 2) * 10 + PALOS[palo].valor;
  return {
    valor,
    texto: `${NOMBRE_RANGO[rango] ?? rango}${PALOS[palo].simbolo}`,
    rojo: ["hearts", "diamonds"].includes(palo),
    img: `${PATH}/icons/cartas/card-${rango}-${palo}.svg`,
    comodin: false
  };
}

export class HBCombat extends Combat {

  /** Iniciativa según el modo elegido en la configuración del sistema. */
  async rollInitiative(ids, { updateTurn = true } = {}) {
    ids = typeof ids === "string" ? [ids] : Array.from(ids);
    const modo = game.settings.get(SYSTEM_ID, "iniciativa");
    const actual = this.combatant?.id;
    const updates = [];
    const filas = [];
    const rolls = [];
    let mazo = foundry.utils.deepClone(this.getFlag(SYSTEM_ID, "mazo") ?? []);
    let comodin = this.getFlag(SYSTEM_ID, "comodin") ?? false;

    for (const id of ids) {
      const c = this.combatants.get(id);
      if (!c?.isOwner || !c.actor) continue;
      const des = c.actor.system.atributo("destreza");
      const per = c.actor.system.atributo("perspicacia");
      let valor;
      if (modo === "aleatoria") {
        const roll = await new Roll("1d100").evaluate();
        rolls.push(roll);
        const r = evaluar(roll.total, des);
        valor = (r.exito ? 200 + r.ne : 100 - roll.total) + per / 1000;
        filas.push({ nombre: c.name, img: c.img, texto: `${roll.total} / ${des}`, detalle: r.exito ? `NE ${r.ne}` : tr("hardboiled.UI.FallaPorDes", { des: roll.total - des }) });
      } else if (modo === "cartas") {
        if (!mazo.length) mazo = mazoNuevo();
        const codigo = mazo.pop();
        const carta = datosCarta(codigo);
        if (carta.comodin) comodin = true;
        valor = carta.valor + per / 1000;
        filas.push({ nombre: c.name, img: c.img, carta, detalle: carta.comodin ? tr("hardboiled.UI.PuedeActuarCuandoQuieraYSuma") : "" });
      } else {
        valor = des + per / 1000;
      }
      updates.push({ _id: id, initiative: Math.round(valor * 1000) / 1000 });
    }
    if (!updates.length) return this;
    await this.updateEmbeddedDocuments("Combatant", updates);
    if (modo === "cartas") await this.update({ [`flags.${SYSTEM_ID}.mazo`]: mazo, [`flags.${SYSTEM_ID}.comodin`]: comodin });
    if (updateTurn && actual) await this.update({ turn: this.turns.findIndex(t => t.id === actual) });

    if (modo !== "fija" && filas.length) {
      await crearTarjeta({
        tarjeta: "iniciativa",
        modo,
        titulo: modo === "cartas" ? tr("hardboiled.UI.RepartoDeCartas") : tr("hardboiled.UI.IniciativaAleatoria"),
        filas
      }, { rolls, sonido: modo === "aleatoria" });
    }
    return this;
  }

  /** En el modo de cartas se reparte de nuevo cada turno. */
  async nextRound() {
    const r = await super.nextRound();
    if (game.settings.get(SYSTEM_ID, "iniciativa") === "cartas" && game.user.isGM) {
      if (this.getFlag(SYSTEM_ID, "comodin")) {
        await this.update({ [`flags.${SYSTEM_ID}.mazo`]: mazoNuevo(), [`flags.${SYSTEM_ID}.comodin`]: false });
      }
      await this.rollAll({ updateTurn: false });
      await this.update({ turn: 0 });
    }
    return r;
  }

  async startCombat() {
    if (game.settings.get(SYSTEM_ID, "iniciativa") === "cartas") {
      await this.update({ [`flags.${SYSTEM_ID}.mazo`]: mazoNuevo(), [`flags.${SYSTEM_ID}.comodin`]: false });
    }
    return super.startCombat();
  }

}

registraDatos({ PALOS });
