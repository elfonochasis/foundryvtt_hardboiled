import { HB } from "../config.mjs";
import { t } from "../i18n.mjs";

const fields = foundry.data.fields;

const texto = (initial = "") => new fields.StringField({ required: true, blank: true, initial });
const numero = (initial = 0, opts = {}) => new fields.NumberField({ required: true, nullable: false, initial, ...opts });
const entero = (initial = 0, opts = {}) => numero(initial, { integer: true, ...opts });
const booleano = (initial = false) => new fields.BooleanField({ required: true, initial });
const html = () => new fields.HTMLField({ required: true, blank: true, initial: "" });
const listaHabilidades = () => new fields.ArrayField(
  new fields.StringField({ required: true, blank: false, choices: () => Object.fromEntries(Object.entries(HB.habilidades).map(([k, v]) => [k, v.label])) })
);

/** Analiza una fórmula de daño del manual: "3d10+2", "+2", "1d10", "1". */
export function analizarDanio(formula) {
  const f = String(formula ?? "").replace(/\s+/g, "").toLowerCase();
  const m = f.match(/^(?:(\d*)d(\d+))?([+-]\d+)?$/) ?? f.match(/^(\d+)$/);
  if (!m) return { dados: 0, caras: 10, plano: 0, valida: false };
  if (m.length === 2) return { dados: 0, caras: 10, plano: Number(m[1]), valida: true };
  const dados = m[2] ? Number(m[1] || 1) : 0;
  return { dados, caras: Number(m[2] || 10), plano: Number(m[3] || 0), valida: true };
}

class HBItemData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return { descripcion: html() };
  }
}

/* -------------------------------------------- */

export class ProfesionData extends HBItemData {
  static defineSchema() {
    const asignacion = {};
    for (const key of Object.keys(HB.habilidades)) {
      asignacion[key] = new fields.StringField({ required: true, blank: true, initial: "", choices: HB.tiposHabilidad });
    }
    return {
      ...super.defineSchema(),
      requisito: texto(),
      edad: new fields.StringField({ required: true, initial: "adulto", choices: HB.edades }),
      habilidades: new fields.SchemaField(asignacion),
      eleccion: texto(),
      dotes: texto(),
      dotesFijas: texto(),
      numDotes: entero(6, { min: 0 }),
      ahorros: texto("1d10*500"),
      posesiones: texto("2d10*1500"),
      sueldo: texto("1000")
    };
  }

  get principales() {
    return Object.entries(this.habilidades).filter(([, t]) => t === "principal").map(([k]) => k);
  }

  get secundarias() {
    return Object.entries(this.habilidades).filter(([, t]) => t === "secundaria").map(([k]) => k);
  }

  get listaDotes() {
    return this.dotes.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
  }

  get listaDotesFijas() {
    return this.dotesFijas.split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
  }
}

/* -------------------------------------------- */

export class DoteData extends HBItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      habilidades: listaHabilidades(),
      resiste: listaHabilidades(),
      accion: new fields.StringField({
        required: true, blank: true, initial: "",
        choices: { "": t("hardboiled.UI.Ninguna"), medicina: t("hardboiled.UI.CuracionMedicina"), hipnosis: t("hardboiled.UI.Hipnosis"), idiomas: t("hardboiled.UI.Idiomas") }
      }),
      idiomas: texto()
    };
  }
}

/* -------------------------------------------- */

export class ArmaData extends HBItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      tipo: new fields.StringField({ required: true, initial: "pistola", choices: HB.tiposArma }),
      danio: texto("2d10"),
      bocajarro: entero(0, { min: 0 }),
      alcance: entero(0, { min: 0 }),
      alcanceCuerpo: entero(1, { min: 1 }),
      municion: new fields.SchemaField({
        value: entero(0, { min: 0 }),
        max: entero(0, { min: 0 }),
        texto: texto()
      }),
      cdf: new fields.SchemaField({
        corta: entero(0, { min: 0 }),
        media: entero(0, { min: 0 }),
        vaciar: entero(0, { min: 0 })
      }),
      encasquilla: entero(99, { min: 1, max: 101 }),
      encasquillada: booleano(),
      reduccion: entero(0, { min: 0 }),
      dobleCanon: booleano(),
      parada: entero(0),
      ocultar: entero(0),
      penalizador: entero(0),
      dosManos: booleano(),
      equipada: booleano(true),
      coste: texto(),
      peso: numero(0, { min: 0 }),
      anio: texto(),
      notas: texto()
    };
  }

  get esFuego() {
    return HB.armasDeFuego.includes(this.tipo);
  }

  get esCuerpo() {
    return ["cuerpo", "cuerpoDos"].includes(this.tipo);
  }

  get esArrojadiza() {
    return this.tipo === "arrojadiza";
  }

  get esAutomatica() {
    return this.cdf.media > 0 || this.cdf.vaciar > 0;
  }

  get habilidad() {
    if (this.esFuego) return "disparar";
    if (this.esArrojadiza) return null;
    return "pelear";
  }

  get danioAnalizado() {
    return analizarDanio(this.danio);
  }
}

/* -------------------------------------------- */

export class EquipoData extends HBItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      categoria: new fields.StringField({ required: true, initial: "general", choices: HB.categoriasEquipo }),
      cantidad: entero(1, { min: 0 }),
      peso: numero(0, { min: 0 }),
      coste: texto(),
      notas: texto()
    };
  }
}

export class ExplosivoData extends HBItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      radioPrincipal: entero(1, { min: 0 }),
      suerteMod: entero(0),
      danioPrincipal: texto("3d10"),
      radioSecundario: entero(0, { min: 0 }),
      danioSecundario: texto(),
      suerteSecundario: booleano(false),
      arrojadizo: booleano(true),
      cantidad: entero(1, { min: 0 }),
      coste: texto(),
      peso: numero(0, { min: 0 }),
      notas: texto()
    };
  }
}

export class VenenoData extends HBItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      modVigor: entero(0),
      efectoSupera: texto(),
      efectoFalla: texto(),
      danioSupera: texto(),
      danioFalla: texto(),
      cantidad: entero(1, { min: 0 }),
      coste: texto(),
      peso: numero(0, { min: 0 })
    };
  }
}

export class ArmaduraData extends HBItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      rd: entero(1, { min: 0, max: 10 }),
      equipada: booleano(false),
      coste: texto(),
      peso: numero(0, { min: 0 })
    };
  }
}

export class VehiculoData extends HBItemData {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      habilidad: new fields.StringField({ required: true, initial: "conducir", choices: HB.habilidadesVehiculo }),
      maniobra: entero(0),
      velocidad: entero(0),
      coste: texto(),
      anio: texto(),
      notas: texto()
    };
  }
}
