# Prompt para Claude Code (VS Code)

Abre la carpeta `ruleta-claro` en VS Code, abre Claude Code y pega esto:

---

Eres mi desarrollador frontend en este proyecto. Lee primero `CLAUDE.md` y `README.md`, y revisa `index.html`, `css/styles.css`, `js/xlsx-reader.js`, `js/wheel.js` y `js/app.js` antes de cambiar nada.

**Contexto:** es una ruleta de sorteos para eventos de **Claro** (la desarrolla APX TECH). Ya funciona: carga Excel/CSV, mapea columnas, gira con 500+ participantes, anuncia ganador, exporta ganadores y se puede brandear. Debe seguir funcionando con doble clic en `index.html`, sin internet y sin dependencias (lee las reglas de `CLAUDE.md`).

**Lo que necesito ahora (hazlo por pasos y muéstrame el plan antes de editar):**

1. **Adaptar al Excel real.** Te voy a pasar el archivo real de participantes (o sus encabezados). Ajusta `guessColumns()` en `js/app.js` para que detecte automáticamente esas columnas y deja el "Dato extra" apuntando a la columna que te indique (nunca cédula, correo ni celular en pantalla).
2. **Branding Claro definitivo.** Con el manual de marca que te pase: ajusta los colores exactos del tema "Claro Rojo"/"Claro Noche", la tipografía (si hay archivo de fuente, cárgala con `@font-face` desde `assets/fonts/` para que funcione offline) y deja el logo cargado por defecto desde `assets/logo.png` si existe.
3. **Premios (nuevo).** Agrega en Config una lista de premios (ej. "1. Celular", "2. Bono"). Cada giro sortea el siguiente premio; el anuncio muestra el premio y el historial/CSV lo incluye.
4. **Pantalla de ganadores.** Un botón que muestre en pantalla completa la lista de todos los ganadores con su premio, con el branding.
5. **Pruebas.** Verifica con `ejemplo_participantes.xlsx` (620 filas) y con un archivo de 5.000 filas que generes tú: carga, giro fluido (sin bajones de FPS), que el nombre anunciado sea siempre el que queda bajo el puntero (`__ruleta.wheel.indexAt()`), y que no haya errores en consola.

**Reglas:**
- Todo el texto en español de Colombia.
- No rompas lo que ya funciona; cambios pequeños y explicados.
- El ganador se decide con `randInt()` (crypto) antes de animar. No lo cambies.
- Al terminar cada paso dime qué archivos tocaste y cómo probarlo.

---

## Ideas para después (pídelas cuando quieras)
- Probabilidad/peso por participante (columna "boletas" o "chances").
- Modo "eliminación": varios giros seguidos hasta quedar un ganador.
- Sonido y música personalizados (archivos MP3 en `assets/`).
- Control remoto desde el celular para girar en pantalla gigante.
- Empaquetarlo como app de escritorio (Electron) para el kiosko del evento.
