// Qué capturas hace tools/capturas/capturar.mjs para el README.
export default {
  carpeta: "docs/capturas",
  formato: "jpg",
  async capturas(sistema) {
    const { crear, pintar, leerCarpeta, pintarChat, capturas, limpiar, fijarDados, apuntar, responder } = sistema;
    const buscar = (carpeta, nombre) => leerCarpeta(`packs-src/${carpeta}`).find(d => d.name === nombre);
    const sam = await crear("Actor", buscar("iconicos", "Sam Shovel"));
    const hoja = async pestana => ({ nombre: `hoja-${pestana === "equipo" ? "pertenencias" : pestana === "historia" ? "historial" : pestana}`, html: await pintar(sam, { pestana }) });
    const pnj = await crear("Actor", leerCarpeta("packs-src/pnj")[0]);
    // Portada: la hoja junto a las tarjetas de un combate (cuerpo a cuerpo con crítico, disparo y parte de lesiones).
    const combate = await import(new URL("../../module/dice/combate.mjs", import.meta.url));
    const frank = await crear("Actor", buscar("iconicos", "Frank Leland"));
    const [pistola] = await sam.createEmbeddedDocuments("Item", [buscar("armeria", "Colt 1911/1911 A1")]);
    limpiar();
    apuntar(frank);
    fijarDados(66);
    await combate.ataqueCuerpo(sam);
    fijarDados(35);
    if (pistola) await combate.ataqueDistancia(sam, pistola);
    apuntar();
    const disparo = capturas.mensajes.at(-1);
    fijarDados(9, 7, 8, 6);
    if (disparo) await combate.tirarDanio(disparo);
    const portada = { nombre: "portada", html: (await pintar(sam, { pestana: "ficha", ancho: 860, alto: 860 })) + (await pintarChat(capturas.mensajes, { ancho: 340 })) };
    return [
      portada,
      await hoja("ficha"), await hoja("dotes"), await hoja("arsenal"), await hoja("equipo"), await hoja("historia"),
      { nombre: "hoja-pnj", html: await pintar(pnj) },
      { nombre: "objetos", html: (await pintar(await crear("Item", buscar("armeria", "Thompson M1-A1")), { ancho: 560 })) + (await pintar(await crear("Item", buscar("dotes", "Lengua de Plata")), { ancho: 560 })), css: "body > .application { height: 640px; }" }
    ];
  }
};
