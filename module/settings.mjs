import { SYSTEM_ID } from "./config.mjs";
import { t } from "./i18n.mjs";

function refrescarHojas() {
  for (const app of foundry.applications.instances.values()) {
    if (app.document?.documentName === "Actor") app.render();
  }
}

export function registrarAjustes() {
  const reg = (clave, datos) => game.settings.register(SYSTEM_ID, clave, { scope: "world", config: true, ...datos });

  reg("reglaCritico", {
    name: t("hardboiled.UI.ImpactoCritico"),
    hint: t("hardboiled.UI.ElCapituloDeCombateDefineEl"),
    type: String,
    choices: { margen: t("hardboiled.UI.A4PuntosOMenosDel"), bajo: t("hardboiled.UI.ResultadoDe01A05") },
    default: "margen"
  });

  reg("iniciativa", {
    name: t("hardboiled.UI.Iniciativa"),
    hint: t("hardboiled.UI.PorDefectoActuanPorOrdenDe"),
    type: String,
    choices: { fija: t("hardboiled.UI.PorDestreza"), aleatoria: t("hardboiled.UI.AleatoriaControlDeDestreza"), cartas: t("hardboiled.UI.AleatoriaCartasDePoquer") },
    default: "fija"
  });

  reg("experiencia", {
    name: t("hardboiled.UI.Experiencia"),
    hint: t("hardboiled.UI.PorNivelesTablaDeProgresionO"),
    type: String,
    choices: { niveles: t("hardboiled.UI.PorNiveles"), sinNiveles: t("hardboiled.UI.SinNivelesCostePorPunto") },
    default: "niveles",
    onChange: refrescarHojas
  });

  reg("limitarDotes", {
    name: t("hardboiled.UI.LimitarElUsoDeDotesConcentracion"),
    hint: t("hardboiled.UI.CadaUsoDeUnaDoteInvestigativa"),
    type: Boolean, default: false, onChange: refrescarHojas
  });

  reg("moralidad", {
    name: t("hardboiled.UI.MoralidadEInmoralidad"),
    hint: t("hardboiled.UI.MuestraLosValoresDeMoralidadE"),
    type: Boolean, default: false, onChange: refrescarHojas
  });

  reg("virtudesVicios", {
    name: t("hardboiled.UI.VirtudesYVicios"),
    hint: t("hardboiled.UI.UnaVirtudPorCada30De"),
    type: Boolean, default: false, onChange: refrescarHojas
  });

  reg("inconscienciaGrave", {
    name: t("hardboiled.UI.InconscienciaAlQuedarGravementeHerido"),
    hint: t("hardboiled.UI.AlRebasarLaMitadDeLos"),
    type: Boolean, default: false
  });

  reg("defensaSuerte", {
    name: t("hardboiled.UI.EsquivarYPararSorprendidoConSuerte"),
    hint: t("hardboiled.UI.AnadeLaDefensaConSuerteA"),
    type: Boolean, default: false
  });

  reg("sorpresaProlongada", {
    name: t("hardboiled.UI.MasTurnosSorprendido"),
    hint: t("hardboiled.UI.AlFallarLaTiradaDeSorpresa"),
    type: Boolean, default: false
  });

  reg("armaduras", {
    name: t("hardboiled.UI.ArmadurasRd"),
    hint: t("hardboiled.UI.CadaPuntoDeRdResta1d102"),
    type: Boolean, default: false, onChange: refrescarHojas
  });

  reg("letalidadCuerpo", {
    name: t("hardboiled.UI.LetalidadDelCuerpoACuerpo"),
    type: String,
    choices: { normal: t("hardboiled.Datos._.Normal"), ne: t("hardboiled.UI.MasLetalDecenasDelNivelDe"), ultra: t("hardboiled.UI.UltraLetalPegadaDoble") },
    default: "normal",
    onChange: refrescarHojas
  });

  reg("fuegoReducido", {
    name: t("hardboiled.UI.DanoDeArmasDeFuegoReducido"),
    type: Boolean, default: false
  });

  reg("automaticasMenosLetales", {
    name: t("hardboiled.UI.ArmasAutomaticasMenosLetales"),
    hint: t("hardboiled.UI.RafagaMedia1PorBalaEn"),
    type: Boolean, default: false
  });

  reg("atencionPolicial", {
    name: t("hardboiled.UI.AtencionPolicial"),
    hint: t("hardboiled.UI.ActivaElRegistroDeAtencionPolicial"),
    type: Boolean, default: false,
    onChange: () => ui.controls?.render({ reset: true })
  });

  reg("atencionPublica", {
    name: t("hardboiled.UI.AtencionPolicialVisibleParaLosJugadores"),
    type: Boolean, default: false
  });

  game.settings.register(SYSTEM_ID, "atencionValor", {
    scope: "world", config: false, type: Object, default: { valor: 0, registro: [] },
    onChange: () => game.hardboiled?.apps?.atencion?.render()
  });

  game.settings.register(SYSTEM_ID, "persecucion", {
    scope: "world", config: false, type: Object, default: null,
    onChange: () => game.hardboiled?.apps?.persecucion?.render()
  });

  game.settings.register(SYSTEM_ID, "versionMigrada", {
    scope: "world", config: false, type: String, default: ""
  });

  game.settings.register(SYSTEM_ID, "temaNoir", {
    name: t("hardboiled.UI.AmbientacionNoirEnElChatY"),
    hint: t("hardboiled.UI.AplicaElEstiloDePapelMecanografiado"),
    scope: "client", config: true, type: Boolean, default: true,
    onChange: v => document.body.classList.toggle("hb-noir", v)
  });
}
