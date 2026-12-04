// Genera los iconos del sistema a partir de game-icons.net (CC BY 3.0).
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const set = require("@iconify-json/game-icons/icons.json");
const OUT = process.argv[2] ?? new URL("../icons", import.meta.url).pathname;
fs.mkdirSync(path.join(OUT, "cartas"), { recursive: true });

const PAPEL = "#e6dbc1";
const TINTA = "#1d1b18";
const ROJO = "#9d1f1a";

function cuerpo(nombre) {
  const ic = set.icons[nombre];
  if (!ic) throw new Error(`Icono inexistente: ${nombre}`);
  return ic.body;
}

/** Icono de objeto: glifo en tinta sobre una ficha de papel con doble filete. */
export function ficha(nombre, { color = TINTA, fondo = PAPEL } = {}) {
  const b = cuerpo(nombre).replaceAll("currentColor", color).replace(/fill="#[0-9a-f]{3,6}"/gi, `fill="${color}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="${fondo}"/>
<rect x="16" y="16" width="480" height="480" fill="none" stroke="${TINTA}" stroke-width="7"/>
<rect x="30" y="30" width="452" height="452" fill="none" stroke="${TINTA}" stroke-width="1.6"/>
<g transform="translate(84 84) scale(0.672)">${b}</g>
</svg>`;
}

/** Icono plano para estados y naipes. */
function plano(nombre, color) {
  const b = cuerpo(nombre).replaceAll("currentColor", color).replace(/fill="#[0-9a-f]{3,6}"/gi, `fill="${color}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${b}</svg>`;
}

/** Mapa nombre de archivo -> glifo de game-icons. */
export const ICONOS = {
  // Actores y tipos genéricos
  "actor-investigador": "fedora",
  "actor-pnj": "spy",
  "item-profesion": "id-card",
  "item-dote": "magnifying-glass",
  "item-equipo": "knapsack",
  "item-armadura": "chest-armor",
  "item-vehiculo": "steering-wheel",
  "arma-punos": "fist",

  // Armas de fuego
  "arma-revolver": "revolver",
  "arma-pistola": "pistol-gun",
  "arma-pistola-moderna": "glock",
  "arma-rifle": "rifle",
  "arma-winchester": "winchester-rifle",
  "arma-subfusil": "thompson-m1",
  "arma-thompson": "thompson-m1928",
  "arma-grease": "m3-grease-gun",
  "arma-uzi": "uzi",
  "arma-ametralladora": "machine-gun",
  "arma-escopeta": "shotgun",
  "arma-recortada": "sawed-off-shotgun",
  "arma-asalto": "ak47",
  "arma-laser": "laser-gun",
  "arma-rayos": "ray-gun",

  // Armas blancas
  "arma-improvisada": "broken-bottle",
  "arma-tuberia": "lead-pipe",
  "arma-garrote": "wood-club",
  "arma-baston": "baton",
  "arma-bate": "baseball-bat",
  "arma-cuchillo": "plain-dagger",
  "arma-bowie": "bowie-knife",
  "arma-serrado": "trench-knife",
  "arma-escudo": "checked-shield",
  "arma-estilete": "stiletto",
  "arma-navaja": "switchblade",
  "arma-hacha": "wood-axe",
  "arma-hoz": "sickle",
  "arma-katana": "katana",
  "arma-lanza": "barbed-spear",
  "arma-latigo": "whip",
  "arma-machete": "machete",
  "arma-puno-americano": "brass-knuckles",
  "arma-sable": "crossed-sabres",
  "arma-sai": "sai",
  "arma-bayoneta": "bayonet",
  "arma-horca": "pitchfork",
  "arma-cuchillo-lanzar": "thrown-knife",

  // Explosivos y venenos
  "explosivo-molotov": "molotov",
  "explosivo-dinamita": "dynamite",
  "explosivo-plastico": "time-bomb",
  "explosivo-granada": "grenade",
  "explosivo-mina": "land-mine",
  "explosivo-tnt": "time-dynamite",
  "veneno-frasco": "poison-bottle",
  "veneno-seta": "mushrooms",
  "veneno-polvo": "powder-bag",
  "veneno-pastillas": "medicine-pills",
  "veneno-belladona": "berry-bush",
  "veneno-cianuro": "chemical-drop",
  "veneno-cloroformo": "bottle-vapors",
  "veneno-dardo": "dart",
  "veneno-vial": "vial",
  "veneno-semillas": "coffee-beans",
  "veneno-lata": "opened-food-can",
  "veneno-cobra": "snake",
  "veneno-vibora": "snake-bite",
  "veneno-arana": "hanging-spider",

  // Equipo
  "eq-antorcha": "torch",
  "eq-baul": "locked-chest",
  "eq-bengala": "candle-light",
  "eq-binoculares": "binoculars",
  "eq-oxigeno": "gas-mask",
  "eq-botas": "boots",
  "eq-botiquin": "first-aid-kit",
  "eq-brujula": "compass",
  "eq-caja-fuerte": "combination-lock",
  "eq-camisa-fuerza": "imprisoned",
  "eq-cantimplora": "water-flask",
  "eq-cerillas": "matchbox",
  "eq-cerradura": "padlock",
  "eq-salvavidas": "life-jacket",
  "eq-geiger": "radioactive",
  "eq-cuerda": "rope-coil",
  "eq-video": "video-camera",
  "eq-camara": "photo-camera",
  "eq-detector": "metal-detector",
  "eq-escucha": "microphone",
  "eq-disfraz": "domino-mask",
  "eq-escalada": "mountain-climbing",
  "eq-falsificacion": "stamper",
  "eq-esposas": "handcuffs",
  "eq-esquis": "ski-boot",
  "eq-flotador": "life-buoy",
  "eq-ganzuas": "lockpicks",
  "eq-grilletes": "manacles",
  "eq-pruebas": "test-tubes",
  "eq-linterna": "flashlight",
  "eq-lona": "folded-paper",
  "eq-lampara": "lantern",
  "eq-cocina": "cooking-pot",
  "eq-pesca": "fishing-pole",
  "eq-mechero": "lighter",
  "eq-parabolico": "radar-dish",
  "eq-mochila": "knapsack",
  "eq-navaja-afeitar": "razor",
  "eq-multiusos": "swiss-army-knife",
  "eq-palanca": "crowbar",
  "eq-paracaidas": "parachute",
  "eq-pico": "trench-spade",
  "eq-radio": "walkie-talkie",
  "eq-radio-militar": "radio-tower",
  "eq-red": "fishing-net",
  "eq-reloj": "pocket-watch",
  "eq-saco": "sleeping-bag",
  "eq-soplete": "fire-bottle",
  "eq-tabletas": "pill-drop",
  "eq-tienda": "camping-tent",
  "eq-tinta": "quill-ink",
  "eq-velas": "candles",
  "eq-yesca": "flint-spark",
  "ropa-traje": "suits",
  "ropa-vestido": "dress",
  "ropa-abrigo": "fur-shirt",
  "ropa-zapatos": "high-heel",
  "ropa-zapatos-hombre": "leather-boot",
  "ropa-camisa": "shirt",
  "ropa-sombrero": "fedora",
  "ropa-sombrero-mujer": "top-hat",
  "ropa-corbata": "tie",
  "ropa-pajarita": "bow-tie",
  "ropa-tirantes": "shirt-button",
  "ropa-calcetines": "socks",
  "ropa-corse": "corset",
  "ropa-bolso": "hand-bag",
  "com-telegrama": "envelope",
  "com-correo": "post-stamp",
  "vida-hotel": "bed",
  "vida-comida": "meal",
  "vida-bebida": "beer-stein",
  "vida-copa": "wine-glass",
  "trans-autobus": "bus",
  "trans-tren": "steam-locomotive",
  "trans-avion": "biplane",
  "trans-barco": "cargo-ship",
  "casa": "family-house",
  "casa-campo": "house",
  "alquiler": "house-keys",

  // Profesiones
  "prof-agente": "police-badge",
  "prof-abogado": "scales",
  "prof-alienista": "brain",
  "prof-arqueologo": "trowel",
  "prof-artista": "palette",
  "prof-atleta": "running-shoe",
  "prof-aviador": "biplane",
  "prof-cientifico": "microscope",
  "prof-criminal": "robber-mask",
  "prof-detective": "fedora",
  "prof-diletante": "top-hat",
  "prof-diplomatico": "tied-scroll",
  "prof-escritor": "quill-ink",
  "prof-espia": "spy",
  "prof-explorador": "compass",
  "prof-cazador": "elephant-head",
  "prof-marino": "anchor",
  "prof-medico": "stethoscope",
  "prof-clero": "church",
  "prof-policia": "police-officer-head",
  "prof-politico": "podium",
  "prof-profesor": "graduate-cap",
  "prof-reportero": "newspaper",
  "prof-sheriff": "law-star",
  "prof-soldado": "brodie-helmet",
  "prof-nino": "spinning-top",
  "prof-joven": "school-bag",

  // Dotes
  "dote-adulacion": "lips",
  "dote-alta-sociedad": "wine-glass",
  "dote-datos": "abacus",
  "dote-documentos": "papers",
  "dote-textos": "open-book",
  "dote-antropologia": "tribal-mask",
  "dote-forense": "bone-knife",
  "dote-arqueologia": "ancient-ruins",
  "dote-arquitectura": "pencil-ruler",
  "dote-astronomia": "telescope",
  "dote-balistica": "bullet-impacts",
  "dote-biologia": "dna1",
  "dote-botanica": "curled-leaf",
  "dote-burocracia": "stamper",
  "dote-callejeo": "cigarette",
  "dote-cerrajeria": "lock-picking",
  "dote-consuelo": "hand-bandage",
  "dote-contabilidad": "money-stack",
  "dote-criptografia": "rune-stone",
  "dote-demoliciones": "dynamite",
  "dote-derecho": "gavel",
  "dote-mentiras": "eye-target",
  "dote-entomologia": "flying-beetle",
  "dote-espionaje": "cloak-dagger",
  "dote-fabricar": "hammer-nails",
  "dote-flirtear": "lipstick",
  "dote-fotografia": "photo-camera",
  "dote-geologia": "stone-pile",
  "dote-hipnosis": "pocket-watch",
  "dote-historia": "scroll-unfurled",
  "dote-arte": "paint-brush",
  "dote-oral": "old-microphone",
  "dote-huellas": "finger-print",
  "dote-idiomas": "talk",
  "dote-imitar": "drama-masks",
  "dote-interrogatorio": "desk-lamp",
  "dote-intimidacion": "fist",
  "dote-investigar": "archive-research",
  "dote-militar": "brodie-helmet",
  "dote-policial": "police-badge",
  "dote-jugador": "poker-hand",
  "dote-lengua-plata": "tongue",
  "dote-lider": "crown",
  "dote-linguistica": "stone-tablet",
  "dote-mecanica": "car-wheel",
  "dote-medicina": "stethoscope",
  "dote-negociacion": "two-coins",
  "dote-negociador": "receive-money",
  "dote-ocultismo": "pentacle",
  "dote-psicologia": "brain",
  "dote-quimica": "round-bottom-flask",
  "dote-pruebas": "magnifying-glass",
  "dote-religion": "church",
  "dote-robar-coches": "car-key",
  "dote-tozudo": "bull-horns",
  "dote-trivialidades": "newspaper",
  "dote-vigilancia-e": "cctv-camera"
};

/** Iconos de estado (glifo claro sobre transparente). */
const ESTADOS = {
  "estado-herido": "bleeding-wound",
  "estado-moribundo": "dead-head",
  "estado-inconsciente": "knocked-out-stars",
  "estado-muerto": "tombstone",
  "estado-sorprendido": "surprised",
  "estado-apresado": "grab",
  "estado-fatigado": "despair",
  "estado-tierra": "falling",
  "estado-cubierto": "brick-wall",
  "estado-esposado": "handcuffed",
  "estado-envenenado": "poison-bottle"
};

let errores = [];
for (const [archivo, glifo] of Object.entries(ICONOS)) {
  try { fs.writeFileSync(path.join(OUT, `${archivo}.svg`), ficha(glifo)); }
  catch (e) { errores.push(`${archivo}: ${glifo}`); }
}
for (const [archivo, glifo] of Object.entries(ESTADOS)) {
  try { fs.writeFileSync(path.join(OUT, `${archivo}.svg`), plano(glifo, "#f1e8d4")); }
  catch (e) { errores.push(`${archivo}: ${glifo}`); }
}
// Naipes para la iniciativa
const rangos = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "jack", "queen", "king", "ace"];
for (const p of ["spades", "hearts", "diamonds", "clubs"]) {
  for (const r of rangos) {
    const color = ["hearts", "diamonds"].includes(p) ? ROJO : TINTA;
    try { fs.writeFileSync(path.join(OUT, "cartas", `card-${r}-${p}.svg`), plano(`card-${r}-${p}`, color)); }
    catch (e) { errores.push(`card-${r}-${p}`); }
  }
}
fs.writeFileSync(path.join(OUT, "cartas", "card-joker.svg"), plano("card-joker", ROJO));
console.log(errores.length ? "FALTAN:\n" + errores.join("\n") : `OK: ${Object.keys(ICONOS).length + Object.keys(ESTADOS).length} iconos + 53 naipes`);
