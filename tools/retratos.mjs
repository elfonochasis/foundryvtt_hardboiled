// Retratos por defecto de los actores: composición con iconos de game-icons.net (CC BY 3.0).
// Figura principal en color papel sobre una pared nocturna con luz de persiana,
// y un emblema de latón en la esquina.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { icons } = require("@iconify-json/game-icons/icons.json");
const OUT = process.argv[2] ?? new URL("../icons", import.meta.url).pathname;

const glifo = (nombre, color) => {
  if (!icons[nombre]) throw new Error(`Icono inexistente: ${nombre}`);
  return icons[nombre].body.replaceAll("currentColor", color).replace(/fill="#[0-9a-f]{3,6}"/gi, `fill="${color}"`);
};

function retrato({ figura, emblema, pared, luz }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="pared" cx="0.62" cy="0.28" r="0.9">
      <stop offset="0" stop-color="${pared[0]}"/><stop offset="0.6" stop-color="${pared[1]}"/><stop offset="1" stop-color="#0a0b0b"/>
    </radialGradient>
    <pattern id="persiana" width="512" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
      <rect width="512" height="17" fill="${luz}" fill-opacity="0.13"/>
    </pattern>
    <pattern id="sombra" width="512" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
      <rect y="17" width="512" height="21" fill="#000" fill-opacity="0.34"/>
    </pattern>
    <mask id="mascara"><g transform="translate(66 58) scale(0.742)">${glifo(figura, "#fff")}</g></mask>
    <radialGradient id="vineta" cx="0.5" cy="0.45" r="0.75">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.7"/>
    </radialGradient>
    <filter id="sombraFigura" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="10" dy="12" stdDeviation="6" flood-color="#000" flood-opacity="0.65"/>
    </filter>
  </defs>
  <rect width="512" height="512" fill="url(#pared)"/>
  <rect width="512" height="512" fill="url(#persiana)"/>
  <!-- figura en color papel, cruzada por las sombras de la persiana -->
  <g filter="url(#sombraFigura)">
    <g transform="translate(66 58) scale(0.742)">${glifo(figura, "#e6dbc1")}</g>
  </g>
  <rect width="512" height="512" fill="url(#sombra)" mask="url(#mascara)"/>
  <rect width="512" height="512" fill="url(#vineta)"/>
  <!-- emblema -->
  <g transform="translate(386 386)">
    <circle cx="52" cy="52" r="52" fill="#141516" stroke="#b8964a" stroke-width="5"/>
    <circle cx="52" cy="52" r="44" fill="none" stroke="#b8964a" stroke-width="1.5" stroke-opacity="0.6"/>
    <g transform="translate(22 22) scale(0.117)">${glifo(emblema, "#c9a24a")}</g>
  </g>
</svg>`;
}

const RETRATOS = {
  "actor-detective": { figura: "spy", emblema: "magnifying-glass", pared: ["#4b4f49", "#232624"], luz: "#e8d7a2" },
  "actor-sospechoso": { figura: "mustache", emblema: "revolver", pared: ["#4a4237", "#221f1b"], luz: "#e3c983" }
};

for (const [nombre, datos] of Object.entries(RETRATOS)) {
  fs.writeFileSync(path.join(OUT, `${nombre}.svg`), retrato(datos));
  console.log(`✔ ${nombre}.svg`);
}
