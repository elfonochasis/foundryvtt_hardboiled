import { HB, tableValue, pvData, nivelPorPx } from "../config.mjs";

const fields = foundry.data.fields;

/* -------------------------------------------- */
/*  Campos reutilizables                         */
/* -------------------------------------------- */

function atributoField(initial) {
  return new fields.SchemaField({
    value: new fields.NumberField({ required: true, integer: true, min: 0, max: 100, initial })
  });
}

function habilidadesField() {
  const schema = {};
  for (const key of Object.keys(HB.habilidades)) {
    schema[key] = new fields.SchemaField({
      value: new fields.NumberField({ required: true, integer: true, min: 0, max: 100, initial: 0 }),
      tipo: new fields.StringField({ required: true, blank: true, initial: "", choices: HB.tiposHabilidad })
    });
  }
  return new fields.SchemaField(schema);
}

function atributosField() {
  return new fields.SchemaField({
    vigor: atributoField(50),
    destreza: atributoField(50),
    perspicacia: atributoField(50),
    carisma: atributoField(50),
    suerte: atributoField(25)
  });
}

/* -------------------------------------------- */
/*  Base común                                   */
/* -------------------------------------------- */

class HBActorData extends foundry.abstract.TypeDataModel {

  static defineSchema() {
    return {
      atributos: atributosField(),
      habilidades: habilidadesField(),
      concentracion: new fields.SchemaField({
        value: new fields.NumberField({ required: true, integer: true, min: 0, initial: 5 })
      }),
      moralidad: new fields.NumberField({ required: true, integer: true, min: 0, max: 100, initial: 50 }),
      virtudes: new fields.StringField({ required: true, blank: true, initial: "" }),
      vicios: new fields.StringField({ required: true, blank: true, initial: "" }),
      notas: new fields.HTMLField({ required: true, blank: true, initial: "" })
    };
  }

  /** Valor del atributo. */
  atributo(key) {
    return Number(this.atributos[key]?.value) || 0;
  }

  prepareDerivedData() {
    const vig = this.atributo("vigor");
    const des = this.atributo("destreza");
    const per = this.atributo("perspicacia");
    const car = this.atributo("carisma");

    this.pegada = tableValue(HB.tablas.pegada, vig);
    this.pegadaUltra = this.pegada * 2;
    this.bonoPerspicacia = tableValue(HB.tablas.bonoPerspicacia, per);
    this.bonoCarisma = tableValue(HB.tablas.bonoCarisma, car);
    this.inmoralidad = 100 - (Number(this.moralidad) || 0);
    this.virtudesLista = this.virtudes.split("\n").map(s => s.trim()).filter(Boolean);
    this.viciosLista = this.vicios.split("\n").map(s => s.trim()).filter(Boolean);
    this.concentracion.max = tableValue(HB.tablas.concentracion, per);

    // Carga
    let carga = 0;
    let rd = 0;
    for (const item of this.parent.items) {
      const s = item.system;
      const cantidad = Number(s.cantidad ?? 1) || 0;
      carga += (Number(s.peso) || 0) * (item.type === "equipo" || item.type === "explosivo" ? cantidad : 1);
      if (item.type === "armadura" && s.equipada) rd = Math.max(rd, Number(s.rd) || 0);
    }
    this.carga = { value: Math.round(carga * 10) / 10, max: vig * 2 };
    this.carga.pesada = this.carga.value > this.carga.max;
    this.rd = rd;

    // Heridas y movimiento
    this._prepararPuntosVida();
    const pv = this.pv;
    pv.mitad = Math.floor(pv.max / 2);
    this.heridas = {
      grave: pv.value <= pv.mitad,
      moribundo: pv.value <= 0,
      colapso: pv.value < -10
    };
    pv.pct = pv.max > 0 ? Math.clamp(pv.value / pv.max, 0, 1) * 100 : 0;

    this.movimientoBase = tableValue(HB.tablas.movimiento, vig + des);
    let mov = this.movimientoBase;
    if (this.carga.pesada) mov = Math.floor(mov / 2);
    if (this.heridas.grave) mov = Math.floor(mov / 2);
    this.movimiento = mov;
    this.esprint = mov * 2;
    this.carrera = mov * 5;
    this.salto = mov + 3;
    this.escalar = Math.floor(mov / 2);
    this.lanzamiento = { parabola: Math.floor((vig + des) / 10), recto: Math.floor(vig / 10) };
  }

  _prepararPuntosVida() {}

  /** Puntuación total de una habilidad. */
  habilidad(key) {
    return Number(this.habilidades[key]?.value) || 0;
  }
}

/* -------------------------------------------- */
/*  Investigador                                 */
/* -------------------------------------------- */

export class InvestigadorData extends HBActorData {

  static defineSchema() {
    return {
      ...super.defineSchema(),
      pv: new fields.SchemaField({
        value: new fields.NumberField({ required: true, integer: true, min: -999, initial: 50 }),
        tirada: new fields.NumberField({ required: true, integer: true, min: 0, initial: 5 }),
        dados: new fields.NumberField({ required: true, integer: true, min: 0, initial: 1 }),
        ajuste: new fields.NumberField({ required: true, integer: true, initial: 0 })
      }),
      px: new fields.SchemaField({
        total: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 }),
        gastado: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 })
      }),
      edad: new fields.StringField({ required: true, initial: "adulto", choices: HB.edades }),
      detalles: new fields.SchemaField({
        edad: new fields.StringField({ required: true, blank: true, initial: "" }),
        altura: new fields.StringField({ required: true, blank: true, initial: "" }),
        peso: new fields.StringField({ required: true, blank: true, initial: "" }),
        origen: new fields.StringField({ required: true, blank: true, initial: "" }),
        epoca: new fields.StringField({ required: true, blank: true, initial: "" }),
        apariencia: new fields.StringField({ required: true, blank: true, initial: "" })
      }),
      dinero: new fields.SchemaField({
        ahorros: new fields.NumberField({ required: true, min: 0, initial: 0 }),
        efectivo: new fields.NumberField({ required: true, min: 0, initial: 0 }),
        posesiones: new fields.NumberField({ required: true, min: 0, initial: 0 })
      }),
      biografia: new fields.HTMLField({ required: true, blank: true, initial: "" })
    };
  }

  _prepararPuntosVida() {
    const datos = pvData(this.atributo("vigor"));
    this.pv.base = datos.base;
    this.pv.formula = datos.formula;
    this.pv.dadosRequeridos = datos.dados;
    this.pv.pendientes = Math.max(0, datos.dados - this.pv.dados);
    this.pv.max = Math.max(1, datos.base + this.pv.tirada + this.pv.ajuste);
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    const { actual, siguiente } = nivelPorPx(this.px.total);
    this.nivel = actual.nivel;
    this.nivelSiguiente = siguiente;
    this.px.disponible = Math.max(0, this.px.total - this.px.gastado);
    this.profesion = this.parent.items.find(i => i.type === "profesion") ?? null;
  }
}

/* -------------------------------------------- */
/*  Personaje no jugador                         */
/* -------------------------------------------- */

export class PnjData extends HBActorData {

  static defineSchema() {
    return {
      ...super.defineSchema(),
      tipo: new fields.StringField({ required: true, initial: "secundario", choices: HB.tiposPnj }),
      profesionNombre: new fields.StringField({ required: true, blank: true, initial: "" }),
      nivel: new fields.NumberField({ required: true, integer: true, min: 0, initial: 0 }),
      pv: new fields.SchemaField({
        value: new fields.NumberField({ required: true, integer: true, min: -999, initial: 50 }),
        max: new fields.NumberField({ required: true, integer: true, min: 1, initial: 50 })
      }),
      equipoTexto: new fields.StringField({ required: true, blank: true, initial: "" })
    };
  }

  _prepararPuntosVida() {
    this.pv.formula = pvData(this.atributo("vigor")).formula;
  }

  prepareDerivedData() {
    super.prepareDerivedData();
    this.profesion = this.parent.items.find(i => i.type === "profesion") ?? null;
  }
}
