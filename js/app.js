/* Ruleta de sorteo — lógica de la aplicación (sin dependencias). */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const STORE = 'ruleta-sorteo-v1';
  const STORE_IMG = 'ruleta-sorteo-img-v1';

  // ---------- Temas ----------
  // Colores de referencia de marca: confirmar valores exactos con el manual de marca del cliente.
  const THEMES = {
    'Claro Rojo': {
      primary: '#DA291C', secondary: '#FFFFFF', bg: '#DA291C', text: '#FFFFFF',
      border: '#FFFFFF', pointer: '#1A1A1A', slices: '#FFFFFF,#B71C1C', sliceText: '#1A1A1A',
      btnBg: '#FFFFFF', btnText: '#DA291C', light: '#FFE082',
    },
    'Claro Noche': {
      primary: '#DA291C', secondary: '#FFFFFF', bg: '#141414', text: '#FFFFFF',
      border: '#FFFFFF', pointer: '#FFFFFF', slices: '#DA291C,#FFFFFF,#8E1A10,#EDEDED', sliceText: '#1A1A1A',
      btnBg: '#DA291C', btnText: '#FFFFFF', light: '#FFD54F',
    },
    'Claro Blanco': {
      primary: '#DA291C', secondary: '#1A1A1A', bg: '#F4F4F4', text: '#1A1A1A',
      border: '#DA291C', pointer: '#1A1A1A', slices: '#DA291C,#FFFFFF,#1A1A1A,#FFFFFF', sliceText: '#1A1A1A',
      btnBg: '#DA291C', btnText: '#FFFFFF', light: '#FFFFFF',
    },
    // Referencia del cliente: amarillo #FFDB12, negro y blanco; centro amarillo con texto negro.
    'Amarillo y Negro': {
      primary: '#1A1A1A', secondary: '#FFDB12', bg: '#000000', text: '#FFFFFF',
      border: '#FFDB12', pointer: '#FFFFFF', slices: '#FFDB12,#000000,#FFFFFF', sliceText: '#000000',
      btnBg: '#FFDB12', btnText: '#000000', light: '#FFFFFF',
    },
    'Fiesta': {
      primary: '#EF476F', secondary: '#FFD166', bg: '#14112B', text: '#FFFFFF',
      border: '#FFFFFF', pointer: '#FFD166', slices: '#EF476F,#FFD166,#06D6A0,#118AB2,#8338EC,#FF7F11', sliceText: '#FFFFFF',
      btnBg: '#FFD166', btnText: '#14112B', light: '#FFF3B0',
    },
    'Océano': {
      primary: '#0EA5B7', secondary: '#E3F2F7', bg: '#012D41', text: '#FFFFFF',
      border: '#FFFFFF', pointer: '#7DD3FC', slices: '#0EA5B7,#E3F2F7,#F43F5E,#DCE0F5', sliceText: '#0B2530',
      btnBg: '#F43F5E', btnText: '#FFFFFF', light: '#A5F3FC',
    },
    'Uva': {
      primary: '#9D4EDD', secondary: '#E0AAFF', bg: '#1E0B2E', text: '#FFFFFF',
      border: '#E0AAFF', pointer: '#E0AAFF', slices: '#5B1A6E,#9D4EDD,#E0AAFF,#3C096C', sliceText: '#FFFFFF',
      btnBg: '#9D4EDD', btnText: '#FFFFFF', light: '#F3D9FF',
    },
    'Atardecer': {
      primary: '#EF233C', secondary: '#F7C59F', bg: '#2B1020', text: '#FFFFFF',
      border: '#FFE8D6', pointer: '#FFE8D6', slices: '#FF6B35,#F7C59F,#EF233C,#FFE8D6', sliceText: '#2B1020',
      btnBg: '#FF6B35', btnText: '#FFFFFF', light: '#FFD6A5',
    },
    'Bosque': {
      primary: '#40916C', secondary: '#D8F3DC', bg: '#0B2318', text: '#FFFFFF',
      border: '#D8F3DC', pointer: '#95D5B2', slices: '#2D6A4F,#95D5B2,#40916C,#D8F3DC', sliceText: '#0B2318',
      btnBg: '#95D5B2', btnText: '#0B2318', light: '#E9FFE4',
    },
    'Dorado': {
      primary: '#C9A227', secondary: '#F5E6B3', bg: '#121212', text: '#F5E6B3',
      border: '#C9A227', pointer: '#F5E6B3', slices: '#C9A227,#F5E6B3,#8C6D1F,#FFF8E1', sliceText: '#121212',
      btnBg: '#C9A227', btnText: '#121212', light: '#FFF1C1',
    },
    'Neón': {
      primary: '#FF2E88', secondary: '#00F0FF', bg: '#05010F', text: '#FFFFFF',
      border: '#00F0FF', pointer: '#FAFF00', slices: '#FF2E88,#00F0FF,#7B2FFF,#FAFF00', sliceText: '#05010F',
      btnBg: '#FF2E88', btnText: '#FFFFFF', light: '#00F0FF',
    },
    'Pastel': {
      primary: '#FF6F91', secondary: '#C6E2FF', bg: '#F6F3FF', text: '#2B2B3C',
      border: '#FFFFFF', pointer: '#FF6F91', slices: '#FFC6D9,#C6E2FF,#D7F9D0,#FFF1B8,#E5D4FF', sliceText: '#2B2B3C',
      btnBg: '#FF6F91', btnText: '#FFFFFF', light: '#FFFFFF',
    },
    'Neutro': {
      primary: '#2563EB', secondary: '#FFFFFF', bg: '#0F172A', text: '#FFFFFF',
      border: '#FFFFFF', pointer: '#FACC15', slices: '#2563EB,#F8FAFC,#0EA5E9,#E2E8F0', sliceText: '#0F172A',
      btnBg: '#FACC15', btnText: '#0F172A', light: '#FDE68A',
    },
  };
  const COLOR_KEYS = ['primary', 'secondary', 'bg', 'text', 'border', 'pointer', 'slices', 'sliceText', 'btnBg', 'btnText', 'light'];
  // Claves que obligan a redibujar la rueda (el resto solo cambia CSS/textos).
  const WHEEL_KEYS = new Set(['slices', 'sliceText', 'border', 'labels', 'font', 'pointerPos', 'lights', 'light']);

  // Diseño del cliente que trae la página por defecto (referencia: rueda amarilla/negra/blanca y
  // logo arriba en el centro, cargado desde assets/logo.png).
  const CLIENT_PRESET = {
    ...THEMES['Amarillo y Negro'],
    theme: 'Amarillo y Negro',
    logoPos: 'banner',
    logoSize: 'l',
    visible: 60,
    logoCard: false,
    logoHub: false,
    upperNames: true,
    showTitle: false,
    showSubtitle: false,
    showButton: false,
    logoKnockout: true,
    bgStyle: 'lineas',   // lineas | cintas | haces | pinceladas (assets/fondos/*.jpg) | brillo (liso)
    pointerPos: 'right',
  };

  const DEFAULTS = {
    title: 'Gran Sorteo Claro 2026',
    subtitle: '¡Mucha suerte a todos los participantes!',
    button: 'GIRAR',
    font: "'Montserrat', 'Segoe UI', system-ui, sans-serif",
    ...THEMES['Claro Noche'],
    theme: 'Claro Noche',
    duration: 10,
    labels: 'auto',
    visible: 24,
    autoremove: false,
    excludeWinners: true, // quien ya ganó (según el historial) no vuelve a participar, ni en otra base de datos
    confetti: true,
    sound: true,
    showExtra: true,
    logoHub: true,
    logoPos: 'banner',   // banner (arriba, grande) | center (sobre la ruleta) | none
    logoSize: 'm',       // s | m | l
    logoCard: true,      // fondo blanco detrás del logo
    logoKnockout: false, // quitar el fondo sólido del logo (p. ej. logo blanco sobre negro)
    upperNames: false,   // nombres en MAYÚSCULAS dentro de la rueda
    showTitle: true,
    showSubtitle: true,
    showButton: false,   // el botón GIRAR es el del centro de la rueda
    cfgVersion: 7,
    ...CLIENT_PRESET,
    multiply: false,
    lights: true,
    prizes: '',
    showPrize: true,
    advanced: false,
  };

  const state = {
    config: { ...DEFAULTS },
    images: { logo: null, bg: null },
    participants: [], // { id, pid?, display, extra, row }  (pid = misma persona con varias entradas)
    winners: [],      // { display, extra, row, at, prize }
    pending: null,    // importación en curso
    lastWinnerId: null,
    sortDir: 1,
    slots: null,      // ventana visible de la rueda cuando hay muchos participantes (solo visual)
  };

  // ---------- Utilidades ----------
  function toast(msg, ms = 2600) {
    const t = $('toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), ms);
  }
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const LOWER_WORDS = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'da', 'van', 'von']);
  function titleCase(s) {
    return String(s).toLowerCase().replace(/\s+/g, ' ').trim().split(' ').map((w, i) => {
      if (i > 0 && LOWER_WORDS.has(w)) return w;
      return w.split('-').map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('-');
    }).join(' ');
  }
  function randInt(max) { // uniforme, criptográfico
    const lim = Math.floor(0xFFFFFFFF / max) * max;
    const buf = new Uint32Array(1);
    do { crypto.getRandomValues(buf); } while (buf[0] >= lim);
    return buf[0] % max;
  }
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) { const j = randInt(i + 1); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const personKey = (p) => p.pid || p.id;

  // ---------- Identidad de las personas (para que nadie gane dos veces) ----------
  // Se usa la cédula / correo / celular si el archivo la trae (se guarda solo como un código, nunca se muestra);
  // si no, el nombre. Así se reconoce a un ganador aunque aparezca en otra base de datos.
  const hashStr = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36) + s.length.toString(36); };
  const nameKey = (display) => 'n' + hashStr(norm(display).replace(/\s+/g, ' '));
  function idKeyFrom(value) {
    let v = String(value == null ? '' : value).trim().toLowerCase();
    if (!v) return '';
    if (!v.includes('@')) { const d = v.replace(/\D/g, ''); if (d.length >= 5) v = d.length > 10 ? d.slice(-10) : d; }
    return 'i' + hashStr(v);
  }
  function winnerIndex() {
    const ids = new Set(), names = new Set(), namesNoId = new Set();
    for (const w of state.winners) {
      const nk = w.nk || nameKey(w.display);
      names.add(nk);
      if (w.key && w.key[0] === 'i') ids.add(w.key); else namesNoId.add(nk);
    }
    return { ids, names, namesNoId };
  }
  // Mismo documento → ya ganó. Mismo nombre → ya ganó, salvo que ambos tengan documento y sea distinto (homónimos).
  function isPastWinner(p, W) {
    if (p.key && W.ids.has(p.key)) return true;
    const nk = nameKey(p.display);
    if (!W.names.has(nk)) return false;
    return !p.key || W.namesNoId.has(nk);
  }
  // Texto que se pinta en la rueda (opcionalmente en mayúsculas, como la referencia del cliente)
  const wheelLabel = (p) => (state.config.upperNames ? p.display.toLocaleUpperCase('es-CO') : p.display);
  const fmt = (n) => n.toLocaleString('es-CO');

  // ---------- Persistencia ----------
  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify({
        config: state.config, participants: state.participants, winners: state.winners,
      }));
    } catch (e) { toast('No se pudo guardar localmente (¿lista muy grande?). Los datos siguen en pantalla.'); }
  }
  function saveImages() {
    try { localStorage.setItem(STORE_IMG, JSON.stringify(state.images)); }
    catch (e) { toast('Imagen muy pesada para guardarse: se usará solo en esta sesión. Usa una imagen < 2 MB.'); }
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (d) {
        state.config = { ...DEFAULTS, ...d.config };
        // v4: se aplica una vez el diseño del cliente (logo en la franja superior, sin título)
        // a configuraciones guardadas con versiones anteriores
        if (!(d.config && d.config.cfgVersion >= 4)) Object.assign(state.config, CLIENT_PRESET, { cfgVersion: 4 });
        // v5: el nombre del evento va sobre la rueda; se actualiza el título de fábrica (no uno escrito por el usuario)
        if (state.config.cfgVersion < 5) {
          if (!state.config.title || state.config.title === 'Gran Sorteo Claro') state.config.title = DEFAULTS.title;
          state.config.cfgVersion = 5;
        }
        // v6: referencia del cliente: logo arriba a la izquierda, flecha a la derecha y fondo con imagen
        if (state.config.cfgVersion < 6) {
          Object.assign(state.config, { logoPos: 'banner', pointerPos: 'right', bgStyle: 'lineas', cfgVersion: 6 });
        }
        // v7: quitar el fondo sólido del logo (un logo con fondo negro se veía como un recuadro sobre las imágenes)
        if (state.config.cfgVersion < 7) Object.assign(state.config, { logoKnockout: true, cfgVersion: 7 });
        state.participants = d.participants || [];
        state.winners = d.winners || [];
      }
      const im = JSON.parse(localStorage.getItem(STORE_IMG) || 'null');
      if (im) { delete im.banner; state.images = im; } // el banner superior ya no existe: el logo va solo y grande
    } catch (e) { /* almacenamiento no disponible */ }
  }

  // ---------- Sonido ----------
  let audioCtx = null;
  function ac() { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); return audioCtx; }
  let lastTick = 0;
  function tick() {
    if (!state.config.sound) return;
    const now = performance.now();
    if (now - lastTick < 40) return; // con 500+ porciones limitamos el ritmo
    lastTick = now;
    const c = ac(); const o = c.createOscillator(); const g = c.createGain();
    o.type = 'square'; o.frequency.value = 1300;
    g.gain.setValueAtTime(0.06, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.035);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.04);
  }
  function fanfare() {
    if (!state.config.sound) return;
    const c = ac();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const o = c.createOscillator(); const g = c.createGain();
      const t = c.currentTime + i * 0.12;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (i === 3 ? 0.9 : 0.25));
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 1);
    });
  }

  // ---------- Confeti ----------
  // Un solo bucle de animación para todas las ráfagas (se pueden acumular con la tecla C).
  const confettiParts = [];
  let confettiRunning = false;
  function confetti(force = false) {
    if (!force && !state.config.confetti) return;
    const cv = $('confetti'); const c = cv.getContext('2d');
    if (!confettiRunning) { cv.width = innerWidth; cv.height = innerHeight; }
    const W = cv.width, H = cv.height;
    const colors = [state.config.primary, '#FFFFFF', '#FFD54F', ...sliceColors()];
    const mk = (o) => ({
      w: 6 + Math.random() * 8, h: 8 + Math.random() * 10,
      r: Math.random() * Math.PI, vr: -0.2 + Math.random() * 0.4,
      col: colors[Math.floor(Math.random() * colors.length)], ...o,
    });
    // Lluvia desde arriba
    for (let i = 0; i < 160; i++) {
      confettiParts.push(mk({ x: Math.random() * W, y: -20 - Math.random() * H * 0.5, vx: -2 + Math.random() * 4, vy: 2 + Math.random() * 4, g: 0.03, drag: 1 }));
    }
    // Dos cañones desde las esquinas inferiores
    for (const side of [0, 1]) {
      for (let i = 0; i < 70; i++) {
        const ang = (side ? -1 : 1) * (0.35 + Math.random() * 0.45); // inclinación hacia el centro
        const sp = 16 + Math.random() * 12;
        confettiParts.push(mk({ x: side ? W + 10 : -10, y: H + 10, vx: Math.sin(ang) * sp, vy: -Math.cos(ang) * sp, g: 0.32, drag: 0.985 }));
      }
    }
    if (confettiRunning) return;
    confettiRunning = true;
    (function frame() {
      c.clearRect(0, 0, W, H);
      for (let i = confettiParts.length - 1; i >= 0; i--) {
        const p = confettiParts[i];
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; if (p.vy > 6) p.vy = 6; // caída tipo papel
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        if (p.y > H + 40 && p.vy > 0) { confettiParts.splice(i, 1); continue; }
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.col; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore();
      }
      if (confettiParts.length) requestAnimationFrame(frame);
      else { c.clearRect(0, 0, W, H); confettiRunning = false; }
    })();
  }

  // ---------- Música y aplausos (sintetizados con WebAudio: sin archivos, funciona sin internet) ----------
  let music = null;
  let noiseBuf = null;
  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function noise(c) {
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = c.createBufferSource(); s.buffer = noiseBuf; return s;
  }
  function tone(c, dest, freq, t, dur, type, vol) {
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }
  function startMusic() {
    const c = ac(); c.resume();
    const master = c.createGain();
    master.gain.setValueAtTime(0.0001, c.currentTime);
    master.gain.exponentialRampToValueAtTime(0.22, c.currentTime + 0.4);
    master.connect(c.destination);
    // Progresión alegre I–V–vi–IV en Do, corcheas a 140 bpm
    const CH = [[72, 76, 79], [71, 74, 79], [72, 76, 81], [72, 77, 81]];
    const BASS = [48, 43, 45, 41];
    const PAT = [0, 2, 1, 2, 0, 2, 1, 2];
    const step = 60 / 140 / 2;
    let next = c.currentTime + 0.08, i = 0;
    const timer = setInterval(() => {
      while (next < c.currentTime + 0.25) {
        const bar = Math.floor(i / 8) % 4, s = i % 8;
        const ch = CH[bar];
        tone(c, master, midi(ch[PAT[s]] + (s === 7 && bar === 3 ? 12 : 0)), next, step * 0.9, 'triangle', 0.35);
        if (s % 2 === 0) tone(c, master, midi(BASS[bar] - (s === 4 ? 0 : 12) + 12), next, step * 1.6, 'square', 0.12);
        if (s % 2 === 1) { // charles
          const n = noise(c); const hp = c.createBiquadFilter(); const g = c.createGain();
          hp.type = 'highpass'; hp.frequency.value = 7000;
          g.gain.setValueAtTime(0.12, next); g.gain.exponentialRampToValueAtTime(0.0001, next + 0.05);
          n.connect(hp).connect(g).connect(master); n.start(next, Math.random() * 0.5); n.stop(next + 0.06);
        }
        next += step; i++;
      }
    }, 50);
    music = { master, timer };
  }
  function stopMusic() {
    if (!music) return;
    const { master, timer } = music; music = null;
    clearInterval(timer);
    const c = ac();
    master.gain.cancelScheduledValues(c.currentTime);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), c.currentTime);
    master.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.35);
    setTimeout(() => master.disconnect(), 500);
  }
  function toggleMusic(force) {
    const on = force ?? !music;
    if (on && !music) startMusic(); else if (!on) stopMusic();
    document.querySelectorAll('[data-fx="music"]').forEach((b) => b.classList.toggle('on', !!music));
  }
  function applause(sec = 3.5) {
    const c = ac(); c.resume();
    const t0 = c.currentTime;
    const out = c.createGain(); out.gain.value = 0.9; out.connect(c.destination);
    const claps = Math.round(sec * 45);
    for (let k = 0; k < claps; k++) {
      const u = Math.random();
      const t = t0 + u * sec;
      const env = Math.min(1, u * 6) * (1 - Math.pow(u, 3)); // crece rápido y se apaga al final
      const n = noise(c); const bp = c.createBiquadFilter(); const g = c.createGain();
      bp.type = 'bandpass'; bp.frequency.value = 900 + Math.random() * 1600; bp.Q.value = 1.2;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 + 0.25 * env * Math.random(), t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04 + Math.random() * 0.04);
      n.connect(bp).connect(g).connect(out); n.start(t, Math.random() * 0.8); n.stop(t + 0.1);
    }
    setTimeout(() => out.disconnect(), (sec + 0.5) * 1000);
  }
  function fx(name) {
    const b = document.querySelector(`.fx-keys [data-fx="${name}"]`);
    if (b) { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); }
    try {
      if (name === 'confetti') confetti(true);
      else if (name === 'music') toggleMusic();
      else if (name === 'applause') applause();
    } catch (e) { /* audio no disponible */ }
  }

  // ---------- Premios ----------
  const prizeList = () => String(state.config.prizes || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const nextPrize = () => prizeList()[state.winners.length] || null;

  function renderPrize() {
    const list = prizeList();
    const next = nextPrize();
    $('count-prizes').textContent = `(${list.length})`;
    const pill = $('prize-pill');
    const wasHidden = pill.hidden;
    pill.hidden = !(state.config.showPrize && next); // al acabarse los premios, la pastilla desaparece
    $('prize-next').textContent = next || '';
    if (wasHidden !== pill.hidden) fitWheel();
    $('next-prize-panel').innerHTML = list.length
      ? (next
        ? `Próximo premio (${Math.min(state.winners.length + 1, list.length)} de ${list.length}): <strong>${escapeHtml(next)}</strong>`
        : `✅ Ya se sortearon los ${list.length} premios. “Borrar historial” reinicia la secuencia.`)
      : '';
  }

  // ---------- Rueda ----------
  const wheel = new Wheel($('wheel'));

  function personCount() { return new Set(state.participants.map(personKey)).size; }

  // Con muchos participantes la rueda muestra una "ventana" de nombres legibles (state.slots).
  // Es solo visual: el ganador SIEMPRE se elige con randInt() entre TODOS los participantes.
  const isWindowed = () => state.config.labels === 'auto' && state.participants.length > (parseInt(state.config.visible, 10) || 24);
  function sampleSlots() {
    const all = state.participants;
    const k = Math.min(all.length, parseInt(state.config.visible, 10) || 24);
    const idx = Array.from({ length: all.length }, (_, i) => i);
    for (let i = 0; i < k; i++) { const j = i + randInt(idx.length - i); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    state.slots = idx.slice(0, k).map((i) => all[i]);
  }

  function refreshWheel() {
    if (isWindowed()) {
      sampleSlots();
      wheel.setLabels(state.slots.map(wheelLabel));
    } else {
      state.slots = null;
      wheel.setLabels(state.participants.map(wheelLabel));
    }
    const persons = personCount();
    $('count-active').textContent = fmt(persons);
    $('count-entries').textContent = `(${fmt(state.participants.length)})`;
    const can = state.participants.length > 0;
    $('btn-spin').disabled = !can; $('hub').disabled = !can;
    idleTicker();
    renderPrize();
  }

  // Texto sobre la rueda cuando no está girando: el nombre del evento (el conteo ya va arriba a la derecha).
  function idleTicker() {
    if (wheel.spinning) return;
    const c = state.config;
    $('ticker-name').textContent = !state.participants.length ? 'Carga tu Excel para empezar'
      : (c.title || `${fmt(personCount())} participantes listos`);
  }

  function spin() {
    if (wheel.spinning || !state.participants.length) return;
    if (!$('winner-modal').hidden || !$('winners-screen').hidden) return;
    const list = prizeList();
    // Sin ventanas del navegador (confirm/alert): sacan de pantalla completa en pleno evento.
    if (list.length && state.winners.length >= list.length) {
      toast(`Ya se entregaron los ${list.length} premios: este giro va sin premio. (Ganadores → Borrar historial reinicia la lista)`, 4500);
    }
    const prize = nextPrize();
    try { ac().resume(); } catch (e) { /* sin audio */ }
    // El ganador se decide aquí, con aleatorio criptográfico, ANTES de animar.
    let pool = state.participants;
    if (state.config.excludeWinners && state.winners.length) {
      const W = winnerIndex();
      pool = pool.filter((p) => !isPastWinner(p, W));
      if (!pool.length) { toast('Todas las personas de la rueda ya ganaron. Carga otra base de datos.', 4500); return; }
    }
    const winner = pool[randInt(pool.length)];
    let target = state.participants.indexOf(winner);
    if (state.slots) {
      // Ubicar al ganador en la ventana visible: si ya está, esa porción; si no, la porción opuesta al puntero
      // (lejos de la vista) se reemplaza por el ganador antes de arrancar.
      target = state.slots.findIndex((p) => p.id === winner.id);
      if (target < 0) {
        const k = state.slots.length;
        target = (Math.max(0, wheel.indexAt()) + Math.floor(k / 2)) % k;
        state.slots[target] = winner;
        wheel.setLabels(state.slots.map(wheelLabel));
      }
    }
    $('ticker').classList.add('spinning');
    $('btn-spin').disabled = true; $('hub').disabled = true;
    const ptr = $('pointer');
    wheel.spinTo(target, state.config.duration * 1000, {
      onTick(i) {
        $('ticker-name').textContent = wheel.labels[i] || '';
        tick();
        ptr.classList.remove('bump'); void ptr.offsetWidth; ptr.classList.add('bump');
      },
      onEnd() {
        $('ticker').classList.remove('spinning');
        $('ticker-name').textContent = winner.display;
        announce(winner, prize);
      },
    });
  }

  function announce(w, prize) {
    state.winners.push({ display: w.display, extra: w.extra, row: w.row, at: new Date().toISOString(), prize: prize || '',
      key: w.key || '', nk: nameKey(w.display) });
    state.lastWinnerId = w.id;
    $('winner-name').textContent = w.display;
    $('winner-extra').textContent = state.config.showExtra && w.extra ? w.extra : '';
    $('winner-prize').textContent = prize ? `🎁 ${prize}` : '';
    $('winner-prize').hidden = !prize;
    // Quitar o no al ganador lo decide la opción "Remover ganadores automáticamente" (Opciones).
    if (state.config.autoremove || state.config.excludeWinners) removeParticipant(w.id, false);
    $('winner-modal').hidden = false;
    setTimeout(() => { if (!$('winner-modal').hidden) $('btn-finish').focus(); }, 50);
    wheel.celebrate();
    fanfare(); confetti();
    renderWinners(); renderPrize(); save();
    $('btn-spin').disabled = false; $('hub').disabled = false;
  }
  function closeModal() { $('winner-modal').hidden = true; refreshWheel(); }

  // ---------- Participantes ----------
  function removeParticipant(id, rerender = true) {
    const p = state.participants.find((x) => x.id === id);
    if (!p) return;
    const key = personKey(p);
    state.participants = state.participants.filter((x) => personKey(x) !== key);
    if (rerender) { refreshWheel(); renderList(); save(); } else { renderList(); }
  }

  function renderList() {
    const q = norm($('search').value);
    // Agrupa entradas de la misma persona (multiplicar entradas)
    const groups = new Map();
    for (const p of state.participants) {
      const k = personKey(p);
      const g = groups.get(k);
      if (g) g.count++; else groups.set(k, { p, count: 1 });
    }
    let list = Array.from(groups.values());
    if (q) list = list.filter(({ p }) => norm(p.display + ' ' + (p.extra || '')).includes(q));
    const LIMIT = 250;
    $('people-list').innerHTML = list.slice(0, LIMIT).map(({ p, count }) =>
      `<li><span>${escapeHtml(p.display)}${count > 1 ? `<span class="mult">×${count}</span>` : ''}${p.extra ? `<span class="extra">${escapeHtml(p.extra)}</span>` : ''}</span>` +
      `<button class="x" data-id="${p.id}" title="Quitar">✕</button></li>`).join('');
    $('list-more').textContent = list.length > LIMIT
      ? `Mostrando ${LIMIT} de ${fmt(list.length)}. Usa el buscador para encontrar a alguien.`
      : (q ? `${list.length} resultado(s)` : '');
  }

  function renderWinners() {
    $('count-winners').textContent = state.winners.length;
    $('winners-list').innerHTML = state.winners.map((w) =>
      `<li>${w.prize ? `<span class="w-prize">${escapeHtml(w.prize)}</span>` : ''}<strong>${escapeHtml(w.display)}</strong>${w.extra ? ` · ${escapeHtml(w.extra)}` : ''}` +
      `<span class="when">${new Date(w.at).toLocaleString('es-CO')}</span></li>`).join('') ||
      '<p class="muted">Aún no hay ganadores.</p>';
    if (!$('winners-screen').hidden) renderWinnersScreen();
  }

  // ---------- Vista de texto ----------
  function setView(v) {
    document.querySelectorAll('#view-seg button').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
    $('view-list').hidden = v !== 'list';
    $('view-text').hidden = v !== 'text';
    if (v === 'text') {
      $('entries-text').value = state.participants.map((p) => p.display).join('\n');
      updateLineCount();
    }
  }
  function updateLineCount() {
    const n = $('entries-text').value.split(/\r?\n/).filter((s) => s.trim()).length;
    $('entries-lines').textContent = `${fmt(n)} línea(s)`;
  }
  function applyText() {
    if (wheel.spinning) return;
    const lines = $('entries-text').value.split(/\r?\n/).map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean);
    // Reutiliza los participantes existentes con el mismo nombre (conservan fila original y dato extra)
    const pool = new Map();
    for (const p of state.participants) {
      if (!pool.has(p.display)) pool.set(p.display, []);
      pool.get(p.display).push(p);
    }
    let added = 0;
    state.participants = lines.map((line) => {
      const ex = pool.get(line);
      if (ex && ex.length) return ex.shift();
      added++;
      return { id: uid(), display: line, extra: '', row: { Nombre: line } };
    });
    refreshWheel(); renderList(); save();
    toast(`✅ ${fmt(state.participants.length)} entradas${added ? ` (${added} nuevas)` : ''}`);
  }

  // ---------- Importación ----------
  const NONE = '-1';
  // Columnas con datos personales: nunca se proponen como "Dato extra".
  const SENSITIVE = /cedula|documento|identificacion|^c\.?c\.?$|^nit$|^doc|correo|e-?mail|mail|celular|telefono|^tel|movil|whatsapp|direccion/;
  function guessColumns(headers) {
    const h = headers.map(norm);
    const find = (re, exclude) => h.findIndex((x) => re.test(x) && !(exclude && exclude.test(x)));
    let nombre = find(/^(primer\s*)?nombres?$|^first\s*name|^name$|nombre\s*completo|^participante|^nombres?\b/, /apellido|segundo/);
    if (nombre < 0) nombre = find(/nombre|name/, /apellido|last|segundo|usuario|user/);
    const nombre2 = find(/segundo\s*nombre|middle\s*name/);
    let apellido = find(/^(primer\s*)?apellidos?$|last\s*name|surname|^apellidos?\b/, /segundo/);
    if (apellido < 0) apellido = find(/apellido/, /segundo/);
    const apellido2 = find(/segundo\s*apellido/);
    const weight = find(/boleta|chance|ticket|cupon|oportunidad|multiplic|participaciones|^peso$/, SENSITIVE);
    let key = find(/cedula|documento|identificacion|^c\.?c\.?$|^nit$|^doc|^id$/);
    if (key < 0) key = find(/correo|e-?mail|mail/);
    if (key < 0) key = find(/celular|telefono|^tel|movil|whatsapp/);
    return { nombre, nombre2, apellido, apellido2, extra: -1, weight, key };
  }

  function fillSelect(sel, headers, value, allowNone) {
    sel.innerHTML = (allowNone ? `<option value="${NONE}">— Ninguna —</option>` : '') +
      headers.map((h, i) => `<option value="${i}">${escapeHtml(h || `Columna ${i + 1}`)}</option>`).join('');
    sel.value = String(value >= 0 ? value : (allowNone ? NONE : 0));
  }

  function prepareSheet() {
    const p = state.pending;
    const sheet = p.sheets[p.sheetIdx];
    const hasHeader = $('opt-header').checked;
    const width = Math.max(0, ...sheet.rows.slice(0, 50).map((r) => r.length));
    const letters = (i) => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
    const headers = hasHeader
      ? Array.from({ length: width }, (_, i) => (sheet.rows[0] && sheet.rows[0][i]) || `Columna ${letters(i)}`)
      : Array.from({ length: width }, (_, i) => `Columna ${letters(i)}`);
    p.headers = headers;
    p.rows = hasHeader ? sheet.rows.slice(1) : sheet.rows.slice();
    const g = guessColumns(hasHeader ? headers : []);
    fillSelect($('map-nombre'), headers, g.nombre >= 0 ? g.nombre : 0, false);
    fillSelect($('map-nombre2'), headers, g.nombre2, true);
    fillSelect($('map-apellido'), headers, g.apellido, true);
    fillSelect($('map-apellido2'), headers, g.apellido2, true);
    fillSelect($('map-extra'), headers, g.extra, true);
    fillSelect($('map-weight'), headers, g.weight, true);
    fillSelect($('map-key'), headers, g.key, true);
    $('map-key').options[0].textContent = '— Solo por nombre —';
    updatePreview();
  }

  function buildFromPending() {
    const p = state.pending;
    const idx = (id) => parseInt($(id).value, 10);
    const cols = [idx('map-nombre'), idx('map-nombre2'), idx('map-apellido'), idx('map-apellido2')].filter((i) => i >= 0);
    const ex = idx('map-extra');
    const wi = state.config.multiply ? idx('map-weight') : -1;
    const tc = $('opt-titlecase').checked;
    const ki = idx('map-key');
    const W = state.config.excludeWinners && state.winners.length ? winnerIndex() : null;
    const out = [];
    out.excluded = 0;
    const seen = new Set();
    for (const r of p.rows) {
      let display = cols.map((i) => (r[i] || '').trim()).filter(Boolean).join(' ').replace(/\s+/g, ' ');
      if (!display) continue;
      if (tc) display = titleCase(display);
      if ($('opt-dedupe').checked) {
        const k = norm(display + '|' + (ex >= 0 ? r[ex] : ''));
        if (seen.has(k)) continue;
        seen.add(k);
      }
      const key = ki >= 0 ? idKeyFrom(r[ki]) : '';
      if (W && isPastWinner({ key, display }, W)) { out.excluded++; continue; }
      const row = {};
      p.headers.forEach((h, i) => { row[h] = r[i] ?? ''; });
      const extra = ex >= 0 ? (r[ex] || '').trim() : '';
      // Multiplicar entradas: n copias (mínimo 1, máximo 100) con el mismo pid
      let n = 1;
      if (wi >= 0) { const v = parseInt(String(r[wi] || '').replace(/[^\d]/g, ''), 10); n = Math.min(100, Math.max(1, v || 1)); }
      const pid = n > 1 ? uid() : undefined;
      for (let k = 0; k < n; k++) out.push({ id: uid(), ...(pid ? { pid } : {}), ...(key ? { key } : {}), display, extra, row });
    }
    return out;
  }

  function updatePreview() {
    if (!state.pending) return;
    $('map-weight-wrap').hidden = !state.config.multiply;
    const list = buildFromPending();
    const persons = new Set(list.map(personKey)).size;
    const skipped = state.pending.rows.length - persons - list.excluded;
    $('map-preview').innerHTML =
      `<strong>${fmt(persons)}</strong> participantes válidos` +
      (list.length !== persons ? ` · <strong>${fmt(list.length)}</strong> entradas en la rueda` : '') +
      (skipped > 0 ? ` · ${skipped} fila(s) vacías/duplicadas omitidas` : '') +
      (list.excluded ? `<div class="excluded">🚫 <strong>${fmt(list.excluded)}</strong> ya ganaron en un sorteo anterior y no participan</div>` : '') +
      list.filter((x, i, a) => i === 0 || personKey(a[i - 1]) !== personKey(x)).slice(0, 5)
        .map((x) => `<div>${escapeHtml(x.display)}${x.extra ? ` <span class="muted">· ${escapeHtml(x.extra)}</span>` : ''}</div>`).join('');
  }

  async function handleFile(file) {
    if (!file) return;
    try {
      const { sheets } = await SheetReader.readFile(file);
      const usable = sheets.filter((s) => s.rows.length);
      if (!usable.length) throw new Error('El archivo no tiene filas con datos.');
      state.pending = { sheets: usable, sheetIdx: 0 };
      $('file-name').textContent = '· ' + file.name;
      $('map-sheet').innerHTML = usable.map((s, i) => `<option value="${i}">${escapeHtml(s.name)} (${s.rows.length} filas)</option>`).join('');
      $('mapping').hidden = false;
      openAcc('entradas');
      prepareSheet();
    } catch (e) {
      console.error(e);
      toast('Error leyendo el archivo: ' + e.message, 5000);
    }
  }

  function applyMapping() {
    const list = buildFromPending();
    if (!list.length) { toast('No se encontraron nombres con esas columnas.'); return; }
    if (state.participants.length && !confirm(`¿Reemplazar los ${state.participants.length} participantes actuales por ${list.length}?\n(Cancelar = agregarlos a la lista)`)) {
      state.participants = state.participants.concat(list);
    } else {
      state.participants = list;
    }
    $('mapping').hidden = true; state.pending = null; $('file-input').value = '';
    refreshWheel(); renderList(); save();
    if (!$('view-text').hidden) setView('text');
    toast(`✅ ${fmt(new Set(list.map(personKey)).size)} participantes cargados` +
      (list.excluded ? ` · ${fmt(list.excluded)} ya habían ganado y quedaron por fuera` : ''), list.excluded ? 5000 : 2600);
  }

  // ---------- Diseño ----------
  const sliceColors = () => String(state.config.slices || '').split(',').map((s) => s.trim()).filter((s) => /^#[0-9a-f]{3,8}$/i.test(s));

  function applyConfig(redrawWheel = true) {
    const c = state.config;
    const root = document.documentElement.style;
    root.setProperty('--primary', c.primary);
    root.setProperty('--secondary', c.secondary);
    root.setProperty('--bg', c.bg);
    root.setProperty('--text', c.text);
    root.setProperty('--border', c.border);
    root.setProperty('--pointer', c.pointer);
    root.setProperty('--font', c.font);
    root.setProperty('--btn-bg', c.btnBg);
    root.setProperty('--btn-text', c.btnText);
    root.setProperty('--light', c.light);
    $('event-title').textContent = c.title;
    $('event-title').hidden = !c.showTitle || !c.title;
    $('event-subtitle').textContent = c.subtitle;
    $('event-subtitle').hidden = !c.showSubtitle || !c.subtitle;
    document.title = c.title || 'Ruleta';
    try { idleTicker(); } catch (e) { /* la rueda aún no existe al arrancar */ }
    $('btn-spin').textContent = c.button || 'GIRAR';
    $('btn-spin').hidden = !c.showButton;
    $('hub-text').textContent = c.button || 'GIRAR';
    $('btn-sound').textContent = c.sound ? '🔊' : '🔇';
    $('wheel-wrap').classList.toggle('ptr-right', c.pointerPos === 'right');
    $('adv-design').hidden = !c.advanced;

    // images.logo: null = usar el logo por defecto (assets/logo.png, si existe); '' = sin logo; dataURL = subido.
    const rawLogo = state.images.logo == null ? state.defaultLogo : (state.images.logo || null);
    // En la página se usa la versión sin fondo si está activada; en el anuncio (tarjeta blanca) y en el centro
    // de la rueda se usa la original, para que un logo blanco no desaparezca sobre blanco.
    const logo = c.logoKnockout && state.images.logoKO ? state.images.logoKO : rawLogo;
    const pos = ({ corner: 'banner', both: 'banner' })[c.logoPos] || c.logoPos || 'banner';
    const bandLogo = !!logo && pos === 'banner';
    const centerLogo = !!logo && pos === 'center';
    $('band-logo').hidden = !bandLogo; if (bandLogo) $('band-logo').src = logo;
    $('center-logo').hidden = !centerLogo; if (centerLogo) $('center-logo').src = logo;
    $('event-head').hidden = !centerLogo && $('event-title').hidden && $('event-subtitle').hidden;
    document.body.dataset.logoSize = c.logoSize || 'm';
    document.body.classList.toggle('logo-card', !!c.logoCard);
    document.body.dataset.bg = c.bgStyle || 'brillo';
    $('modal-logo').hidden = !rawLogo; if (rawLogo) $('modal-logo').src = rawLogo;
    $('ws-logo').hidden = !logo; if (logo) $('ws-logo').src = logo;
    const hubLogo = rawLogo && c.logoHub;
    $('hub-logo').hidden = !hubLogo; $('hub-text').hidden = !!hubLogo;
    if (hubLogo) $('hub-logo').src = rawLogo;
    $('hub').style.background = hubLogo ? '#FFFFFF' : '';
    const bgUrl = state.images.bg ? `url(${state.images.bg})` : '';
    $('bg-layer').style.backgroundImage = bgUrl;
    $('ws-bg').style.backgroundImage = bgUrl;
    $('ws-title').textContent = c.title || '';

    // Miniaturas en el panel de diseño
    $('logo-thumb').style.backgroundImage = logo ? `url(${logo})` : '';
    $('logo-thumb').classList.toggle('has', !!logo);
    $('btn-remove-logo').hidden = !logo;
    $('bg-thumb').style.backgroundImage = bgUrl;
    $('bg-thumb').classList.toggle('has', !!state.images.bg);
    $('btn-remove-bg').hidden = !state.images.bg;

    document.querySelectorAll('[data-theme]').forEach((b) => b.classList.toggle('active', b.dataset.theme === c.theme));
    document.querySelectorAll('.seg[data-key]').forEach((s) => {
      s.querySelectorAll('button').forEach((b) => b.classList.toggle('active', String(c[s.dataset.key]) === b.dataset.val));
    });
    renderPrize();

    if (redrawWheel) {
      wheel.setStyle({
        colors: sliceColors(),
        textColor: c.sliceText, border: c.border, labelMode: c.labels, font: c.font,
        pointer: c.pointerPos, lights: c.lights, lightColor: c.light,
      });
    }
    fitWheel();
  }

  // Ajusta el tamaño de la rueda al espacio libre del escenario, dejando sitio para la flecha
  // (así nunca se monta sobre el título o el contador).
  function fitWheel() {
    const stage = $('stage'), wrap = $('wheel-wrap');
    if (window.innerWidth <= 1000) { wrap.style.width = ''; wrap.style.marginTop = ''; return; }
    const cs = getComputedStyle(stage);
    const gap = parseFloat(cs.rowGap) || 0;
    let used = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    for (const el of stage.children) {
      if (el === wrap) continue;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.position === 'absolute') continue;
      used += el.offsetHeight + gap;
    }
    const ptrTop = state.config.pointerPos !== 'right';
    const maxW = Math.min(stage.clientWidth * 0.9, 860);
    let w = Math.min(stage.clientHeight - used, maxW);
    for (let k = 0; k < 2; k++) { // la flecha mide ~7,5 % del ancho de la rueda
      const ptrH = Math.min(62, Math.max(34, w * 0.075)) * (80 / 60);
      const over = ptrTop ? ptrH * 0.9 : 0;
      w = Math.min(stage.clientHeight - used - over, maxW - (ptrTop ? 0 : ptrH));
      wrap.style.marginTop = Math.round(over) + 'px';
    }
    wrap.style.width = Math.max(240, Math.floor(w)) + 'px';
  }

  const FORM = {
    'cfg-title': 'title', 'cfg-subtitle': 'subtitle', 'cfg-button': 'button', 'cfg-font': 'font',
    'cfg-primary': 'primary', 'cfg-secondary': 'secondary', 'cfg-bg': 'bg', 'cfg-text': 'text',
    'cfg-btn-bg': 'btnBg', 'cfg-btn-text': 'btnText', 'cfg-border': 'border', 'cfg-pointer': 'pointer',
    'cfg-slices': 'slices', 'cfg-slice-text': 'sliceText', 'cfg-light': 'light',
    'cfg-labels': 'labels', 'cfg-visible': 'visible',
    'cfg-autoremove': 'autoremove', 'cfg-exclude-winners': 'excludeWinners', 'cfg-confetti': 'confetti', 'cfg-sound': 'sound',
    'cfg-show-extra': 'showExtra', 'cfg-logo-hub': 'logoHub', 'cfg-logo-card': 'logoCard',
    'cfg-logo-knockout': 'logoKnockout', 'cfg-upper-names': 'upperNames',
    'cfg-show-title': 'showTitle', 'cfg-show-subtitle': 'showSubtitle', 'cfg-show-button': 'showButton',
    'cfg-multiply': 'multiply', 'cfg-lights': 'lights', 'cfg-advanced': 'advanced',
    'cfg-prizes': 'prizes', 'cfg-show-prize': 'showPrize',
  };
  function syncForm() {
    for (const [id, key] of Object.entries(FORM)) {
      const el = $(id);
      if (el.type === 'checkbox') el.checked = !!state.config[key];
      else el.value = state.config[key] ?? '';
    }
    document.querySelectorAll('.hex').forEach((h) => { h.value = String($(h.dataset.color).value || '').toUpperCase(); });
  }
  function setKey(key, v, persist = true) {
    state.config[key] = v;
    if (COLOR_KEYS.includes(key)) state.config.theme = ''; // colores a mano: ya no es un tema predefinido
    applyConfig(WHEEL_KEYS.has(key));
    if (key === 'multiply') updatePreview();
    if ((key === 'labels' || key === 'visible' || key === 'upperNames') && !wheel.spinning) refreshWheel();
    if (key === 'logoKnockout' && v && state.images.logo && !state.images.logoKO) {
      // logos subidos antes de esta versión: generar la versión sin fondo ahora
      knockoutLogo(state.images.logo).then((ko) => { state.images.logoKO = ko; applyConfig(false); saveImages(); }).catch(() => {});
    }
    if (persist) save();
  }
  function bindForm() {
    for (const [id, key] of Object.entries(FORM)) {
      const el = $(id);
      const isText = el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['checkbox', 'color'].includes(el.type));
      el.addEventListener(isText ? 'input' : 'change', () => {
        setKey(key, el.type === 'checkbox' ? el.checked : el.value);
        if (el.type === 'color') syncHex(el);
      });
      // Vista previa en vivo mientras se arrastra el selector de color (sin guardar en cada paso)
      if (el.type === 'color') el.addEventListener('input', () => { setKey(key, el.value, false); syncHex(el); });
    }
    // Campo HEX junto a cada selector de color
    document.querySelectorAll('.hex').forEach((h) => {
      h.addEventListener('input', () => {
        let v = h.value.trim(); if (v && v[0] !== '#') v = '#' + v;
        if (/^#[0-9a-f]{6}$/i.test(v)) { const col = $(h.dataset.color); col.value = v; col.dispatchEvent(new Event('change')); }
      });
      h.addEventListener('blur', () => { h.value = String($(h.dataset.color).value).toUpperCase(); });
    });
    // Botones segmentados (duración, puntero)
    document.querySelectorAll('.seg[data-key]').forEach((s) => s.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const key = s.dataset.key;
      setKey(key, key === 'duration' ? parseInt(b.dataset.val, 10) : b.dataset.val);
    }));
  }
  function syncHex(colorEl) {
    const h = document.querySelector(`.hex[data-color="${colorEl.id}"]`);
    if (h && document.activeElement !== h) h.value = colorEl.value.toUpperCase();
  }

  function themeSwatch(t) {
    const cols = t.slices.split(',').map((s) => s.trim());
    const stops = cols.map((col, i) => `${col} ${(i / cols.length) * 100}% ${((i + 1) / cols.length) * 100}%`).join(',');
    return `linear-gradient(90deg, ${stops})`;
  }
  function renderThemes() {
    $('themes').innerHTML = Object.entries(THEMES).map(([name, t]) =>
      `<button class="theme-chip" data-theme="${name}" title="${name}"><span class="sw" style="background:${t.bg}"><i style="background:${themeSwatch(t)}"></i></span>${name}</button>`).join('');
    $('palette-bar').innerHTML = Object.entries(THEMES).map(([name, t]) =>
      `<button data-theme="${name}" title="${name}" style="background:${themeSwatch(t)}"></button>`).join('');
  }
  function applyTheme(name) {
    if (!THEMES[name]) return;
    Object.assign(state.config, THEMES[name], { theme: name });
    syncForm(); applyConfig(); save();
  }

  function loadImg(src) {
    return new Promise((resolve, reject) => { const im = new Image(); im.onload = () => resolve(im); im.onerror = reject; im.src = src; });
  }
  const fileToDataURL = (file) => new Promise((resolve, reject) => {
    const fr = new FileReader(); fr.onerror = reject; fr.onload = () => resolve(fr.result); fr.readAsDataURL(file);
  });

  // Logo: recorta automáticamente los márgenes de color uniforme (p. ej. un logo de 16000×9000 con mucho negro
  // alrededor) para que se vea grande en pantalla. Devuelve PNG de máximo 900 px.
  async function processLogo(file) {
    const src = await fileToDataURL(file);
    if (file.type === 'image/svg+xml') return src;
    const img = await loadImg(src);
    const k = Math.min(1, 2400 / Math.max(img.width, img.height));
    const W = Math.max(1, Math.round(img.width * k)), H = Math.max(1, Math.round(img.height * k));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.drawImage(img, 0, 0, W, H);
    const d = c.getImageData(0, 0, W, H).data;
    const bg = [d[0], d[1], d[2], d[3]]; // color de la esquina superior izquierda
    const differs = (i) => Math.abs(d[i + 3] - bg[3]) > 24 ||
      (d[i + 3] > 24 && Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 48);
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (differs((y * W + x) * 4)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
    }
    if (x1 < 0) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; } // imagen uniforme: no se recorta
    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04);
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
    const s = Math.min(1, 900 / Math.max(cw, ch));
    const out = document.createElement('canvas'); out.width = Math.round(cw * s); out.height = Math.round(ch * s);
    out.getContext('2d').drawImage(cv, x0, y0, cw, ch, 0, 0, out.width, out.height);
    return out.toDataURL('image/png');
  }

  // Quita el fondo sólido del logo (el color de las esquinas) y recupera el color real en los bordes suaves.
  async function knockoutLogo(src) {
    if (!src || src.startsWith('data:image/svg')) return src;
    const img = await loadImg(src);
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
    const c = cv.getContext('2d', { willReadFrequently: true });
    c.drawImage(img, 0, 0);
    const id = c.getImageData(0, 0, cv.width, cv.height); const d = id.data;
    const bg = [d[0], d[1], d[2]];
    if (d[3] < 200) return src; // ya es transparente
    const far = Math.max(...bg.map((v) => Math.max(v, 255 - v))); // distancia máxima posible por canal
    for (let i = 0; i < d.length; i += 4) {
      const dist = Math.max(Math.abs(d[i] - bg[0]), Math.abs(d[i + 1] - bg[1]), Math.abs(d[i + 2] - bg[2]));
      const a = Math.min(1, Math.max(0, (dist - 12) / Math.max(1, far * 0.85 - 12)));
      if (a > 0) for (let ch = 0; ch < 3; ch++) d[i + ch] = Math.max(0, Math.min(255, Math.round(bg[ch] + (d[i + ch] - bg[ch]) / a)));
      d[i + 3] = Math.round(d[i + 3] * a);
    }
    c.putImageData(id, 0, 0);
    return cv.toDataURL('image/png');
  }

  function readImage(file, maxSide) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onerror = reject;
      fr.onload = () => {
        if (file.type === 'image/svg+xml') return resolve(fr.result);
        const img = new Image();
        img.onload = () => { // reducimos para que quepa en localStorage
          const k = Math.min(1, maxSide / Math.max(img.width, img.height));
          const cv = document.createElement('canvas');
          cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          resolve(cv.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.88));
        };
        img.onerror = reject;
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  // ---------- Acordeón ----------
  function openAcc(name) {
    document.querySelectorAll('.acc').forEach((a) => a.classList.toggle('open', a.dataset.acc === name));
  }

  // ---------- Exportar ----------
  function download(name, content, type) {
    const blob = new Blob([content], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function exportWinners() {
    if (!state.winners.length) return toast('No hay ganadores para exportar.');
    const keys = [];
    state.winners.forEach((w) => Object.keys(w.row || {}).forEach((k) => { if (!keys.includes(k)) keys.push(k); }));
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [['#', 'Premio', 'Ganador', 'Fecha y hora', ...keys].map(esc).join(';')];
    state.winners.forEach((w, i) => lines.push([i + 1, w.prize || '', w.display, new Date(w.at).toLocaleString('es-CO'), ...keys.map((k) => (w.row || {})[k])].map(esc).join(';')));
    download(`ganadores_${new Date().toISOString().slice(0, 10)}.csv`, '﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8');
  }

  // ---------- Pantalla de ganadores ----------
  function renderWinnersScreen() {
    const ws = state.winners;
    $('ws-empty').hidden = ws.length > 0;
    $('ws-grid').classList.toggle('many', ws.length > 12);
    $('ws-grid').innerHTML = ws.map((w, i) =>
      `<li style="--i:${Math.min(i, 30)}"><span class="ws-num">${i + 1}</span><div>` +
      (w.prize ? `<p class="ws-prize">${escapeHtml(w.prize.replace(/^\s*\d+\s*[.):-]\s*/, ''))}</p>` : '') +
      `<p class="ws-name">${escapeHtml(w.display)}</p>` +
      (state.config.showExtra && w.extra ? `<p class="ws-extra">${escapeHtml(w.extra)}</p>` : '') +
      `</div></li>`).join('');
  }
  function toggleWinnersScreen(force) {
    if (wheel.spinning) return;
    const el = $('winners-screen');
    const on = force ?? el.hidden;
    if (on) {
      $('winner-modal').hidden = true;
      renderWinnersScreen();
      el.hidden = false;
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    } else {
      el.hidden = true;
      if (document.fullscreenElement && !document.body.classList.contains('present')) document.exitFullscreen().catch(() => {});
    }
  }

  // ---------- Modo presentación ----------
  function togglePresent(force) {
    const on = force ?? !document.body.classList.contains('present');
    document.body.classList.toggle('present', on);
    if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setTimeout(() => { fitWheel(); wheel.resize(); }, 60);
  }

  // ---------- Eventos ----------
  function bind() {
    document.querySelectorAll('.acc-head').forEach((h) => h.addEventListener('click', () => {
      const acc = h.parentElement;
      if (acc.classList.contains('open')) acc.classList.remove('open'); else openAcc(acc.dataset.acc);
    }));

    $('btn-spin').addEventListener('click', spin);
    $('hub').addEventListener('click', spin);
    $('btn-finish').addEventListener('click', closeModal);
    window.addEventListener('resize', () => { clearTimeout(fitWheel._t); fitWheel._t = setTimeout(fitWheel, 80); });
    $('winner-modal').addEventListener('click', (e) => { if (e.target.id === 'winner-modal') closeModal(); });

    const dz = $('dropzone');
    $('file-input').addEventListener('change', (e) => handleFile(e.target.files[0]));
    ['dragenter', 'dragover'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('over'); }));
    dz.addEventListener('drop', (e) => handleFile(e.dataTransfer.files[0]));
    // Soltar archivo en cualquier parte de la página
    document.addEventListener('dragover', (e) => e.preventDefault());
    document.addEventListener('drop', (e) => { e.preventDefault(); if (e.dataTransfer.files[0] && !dz.contains(e.target)) handleFile(e.dataTransfer.files[0]); });

    $('map-sheet').addEventListener('change', () => { state.pending.sheetIdx = parseInt($('map-sheet').value, 10); prepareSheet(); });
    $('opt-header').addEventListener('change', prepareSheet);
    ['map-nombre', 'map-nombre2', 'map-apellido', 'map-apellido2', 'map-extra', 'map-weight', 'map-key', 'opt-titlecase', 'opt-dedupe']
      .forEach((id) => $(id).addEventListener('change', updatePreview));
    $('btn-apply-map').addEventListener('click', applyMapping);

    // Vista lista / texto
    $('view-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
    $('entries-text').addEventListener('input', updateLineCount);
    $('btn-apply-text').addEventListener('click', applyText);

    $('search').addEventListener('input', renderList);
    $('people-list').addEventListener('click', (e) => { const b = e.target.closest('.x'); if (b) removeParticipant(b.dataset.id); });
    $('btn-sort').addEventListener('click', () => {
      if (wheel.spinning || !state.participants.length) return;
      const dir = state.sortDir;
      state.participants.sort((a, b) => a.display.localeCompare(b.display, 'es', { sensitivity: 'base' }) * dir);
      toast(dir > 0 ? 'Ordenado de la A a la Z' : 'Ordenado de la Z a la A');
      state.sortDir = -dir;
      $('sort-label').textContent = state.sortDir > 0 ? 'Ordenar A→Z' : 'Ordenar Z→A';
      refreshWheel(); renderList(); save();
      if (!$('view-text').hidden) setView('text');
    });
    $('btn-shuffle').addEventListener('click', () => {
      if (wheel.spinning) return;
      shuffle(state.participants); refreshWheel(); renderList(); save();
      if (!$('view-text').hidden) setView('text');
      toast('Lista mezclada');
    });
    $('btn-clear').addEventListener('click', () => {
      if (wheel.spinning || !state.participants.length) return;
      if (confirm(`¿Vaciar la lista de ${state.participants.length} participantes?`)) {
        state.participants = []; refreshWheel(); renderList(); save();
        if (!$('view-text').hidden) setView('text');
      }
    });

    $('btn-export').addEventListener('click', exportWinners);
    $('btn-clear-winners').addEventListener('click', () => {
      if (state.winners.length && confirm('¿Borrar el historial de ganadores?\n(La secuencia de premios vuelve a empezar)')) {
        state.winners = []; renderWinners(); renderPrize(); save();
      }
    });

    const onTheme = (e) => { const b = e.target.closest('[data-theme]'); if (b) applyTheme(b.dataset.theme); };
    $('themes').addEventListener('click', onTheme);
    $('palette-bar').addEventListener('click', onTheme);

    $('cfg-logo').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        state.images.logo = await processLogo(f);
        state.images.logoKO = await knockoutLogo(state.images.logo);
      } catch (err) { console.error(err); toast('No se pudo leer la imagen del logo.'); }
      applyConfig(false); saveImages(); e.target.value = '';
    });
    $('cfg-bgimg').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      state.images.bg = await readImage(f, 1920); applyConfig(false); saveImages(); e.target.value = '';
    });
    $('btn-remove-logo').addEventListener('click', () => {
      // Si hay un logo subido, se vuelve al de la página (assets/logo.png); si ya era ese, se queda sin logo.
      state.images.logo = state.images.logo ? null : '';
      state.images.logoKO = null; applyConfig(false); saveImages();
    });
    $('btn-remove-bg').addEventListener('click', () => { state.images.bg = null; applyConfig(false); saveImages(); });
    // Al cargar una imagen el alto cambia: reajustar la rueda
    ['band-logo', 'center-logo'].forEach((id) => $(id).addEventListener('load', fitWheel));

    $('btn-export-config').addEventListener('click', () =>
      download('ruleta-config.json', JSON.stringify({ config: state.config, images: state.images }, null, 2), 'application/json'));
    $('import-config').addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        state.config = { ...DEFAULTS, ...d.config }; if (d.images) state.images = d.images;
        syncForm(); applyConfig(); save(); saveImages(); toast('Configuración importada');
      } catch (err) { toast('Archivo de configuración inválido'); }
      e.target.value = '';
    });
    $('btn-reset').addEventListener('click', () => {
      if (!confirm('Esto borra participantes, ganadores y diseño. ¿Continuar?')) return;
      try { localStorage.removeItem(STORE); localStorage.removeItem(STORE_IMG); } catch (e) { /* */ }
      location.reload();
    });

    $('btn-sound').addEventListener('click', () => {
      state.config.sound = !state.config.sound;
      if (!state.config.sound) toggleMusic(false); // silenciar también apaga la música
      syncForm(); applyConfig(false); save();
    });
    $('btn-present').addEventListener('click', () => togglePresent());
    $('btn-start').addEventListener('click', () => togglePresent(true));
    $('btn-winners-screen').addEventListener('click', () => toggleWinnersScreen(true));
    $('btn-winners-top').addEventListener('click', () => toggleWinnersScreen(true));
    $('ws-close').addEventListener('click', () => toggleWinnersScreen(false));
    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) { togglePresent(false); $('winners-screen').hidden = true; }
    });

    document.addEventListener('keydown', (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
      const wsOpen = !$('winners-screen').hidden;
      if (e.code === 'Space') {
        e.preventDefault();
        if (wsOpen) return;
        if (!$('winner-modal').hidden) closeModal(); else spin();
      } else if (e.key === 'Enter' && !$('winner-modal').hidden) { e.preventDefault(); closeModal(); }
      else if (e.key === 'c' || e.key === 'C') fx('confetti');
      else if (e.key === 'm' || e.key === 'M') fx('music');
      else if (e.key === 'a' || e.key === 'A') fx('applause');
      else if (e.key === 'p' || e.key === 'P') { if (!wsOpen) togglePresent(); }
      else if (e.key === 'g' || e.key === 'G') toggleWinnersScreen();
      else if (e.key === 's' || e.key === 'S') $('btn-sound').click();
      else if (e.key === 'Escape') {
        if (!$('winner-modal').hidden) closeModal();
        else if (wsOpen) toggleWinnersScreen(false);
      }
    });
  }

  // ---------- Inicio ----------
  load();
  // Logo por defecto del cliente: se usa si existe assets/logo.png (funciona también con doble clic / file://)
  // Logo subido sin versión "sin fondo" todavía: generarla para poder usarla en la página.
  if (state.config.logoKnockout && state.images.logo && !state.images.logoKO) {
    knockoutLogo(state.images.logo).then((ko) => { state.images.logoKO = ko; applyConfig(false); saveImages(); }).catch(() => {});
  }
  state.defaultLogo = null;
  { const probe = new Image(); probe.onload = () => { state.defaultLogo = 'assets/logo.png'; applyConfig(false); }; probe.src = 'assets/logo.png'; }
  renderThemes();
  syncForm();
  bindForm();
  bind();
  applyConfig();
  refreshWheel();
  renderList();
  renderWinners();

  // Para pruebas automatizadas / depuración
  window.__ruleta = { state, wheel, spin, nextPrize, closeModal };
})();
