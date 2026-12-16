# CLAUDE.md — Ruleta de Sorteo (cliente: Claro)

## Qué es
Ruleta web para sorteos en eventos de marca (APX TECH para Claro). Prioridad #1: cargar un Excel de 500+ participantes y mostrar nombres y apellidos. Prioridad #2: branding completo.

## Reglas del proyecto
- **Sin build y sin dependencias obligatorias.** Debe abrir con doble clic en `index.html` (protocolo `file://`) y funcionar sin internet en el evento.
- Scripts clásicos (`<script src>`), **no** ES modules (fallan en `file://`).
- Todo el texto de la interfaz en **español (Colombia)**.
- El ganador SIEMPRE se elige con `randInt()` (crypto.getRandomValues) antes de animar. Nunca derivarlo de la física de la animación.
- `wheel.indexAt()` debe coincidir con el ganador anunciado (hay una prueba de esto en `__ruleta`).
- Rendimiento: la rueda se pre-renderiza en un canvas fuera de pantalla (`prerender`) y cada frame solo rota la imagen. No dibujar porciones en cada frame.
- localStorage siempre dentro de try/catch.
- No mostrar datos sensibles (cédula, correo, celular) por defecto.

## Archivos
- `js/xlsx-reader.js` → `SheetReader.readFile(file)` → `{ sheets: [{ name, rows: string[][] }] }`. Usa `DecompressionStream('deflate-raw')`.
- `js/wheel.js` → clase `Wheel`: `setLabels`, `setStyle`, `spinTo(index, ms, {onTick, onEnd})`, `indexAt()`, `celebrate()`. `style.pointer` = `top` | `right` (cambia `pointerAngle`; `indexAt` y `spinTo` lo usan). Las luces del borde son lo único que se dibuja por frame además de la imagen rotada (24 sprites).
- `js/app.js` → premios (`config.prizes`, uno por línea; el premio del giro = `prizes[winners.length]`), multiplicar entradas (copias con el mismo `pid`; quitar a alguien quita todas sus copias), pantalla de ganadores (`#winners-screen`, tecla G), estado (`state.config`, `state.participants`, `state.winners`), temas (`THEMES`), importación/mapeo, sonido (WebAudio), confeti, exportación CSV, modo presentación.
- Ganadores que no repiten (`config.excludeWinners`): cada participante guarda `key` = código (hash) de su cédula/correo/celular (columna "Identificar ganadores por", nunca se muestra); cada ganador guarda `key` y `nk` (código del nombre). `isPastWinner()` excluye al importar y en `spin()` (el `randInt()` se hace solo entre quienes no han ganado). "Borrar historial" reinicia esto.
- `css/styles.css` → variables CSS (`--primary`, `--bg`, `--btn-bg`, etc.) que `applyConfig()` actualiza.

## Probar
- Abrir `index.html`, cargar `ejemplo_participantes.xlsx` (620 filas), girar.
- Prueba corta: `pruebas/prueba_60_participantes.xlsx` (o `.csv`): 60 personas FICTICIAS; la rueda muestra los 60 nombres (config `visible: 60`). Trae columnas de cédula, correo y celular falsas para comprobar que nunca salen en pantalla.
- Varias bases el mismo día: `pruebas/prueba_segunda_base.xlsx` repite 30 personas de la de 60 (nombre en MAYÚSCULAS, misma cédula). Quien ganó con la primera queda excluido al cargar la segunda.
- En consola: `__ruleta.state`, `__ruleta.spin()`.
