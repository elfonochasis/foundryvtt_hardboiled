# Hardboiled · Foundry VTT (v13)

Sistema completo para **Hardboiled**, el juego de rol de investigación noir. Interfaz en español.

## Instalación
En Foundry VTT: **Configuración → Sistemas de juego → Instalar sistema** y pega la URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_hardboiled/releases/latest/download/system.json
```

Foundry avisará de las actualizaciones cuando se publique una release nueva.

## Desarrollo y releases
- Cada commit en `main` lanza el workflow `Release`: comprueba la sintaxis, compila los compendios (`packs-src/` → LevelDB), empaqueta `hardboiled.zip` y publica la release `vX.Y.N` (N = número de ejecución). La parte `X.Y` se toma de `version` en `system.json`.
- Los compendios se editan como JSON en `packs-src/`. Para probarlos en local: `npm install && npm run packs`, y enlaza esta carpeta como `Data/systems/hardboiled`.
- `npm run iconos` regenera los iconos desde game-icons.net.

## Qué incluye
- **Expediente del investigador**: foto de reseña (en blanco y negro; color al pasar el ratón), atributos en fichas de cartulina, PV con umbral de herida grave, Pegada, Movimiento, Habilidades principales/secundarias (clic en la marca P/S), Dotes, Arsenal, Pertenencias e Historial.
- **Ficha de PNJ** compacta (secundario o antagonista) con generación por la tabla de personajes secundarios.
- **Creación**: arrastra una profesión a la hoja → marca Habilidades y lista sus Dotes; botones para generar Atributos (adulto, juvenil o infantil), PV y Habilidades, y para tirar ahorros y posesiones. Avisa si no se cumple el requisito.
- **Tiradas D100**: Nivel de Éxito, críticos, uso sin Habilidad (decenas del Atributo), penalizaciones automáticas por heridas o fatiga. Mayús+clic omite el diálogo.
- **Controles opuestos desde el chat**: el objetivo responde desde la tarjeta (sin permisos, lo resuelve el DJ vía socket). Conflictos sociales con resistencia por Carisma o por Lengua de Plata, Líder Innato, Negociador Innato o Tozudo, e inversión del conflicto.
- **Combate**: maniobras cuerpo a cuerpo (golpear, dejar inconsciente, desarmar, arrebatar, apresar…), esquivar o parar con escudos; tiroteos con bandas de distancia medidas en el mapa, apuntar, coberturas, ráfagas con gasto de munición, encasquillamientos, escopetas que pierden dados con la distancia, bala perdida, daño con críticos y aplicación con un clic.
- **Parte médico** automático: gravemente herido, moribundo, colapso, KO y las tiradas de Suerte correspondientes. Primeros Auxilios y Medicina curan desde el chat.
- **Iniciativa** por Destreza, aleatoria o con cartas de póquer (comodín incluido).
- **Herramientas del DJ** (botones en los controles de token): tablero de carreras y persecuciones y registro de atención policial.
- **Reglas opcionales** en Configuración: Concentración, Moralidad, Virtudes y Vicios, armaduras (RD), letalidad, iniciativa, experiencia sin niveles, etc.
- **Compendios**: 27 profesiones, 57 Dotes, 174 armas, equipo y coste de la vida, explosivos y venenos, PNJ, personajes icónicos y pregenerados, pantalla del Director y macros.

### Comodidades
- PV, Pegada, Movimiento, Concentración y Moralidad siempre visibles en la cabecera, desde cualquier pestaña.
- Daño o curación rápida: escribe `7` (resta 7 PV con su parte médico) o `+7` (cura) en la casilla de PV y pulsa Intro.
- «Un día de reposo» aplica la curación natural (+1 PV; Mayús: +2 bajo cuidados). «Esprintar» marca la fatiga (−20%).
- Cada Habilidad indica cuántas Dotes tuyas la usan y cuáles, en el tooltip.
- Aviso automático en el chat al subir de nivel con los puntos a repartir.
- Mesa de creación: contadores de puntos para la creación por puntos, y de las bonificaciones de Perspicacia y Carisma pendientes tras generar las Habilidades.
- Controles de grupo (+10%/−10% por ayudante), tiradas de sorpresa con turnos sorprendido, tiradas de Moralidad e Inmoralidad y ±20% por Virtudes y Vicios.
- Arrastra cualquier objeto de la hoja a la barra de macros para usarlo con un clic.
Licencias y créditos en `LICENSE.txt`.
