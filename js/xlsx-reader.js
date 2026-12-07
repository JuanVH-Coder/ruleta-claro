/*
 * Lector mínimo de .xlsx y .csv SIN dependencias.
 * - .xlsx: lee el ZIP, descomprime con DecompressionStream('deflate-raw') (Chrome/Edge/Firefox/Safari modernos)
 *          y parsea sharedStrings + hojas con DOMParser.
 * - .csv:  detecta separador (; , o tabulador) y codificación (UTF-8 o Windows-1252, típico de Excel en español).
 * Devuelve: { sheets: [{ name, rows: string[][] }] }
 */
(function (global) {
  'use strict';

  const td = new TextDecoder('utf-8');

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Tu navegador no soporta descompresión nativa. Usa Chrome, Edge o Firefox actualizados, o guarda el archivo como CSV.');
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  async function unzip(buffer) {
    const view = new DataView(buffer);
    const u8 = new Uint8Array(buffer);
    // Buscar End Of Central Directory
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('El archivo no parece un .xlsx válido.');
    const count = view.getUint16(eocd + 10, true);
    let p = view.getUint32(eocd + 16, true);
    const files = {};
    for (let n = 0; n < count; n++) {
      if (view.getUint32(p, true) !== 0x02014b50) break;
      const method = view.getUint16(p + 10, true);
      const compSize = view.getUint32(p + 20, true);
      const nameLen = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const commentLen = view.getUint16(p + 32, true);
      const localOff = view.getUint32(p + 42, true);
      const name = td.decode(u8.subarray(p + 46, p + 46 + nameLen));
      const lNameLen = view.getUint16(localOff + 26, true);
      const lExtraLen = view.getUint16(localOff + 28, true);
      const start = localOff + 30 + lNameLen + lExtraLen;
      files[name] = { method, data: u8.subarray(start, start + compSize) };
      p += 46 + nameLen + extraLen + commentLen;
    }
    return {
      has: (name) => !!files[name],
      async text(name) {
        const f = files[name];
        if (!f) return null;
        if (f.method === 0) return td.decode(f.data);
        if (f.method === 8) return td.decode(await inflateRaw(f.data));
        throw new Error('Compresión no soportada en ' + name);
      },
    };
  }

  const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
  const all = (node, tag) => Array.from(node.getElementsByTagNameNS('*', tag));

  function colIndex(ref) {
    const letters = (ref.match(/^[A-Z]+/i) || ['A'])[0].toUpperCase();
    let n = 0;
    for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
  }

  async function readXlsx(buffer) {
    const zip = await unzip(buffer);
    // Strings compartidos
    let shared = [];
    const ssText = await zip.text('xl/sharedStrings.xml');
    if (ssText) {
      shared = all(xml(ssText), 'si').map((si) => all(si, 't').map((t) => t.textContent).join(''));
    }
    // Hojas y relaciones
    const wb = xml(await zip.text('xl/workbook.xml'));
    const relsText = await zip.text('xl/_rels/workbook.xml.rels');
    const rels = {};
    if (relsText) {
      all(xml(relsText), 'Relationship').forEach((r) => { rels[r.getAttribute('Id')] = r.getAttribute('Target'); });
    }
    const sheetsMeta = all(wb, 'sheet').map((s, i) => {
      const rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      let target = rels[rid] || `worksheets/sheet${i + 1}.xml`;
      target = target.replace(/^\/?xl\//, '').replace(/^\//, '');
      return { name: s.getAttribute('name'), path: 'xl/' + target };
    });

    const sheets = [];
    for (const meta of sheetsMeta) {
      const txt = await zip.text(meta.path);
      if (!txt) continue;
      const doc = xml(txt);
      const rows = [];
      all(doc, 'row').forEach((row, ri) => {
        const rIdx = row.getAttribute('r') ? parseInt(row.getAttribute('r'), 10) - 1 : ri;
        const out = [];
        let autoCol = 0;
        all(row, 'c').forEach((c) => {
          const ref = c.getAttribute('r');
          const ci = ref ? colIndex(ref) : autoCol;
          autoCol = ci + 1;
          const t = c.getAttribute('t');
          const v = all(c, 'v')[0];
          let val = '';
          if (t === 's') val = shared[parseInt(v ? v.textContent : '0', 10)] ?? '';
          else if (t === 'inlineStr') val = all(c, 't').map((x) => x.textContent).join('');
          else if (t === 'b') val = v && v.textContent === '1' ? 'VERDADERO' : 'FALSO';
          else val = v ? v.textContent : '';
          out[ci] = String(val).trim();
        });
        for (let i = 0; i < out.length; i++) if (out[i] === undefined) out[i] = '';
        rows[rIdx] = out;
      });
      sheets.push({ name: meta.name, rows: rows.filter(Boolean) });
    }
    return { sheets };
  }

  function decodeText(buffer) {
    const utf = new TextDecoder('utf-8').decode(buffer);
    if (!utf.includes('�')) return utf.replace(/^﻿/, '');
    return new TextDecoder('windows-1252').decode(buffer);
  }

  function parseCsv(text) {
    const firstLine = text.split(/\r?\n/)[0] || '';
    const counts = { ';': 0, ',': 0, '\t': 0 };
    for (const ch of firstLine) if (ch in counts) counts[ch]++;
    const sep = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
    const rows = [];
    let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === sep) { row.push(cell.trim()); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell.trim()); rows.push(row); row = []; cell = '';
      } else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell.trim()); rows.push(row); }
    return rows.filter((r) => r.some((c) => c !== ''));
  }

  async function readFile(file) {
    const buffer = await file.arrayBuffer();
    const name = file.name.toLowerCase();
    if (name.endsWith('.xls')) {
      throw new Error('El formato .xls (Excel 97-2003) no está soportado. Ábrelo en Excel y guárdalo como .xlsx o .csv.');
    }
    const u8 = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
    const isZip = u8[0] === 0x50 && u8[1] === 0x4b;
    if (isZip) return readXlsx(buffer);
    return { sheets: [{ name: 'CSV', rows: parseCsv(decodeText(buffer)) }] };
  }

  global.SheetReader = { readFile, parseCsv };
})(window);
