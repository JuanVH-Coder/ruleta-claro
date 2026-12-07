# Ruleta de Sorteo — Claro (APX TECH)

Ruleta web para sorteos en eventos: carga un Excel con cientos o miles de participantes, muestra nombres y apellidos, y se puede brandear (logo, colores, fondo, textos).

**Sin instalación ni dependencias.** Es HTML + CSS + JavaScript puro: funciona sin internet, ideal para eventos.

## Cómo usarla

1. Abre `index.html` con doble clic (Chrome o Edge recomendados).
   - En VS Code también puedes usar la extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*.
2. Pestaña **Participantes** → arrastra tu Excel (`.xlsx` o `.csv`).
3. Elige qué columnas son **Nombre**, **Segundo nombre**, **Apellido** y **Segundo apellido** (se detectan solas si se llaman parecido) y, opcionalmente, un **Dato extra** (ciudad, tienda, etc.).
4. Clic en **Cargar participantes**.
5. **GIRAR** (o barra espaciadora). Tecla **P** (o **▶ Comenzar**) = modo presentación a pantalla completa. Tecla **G** = pantalla de ganadores.

Prueba con `ejemplo_participantes.xlsx` (620 registros ficticios).

## Funciones

| Función | Detalle |
|---|---|
| Excel / CSV | `.xlsx` y `.csv` (detecta `;` `,` o tabulador y tildes en ANSI/UTF-8). `.xls` antiguo: guardarlo como `.xlsx`. |
| Mapeo de columnas | Cualquier estructura de columnas; vista previa antes de cargar; varias hojas. |
| Formato de nombres | `MARÍA DE LA HOZ` → `María de la Hoz` (opcional). Quitar duplicados (opcional). |
| 500+ participantes | La rueda se pinta en bloques de color con una marca por participante en el borde; el nombre que pasa por el puntero se ve en grande arriba. Con pocos participantes los nombres van dentro de la rueda. |
| Ganador | Se elige con `crypto.getRandomValues` (aleatorio criptográfico, uniforme) **antes** de girar; la animación aterriza exactamente en él. |
| Anuncio | Ventana con nombre, premio, confeti y sonido, y un botón **Finalizar** (o Enter/Espacio/Esc). Atajos ocultos para el operador (lista en Opciones → Atajos de teclado): **C** más confeti, **M** música, **A** aplausos. Si el ganador sale de la rueda lo decide la opción "Remover ganadores automáticamente". |
| Historial | Pestaña Ganadores + exportar a CSV (abre en Excel, incluye todas las columnas originales del ganador). |
| Branding | Diseño organizado en 3 pasos: **Marca** (logo en esquina, centro o ambos; tamaño; fondo blanco opcional; logo en el centro de la rueda; **banner superior** a todo el ancho), **Textos del evento** (título centrado, descripción, texto del botón) y **Colores y fondo** (12 temas, imagen de fondo, colores avanzados). La rueda se ajusta sola al espacio libre para que la flecha nunca tape los textos. |
| Premios | Lista en **Premios** (uno por línea). Cada giro sortea el siguiente; se ve sobre la rueda, en el anuncio, en el historial y en el CSV. "Borrar historial" reinicia la secuencia. |
| Pantalla de ganadores | Botón 🏆 o tecla **G**: lista a pantalla completa de premio + ganador con el branding. |
| Multiplicar entradas | Opción + columna "Boletas" del Excel: cada persona entra N veces (máx. 100). |
| Rueda | Puntero arriba o a la derecha, luces LED en el borde, 12 temas con paletas, barra rápida de temas. |
| Respaldo | Todo se guarda en el navegador (localStorage). Exportar/importar configuración en JSON. |

## Estructura

```
index.html            Interfaz
css/styles.css        Estilos (variables CSS para el branding)
js/xlsx-reader.js     Lector de .xlsx/.csv sin librerías
js/wheel.js           Rueda en canvas (optimizada para miles de porciones)
js/app.js             Lógica: importación, sorteo, ganadores, diseño, persistencia
CLAUDE.md             Contexto del proyecto para Claude Code
PROMPT_CLAUDE_CODE.md Prompt para seguir desarrollando en VS Code
```

## Notas

- Los colores de Claro incluidos (`#DA291C`) son de referencia: confirmar con el manual de marca del cliente.
- El logo de Claro no viene incluido: súbelo en **Diseño → Logo** (PNG con fondo transparente o SVG).
- Privacidad: por defecto no se muestra ningún dato extra. Evita mostrar cédula, correo o celular en pantalla.
