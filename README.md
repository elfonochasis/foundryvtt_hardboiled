[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B83H7BQ)

# Hardboiled · Foundry VTT

> **Sistema oficial**, publicado con la autorización expresa de la editorial. *Hardboiled* y sus textos pertenecen a sus autores y editoriales; para jugar necesitas los manuales originales. El sistema lo recuerda al iniciar un mundo.

[![Última versión](https://img.shields.io/github/v/release/elfonochasis/foundryvtt_hardboiled?label=versi%C3%B3n)](https://github.com/elfonochasis/foundryvtt_hardboiled/releases/latest)
![Foundry v13–v14](https://img.shields.io/badge/Foundry-v13%20%E2%80%93%20v14-orange)
[![Descargas](https://img.shields.io/github/downloads/elfonochasis/foundryvtt_hardboiled/total?label=descargas)](https://github.com/elfonochasis/foundryvtt_hardboiled/releases)

Sistema para **Foundry VTT v14** (también funciona en v13) de *Hardboiled*, el juego de rol de investigación noir de Mysterious Milk Productions (The Maltese Falcon System). Interfaz en español.

![Hoja del investigador y tarjetas de chat](docs/capturas/portada.jpg)

## Instalación

En Foundry VTT: **Configuración → Sistemas de juego → Instalar sistema** y pega la URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_hardboiled/releases/latest/download/system.json
```

Cada commit en `main` publica una release nueva, y Foundry avisa de la actualización.

---

La [wiki](https://github.com/elfonochasis/foundryvtt_hardboiled/wiki) explica cómo se usa el sistema en Foundry: la hoja, las tiradas, las herramientas del director y los ajustes.

## La hoja del investigador

La hoja es un cartel de estreno de cine negro: una calle de 1939 a una tinta tras el nombre, el retrato ladeado saliéndose del marco y los cinco atributos a caballo entre la noche y el papel. Las decisiones de diseño están en [`DESIGN.md`](DESIGN.md).

![Pestaña Ficha](docs/capturas/hoja-ficha.jpg)

- **Siempre a la vista**: los Atributos van en el cartel, y Puntos de Vida, Pegada, Movimiento, Concentración y Moralidad en la columna izquierda, desde cualquier pestaña.
- **Clic en un Atributo o Habilidad** para tirar; **Mayús+clic** tira sin diálogo.
- **P / S**: clic en la marca para alternar Habilidad principal, secundaria o ninguna. El número rojo indica cuántas de tus Dotes usan esa Habilidad (el tooltip dice cuáles).
- **Daño o curación rápida**: escribe `7` (resta 7 PV y genera el parte médico) o `+7` (cura) en la casilla de PV y pulsa Intro.
- **Un día de reposo** aplica la curación natural (+1 PV; Mayús: +2 bajo cuidados). **Esprintar** marca la fatiga (−20%).
- Las penalizaciones por estar gravemente herido se aplican solas en Vigor, Destreza y Habilidades físicas.

### Creación de personajes

Arrastra una profesión desde el compendio: marca sus Habilidades principales y secundarias, lista sus Dotes disponibles y avisa si no cumples el requisito. Después:

- **Atributos**: tira Vigor, Destreza, Perspicacia, Carisma y Suerte con las tablas del manual (adulto, juvenil o infantil) y los Puntos de Vida.
- **Habilidades**: tira principales y secundarias y abre la mesa de reparto de las bonificaciones de Perspicacia y Carisma.
- **Por puntos** (regla opcional): pone las bases y lleva la cuenta de las tres bolsas, con avisos si te pasas.

![Mesa de creación por puntos](docs/capturas/creacion-puntos.jpg)

### Dotes Investigativas

![Pestaña Dotes](docs/capturas/hoja-dotes.jpg)

Las Dotes de la profesión aparecen como etiquetas: clic para añadirlas. **Pista** obtiene la pista automáticamente, como dicta el manual, y gasta Concentración si esa regla opcional está activa. Medicina, Hipnosis e Idiomas tienen acciones propias.

### Arsenal

![Pestaña Arsenal](docs/capturas/hoja-arsenal.jpg)

Munición dibujada bala a bala, cadencia de fuego, armas encasquilladas, culatazos con armas de mano, explosivos que se lanzan y detonan, venenos que se resisten con Vigor y armaduras (regla opcional).

### Pertenencias e historial

| Pertenencias | Historial |
|---|---|
| ![Pestaña Pertenencias](docs/capturas/hoja-pertenencias.jpg) | ![Pestaña Historial](docs/capturas/hoja-historial.jpg) |

Dinero con ahorros y posesiones tirados según la profesión, carga con aviso de carga pesada, vehículos para las persecuciones, señas particulares, antecedentes, libreta de notas y Virtudes y Vicios.

---

## Personajes no jugadores y objetos

| Ficha de antecedentes (PNJ) | Fichas de prueba (objetos) |
|---|---|
| ![Hoja de PNJ](docs/capturas/hoja-pnj.jpg) | ![Hojas de objeto](docs/capturas/objetos.jpg) |

La ficha de PNJ es compacta: muestra solo las Habilidades que tiene (el lápiz muestra todas) y genera Atributos y Habilidades con la tabla de personajes secundarios. Los antagonistas llevan el sello de «Peligroso».

Retratos por defecto para investigadores y PNJ, compuestos con iconos de game-icons.net (`spy` con lupa y `mustache` con revólver):

![Retratos por defecto](docs/capturas/retratos.jpg)

---

## Tiradas, combate y heridas en el chat

| Combate | Investigación |
|---|---|
| ![Tarjetas de combate](docs/capturas/chat-combate.jpg) | ![Tarjetas de investigación](docs/capturas/chat-investigacion.jpg) |

- **Informes de tirada** con los dos dados de diez (decenas y unidades), el objetivo y un sello: Éxito, Fracaso, Crítico o Encasquillada. El desglose de modificadores se despliega.
- **Controles opuestos desde el chat**: el objetivo pulsa Esquivar, Parar, Resistir u Oponerse en la tarjeta. Si el jugador no tiene permisos, lo resuelve el DJ automáticamente.
- **Cuerpo a cuerpo** con maniobras (golpear, dejar inconsciente, desarmar, arrebatar, apresar, liberarse) y críticos que solo se evitan con otro crítico.
- **Conflictos sociales** contra Carisma, o contra la Habilidad que permitan Lengua de Plata, Líder Innato, Negociador Innato o Tozudo, con opción de invertir el conflicto.
- **Parte de lesiones** con botón para aplicar el daño a cada objetivo (o ×1, ×½ y curar a los tokens seleccionados).
- **Parte médico** automático: gravemente herido, moribundo, colapso y KO con sus tiradas de Suerte.
- **Pistas** de las Dotes, **iniciativa con cartas de póquer** y **altas en el expediente** al generar personajes.

### Diálogo de disparo

![Diálogo de disparo](docs/capturas/dialogo-disparo.jpg)

La distancia se mide en el mapa y se convierte en su banda de alcance. Incluye apuntar, mira telescópica, coberturas, disparar desde vehículos, ráfagas que gastan munición, dos armas, disparos localizados y objetivos adicionales. En todos los diálogos se puede elegir la dificultad, un modificador libre, la visibilidad de la tirada y, con la regla opcional, ±20% por Virtudes y Vicios.

---

## Herramientas del Director de Juego

Están en los controles de token (barra izquierda) y en el compendio de macros.

| Carreras y persecuciones | Atención policial |
|---|---|
| ![Persecuciones](docs/capturas/persecucion.jpg) | ![Atención policial](docs/capturas/atencion-policial.jpg) |

- **Carreras y persecuciones**: añade los tokens seleccionados, elige el lugar y el clima, la maniobrabilidad y la velocidad de cada vehículo, y tira rondas. Cada participante avanza por su carril; el tablero indica quién llega a la meta, quién escapa y quién es alcanzado, y cuántas acciones extra gana cada uno.
- **Atención policial** (regla opcional): delitos con un clic, tirada de la jefatura, paso del tiempo según la tabla de reducciones y registro de anotaciones.
- **Control de grupo**: el primer token seleccionado conduce el esfuerzo y los demás suman +10% o −10%.
- **Tirada de sorpresa** para los tokens seleccionados, con turnos sorprendido (regla opcional).

## Reglas opcionales

Se activan en **Configuración → Configurar ajustes → Hardboiled**: regla del crítico, iniciativa (Destreza, aleatoria o cartas), experiencia por niveles o sin niveles, Concentración, Moralidad, Virtudes y Vicios, inconsciencia al quedar gravemente herido, defensa con Suerte, más turnos sorprendido, armaduras, letalidad del cuerpo a cuerpo, daño reducido de las armas de fuego, armas automáticas menos letales, atención policial y ambientación noir del chat.

## Compendios

27 profesiones (incluidas Niño y Joven), 57 Dotes Investigativas, 178 armas (blancas, arrojadizas, revólveres, pistolas, rifles, subfusiles, ametralladoras, escopetas, modernas y futuristas), equipo y coste de la vida, explosivos y venenos, protecciones y vehículos, PNJ, personajes icónicos y pregenerados de *La Pantera de Jade*, la pantalla del Director con las tablas y macros para el DJ.

## Traducir

Todo el texto del sistema está en `lang/es.json`. Para traducirlo, copia ese archivo como `lang/xx.json` (con el código del idioma), traduce los textos sin tocar las claves ni lo que va entre llaves, como `{nombre}`, y añádelo a `languages` en `system.json`. Los pasos y detalles están en la [wiki](https://github.com/elfonochasis/foundryvtt_hardboiled/wiki/Traducir). Las traducciones son bienvenidas como *pull request*.

## Soporte y otros sistemas

Dentro de Foundry, en **Configurar ajustes → Hardboiled → Soporte y otros sistemas** o con los botones de la sección **Soporte y comunidad** de la pestaña de ajustes, tienes:

- **Informar de un error:** abre una [incidencia en GitHub](https://github.com/elfonochasis/foundryvtt_hardboiled/issues) o un correo a [elfonochasis@gmail.com](mailto:elfonochasis@gmail.com) con el diagnóstico ya rellenado (versiones, módulos activos y últimos errores de la consola). También puedes copiarlo para pegarlo donde quieras.
- **Más sistemas y módulos:** el catálogo del [recopilatorio](https://github.com/elfonochasis/recopilatorio_foundryvtt), con lo que ya usas marcado, aviso cuando hay una versión nueva y el manifiesto de cada uno listo para copiar.
- **Apoyar el proyecto** en [Ko-fi](https://ko-fi.com/elfonochasis): todo esto se hace en ratos libres y es gratis.

## Desarrollo

- Cada commit en `main` ejecuta el workflow **Release**: comprueba la sintaxis, compila los compendios (`packs-src/` → LevelDB), empaqueta `hardboiled.zip` y publica la release `vX.Y.N` (N es el número de ejecución; `X.Y` sale de `version` en `system.json`).
- Los compendios se editan como JSON en `packs-src/`. Para probar en local: `npm install && npm run packs` y enlaza esta carpeta como `Data/systems/hardboiled`.
- `npm run iconos` regenera los iconos y los retratos por defecto desde game-icons.net (`tools/iconos.mjs` y `tools/retratos.mjs`).
- Al cargar un mundo, el DJ migra automáticamente los retratos por defecto de versiones anteriores.

Las capturas de `docs/capturas` se generan sin Foundry, con las plantillas reales y los datos de los compendios: `npm install --no-save handlebars jsdom playwright` y `node tools/capturas/capturar.mjs` (Chrome o Chromium; ruta en `CHROME` si no se encuentra). Qué se captura está en `tools/capturas/capturas.config.mjs`.

## Licencias

Texto del juego © Pedro Gil y Jaime Conill Querol, CC BY-SA 4.0. Iconos de game-icons.net, CC BY 3.0. Tipografías bajo SIL OFL 1.1. Fotografías de 1938–1939 de la Farm Security Administration (Arthur Rothstein y John Vachon, Biblioteca del Congreso de EE. UU., dominio público) y ornamentos art déco de GDJ en Openclipart (CC0); fuentes y fechas en [`assets/CREDITOS.md`](assets/CREDITOS.md). Detalles en [`LICENSE.txt`](LICENSE.txt).
