// Qué capturas hace tools/capturas/capturar.mjs para el README.
export default {
  carpeta: "docs/capturas",
  formato: "jpg",
  async capturas({ crear, pintar, leerCarpeta }) {
    const buscar = (carpeta, nombre) => leerCarpeta(`packs-src/${carpeta}`).find(d => d.name === nombre);
    const sam = await crear("Actor", buscar("iconicos", "Sam Shovel"));
    const hoja = async pestana => ({ nombre: `hoja-${pestana === "equipo" ? "pertenencias" : pestana === "historia" ? "historial" : pestana}`, html: await pintar(sam, { pestana }) });
    const pnj = await crear("Actor", leerCarpeta("packs-src/pnj")[0]);
    return [
      await hoja("ficha"), await hoja("dotes"), await hoja("arsenal"), await hoja("equipo"), await hoja("historia"),
      { nombre: "hoja-pnj", html: await pintar(pnj) },
      { nombre: "objetos", html: (await pintar(await crear("Item", buscar("armeria", "Thompson M1-A1")), { ancho: 560 })) + (await pintar(await crear("Item", buscar("dotes", "Lengua de Plata")), { ancho: 560 })), css: "body > .application { height: 640px; }" }
    ];
  }
};
