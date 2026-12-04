// Compila los compendios (JSON en packs-src/) al formato LevelDB de Foundry en packs/.
import { compilePack } from "@foundryvtt/foundryvtt-cli";
import fs from "node:fs";
import path from "node:path";

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const origen = path.join(raiz, "packs-src");
const destino = process.argv[2] ? path.resolve(process.argv[2]) : path.join(raiz, "packs");

fs.rmSync(destino, { recursive: true, force: true });
for (const pack of fs.readdirSync(origen).sort()) {
  await compilePack(path.join(origen, pack), path.join(destino, pack), { log: false });
  console.log(`✔ ${pack}: ${fs.readdirSync(path.join(origen, pack)).length} documentos`);
}
