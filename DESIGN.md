# Diseño de Hardboiled

- **Objeto y frase guía:** cada ventana es un cartel de estreno de cine negro de los años 30: una calle de noche a una tinta arriba, el nombre en grande y el papel tranquilo debajo, donde se juega.
- **Receta principal:** cabecera ilustrada. **Recurso prestado:** del manual, las bandas de título en negativo (pestaña activa, membretes) y la luz de persiana de la portada.
- **Inspiración (estructura, no arte):** carteles y rótulos de *El halcón maltés* y *Perdición*; el blanco y negro con un solo acento de *Sin City*; el cuaderno de *L.A. Noire*; las viñetas de *Max Payne*.

## Paleta

| Hex | Función |
| --- | --- |
| `#111315` (`--hb-noche`) | Banda nocturna de cabeceras y tarjetas |
| `#ebe1c8` (`--hb-papel`) / `#f4eddc` (`--hb-papel-claro`) | Cuerpo y celdas |
| `#1d1b18` (`--hb-tinta`) | Texto, filetes, celdas pegadas, pestaña activa |
| `#776d5f` (`--hb-grafito`) | Texto tenue, pies |
| `#e0b04a` (oro) | Antetítulos sobre la noche, valor de la tirada; nunca sobre papel |
| `#9d1f1a` (`--hb-rojo`) | Sangre y peligro: heridas, sombra del retrato, sellos |

## Tipografía

- **Rótulos y cifras:** Oswald 600, en mayúsculas. El nombre del personaje se encoge con su longitud (`--largo`) para caber en una línea.
- **Datos y texto:** Courier Prime. **Sellos y notas a máquina:** Special Elite.
- Antetítulos: Oswald 0,7–0,8 rem, espaciado 0,22–0,28 em.

## Bordes y luz

- Filete de 1 px bajo cada título de recurso; 3 px bajo las pestañas. Sin esquinas redondeadas.
- Luz desde arriba a la izquierda; las sombras duras caen abajo a la derecha (retrato: 7 px 8 px en rojo).
- Lo que rompe la rejilla: el retrato ladeado que se sale de la banda y los sellos girados. Nada más.

## Forma de cada tipo de dato

| Dato | Forma |
| --- | --- |
| Atributos | Cinco celdas pegadas sobre tinta, a caballo entre noche y papel |
| Recursos (PV, pegada, movimiento, concentración, moralidad) | Columna izquierda fija: título con filete, cifra grande, pie con acciones |
| Habilidades | Lista con puntos guía y marca P/S |
| Pestañas | Rótulos sobre filete; la activa, en negativo |
| Tarjeta de chat | Cartel en miniatura: banda nocturna, antetítulo en oro, título en rótulo y retrato que pisa el papel |

## Piezas de arte

| Archivo | Uso |
| --- | --- |
| `assets/fotos/calle-butte-1939.jpg` | Cabecera del investigador y del PNJ, pista de persecución |
| `assets/fotos/comisaria-1938.jpg` | Copia fotográfica de la atención policial |
| `assets/ornamentos/filete-deco.svg`, `remate-deco.svg` | Filete bajo membretes, remate de tarjeta de chat |

Fuentes y licencias en `assets/CREDITOS.md`. No hay arte generado por IA.

## Prohibido

- Arte generado por IA. Texturas en mosaico con costura. Más de un acento cálido por zona.
- Oro sobre papel; rojo para algo que no sea daño o peligro.
- Tarjetas redondeadas repetidas; resplandores.

## Descartado

- **Ficha de identificación policial** (huellas como atributos): muy diegética pero recargada, y repetía la estética anterior de expediente.
- **Rótulo de cine en negativo** (plata sobre negro, una fuente): elegante, pero cansa en sesiones largas y deja el papel, que es el material del género.
- **Foto de escaparates tras las pestañas:** compite con la cabecera; las pestañas pasan a papel.
