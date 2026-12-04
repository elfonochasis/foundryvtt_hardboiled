// Fija la versión y las URL de descarga de system.json para una release.
// Uso: node tools/version.mjs <version> <repo owner/name> <fichero system.json>
import fs from "node:fs";

const [version, repo, fichero = "system.json"] = process.argv.slice(2);
if (!version || !repo) throw new Error("Uso: node tools/version.mjs <version> <owner/repo> [system.json]");
const manifiesto = JSON.parse(fs.readFileSync(fichero, "utf8"));
const base = `https://github.com/${repo}`;
manifiesto.version = version;
manifiesto.url = base;
manifiesto.manifest = `${base}/releases/latest/download/system.json`;
manifiesto.download = `${base}/releases/download/v${version}/hardboiled.zip`;
fs.writeFileSync(fichero, JSON.stringify(manifiesto, null, 2) + "\n");
console.log(`system.json → ${version}`);
