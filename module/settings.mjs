import { SYSTEM_ID } from "./config.mjs";

function refrescarHojas() {
  for (const app of foundry.applications.instances.values()) {
    if (app.document?.documentName === "Actor") app.render();
  }
}

export function registrarAjustes() {
  const reg = (clave, datos) => game.settings.register(SYSTEM_ID, clave, { scope: "world", config: true, ...datos });

  reg("reglaCritico", {
    name: "Impacto crítico",
    hint: "El capítulo de combate define el crítico como una tirada a 4 puntos o menos del valor (con Pelear 45: 41-45). La descripción de Pelear habla de 01-05. Elige la regla de tu mesa.",
    type: String,
    choices: { margen: "A 4 puntos o menos del valor (reglas de combate)", bajo: "Resultado de 01 a 05" },
    default: "margen"
  });

  reg("iniciativa", {
    name: "Iniciativa",
    hint: "Por defecto actúan por orden de Destreza (desempata la Perspicacia). Las dos variantes son reglas opcionales del capítulo 2.",
    type: String,
    choices: { fija: "Por Destreza", aleatoria: "Aleatoria: control de Destreza", cartas: "Aleatoria: cartas de póquer" },
    default: "fija"
  });

  reg("experiencia", {
    name: "Experiencia",
    hint: "Por niveles (tabla de progresión) o sin niveles, comprando cada punto con PX (regla opcional).",
    type: String,
    choices: { niveles: "Por niveles", sinNiveles: "Sin niveles (coste por punto)" },
    default: "niveles",
    onChange: refrescarHojas
  });

  reg("limitarDotes", {
    name: "Limitar el uso de Dotes (Concentración)",
    hint: "Cada uso de una Dote Investigativa gasta un punto de Concentración, que depende de la Perspicacia.",
    type: Boolean, default: false, onChange: refrescarHojas
  });

  reg("moralidad", {
    name: "Moralidad e Inmoralidad",
    hint: "Muestra los valores de Moralidad e Inmoralidad (suman 100) en la hoja.",
    type: Boolean, default: false, onChange: refrescarHojas
  });

  reg("virtudesVicios", {
    name: "Virtudes y Vicios",
    hint: "Una Virtud por cada 30% de Moralidad y un Vicio por cada 30% de Inmoralidad; dan ±20% cuando el DJ lo considere.",
    type: Boolean, default: false, onChange: refrescarHojas
  });

  reg("inconscienciaGrave", {
    name: "Inconsciencia al quedar gravemente herido",
    hint: "Al rebasar la mitad de los PV hay que superar Suerte +20% o caer inconsciente 1d10 turnos.",
    type: Boolean, default: false
  });

  reg("defensaSuerte", {
    name: "Esquivar y parar sorprendido con Suerte",
    hint: "Añade la defensa con Suerte a los ataques cuerpo a cuerpo.",
    type: Boolean, default: false
  });

  reg("sorpresaProlongada", {
    name: "Más turnos sorprendido",
    hint: "Al fallar la tirada de sorpresa, los turnos sorprendido dependen de la tirada menos la Perspicacia (1-20: 1 turno, 21-40: 2, 41+: 3).",
    type: Boolean, default: false
  });

  reg("armaduras", {
    name: "Armaduras (RD)",
    hint: "Cada punto de RD resta 1d10 al daño, sin anular los bonificadores numéricos ni la Pegada.",
    type: Boolean, default: false, onChange: refrescarHojas
  });

  reg("letalidadCuerpo", {
    name: "Letalidad del cuerpo a cuerpo",
    type: String,
    choices: { normal: "Normal", ne: "Más letal: + decenas del Nivel de Éxito", ultra: "Ultra-letal: Pegada doble" },
    default: "normal",
    onChange: refrescarHojas
  });

  reg("fuegoReducido", {
    name: "Daño de armas de fuego reducido (−1d10)",
    type: Boolean, default: false
  });

  reg("automaticasMenosLetales", {
    name: "Armas automáticas menos letales",
    hint: "Ráfaga media: +1 por bala en lugar de +2. Vaciar el cargador: +2 por bala en lugar de +3.",
    type: Boolean, default: false
  });

  reg("atencionPolicial", {
    name: "Atención policial",
    hint: "Activa el registro de atención policial para el DJ.",
    type: Boolean, default: false,
    onChange: () => ui.controls?.render({ reset: true })
  });

  reg("atencionPublica", {
    name: "Atención policial visible para los jugadores",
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
    name: "Ambientación noir en el chat y las ventanas",
    hint: "Aplica el estilo de papel mecanografiado a todos los mensajes del chat y a las ventanas del sistema.",
    scope: "client", config: true, type: Boolean, default: true,
    onChange: v => document.body.classList.toggle("hb-noir", v)
  });
}
