/*
 * Rueda en <canvas> optimizada para cientos/miles de porciones:
 * la rueda se pre-dibuja en un canvas fuera de pantalla y en cada frame solo se rota la imagen
 * (más un anillo de luces fijo: ~24 drawImage de un sprite, costo mínimo).
 * Convención: la porción 0 empieza arriba y avanza en sentido horario.
 * El puntero puede estar arriba (style.pointer = 'top') o a la derecha ('right').
 */
(function (global) {
  'use strict';

  const TAU = Math.PI * 2;
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  const BULBS = 24;

  class Wheel {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.off = document.createElement('canvas');
      this.labels = [];
      this.rotation = 0;
      this.spinning = false;
      this.ringW = 8;
      this.lightMode = 'idle';
      this.lightPhase = 0;
      this.style = {
        colors: ['#DA291C', '#FFFFFF'],
        textColor: '#1A1A1A',
        border: '#FFFFFF',
        labelMode: 'auto',
        font: 'system-ui, sans-serif',
        pointer: 'top',
        lights: true,
        lightColor: '#FFD54F',
      };
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(canvas);
      this.resize();
      // Animación suave de las luces cuando la rueda está quieta (≈ 7 fps, solo redibuja si cambia la fase).
      this._timer = setInterval(() => {
        if (this.spinning || !this.style.lights) return;
        const now = performance.now();
        if (this.lightMode === 'win' && now > this._winUntil) this.lightMode = 'idle';
        const ph = Math.floor(now / (this.lightMode === 'win' ? 140 : 650));
        if (ph !== this.lightPhase) { this.lightPhase = ph; this.draw(); }
      }, 70);
    }

    setLabels(labels) { this.labels = labels.slice(); this.prerender(); this.draw(); }
    setStyle(style) { Object.assign(this.style, style); this.prerender(); this.draw(); }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.max(200, Math.round(this.canvas.clientWidth * dpr));
      if (this.canvas.width === size) return;
      this.canvas.width = this.canvas.height = size;
      this.off.width = this.off.height = size;
      this.prerender();
      this.draw();
    }

    get sliceAngle() { return TAU / Math.max(1, this.labels.length); }
    /** Ángulo del puntero, en sentido horario desde arriba. */
    get pointerAngle() { return this.style.pointer === 'right' ? Math.PI / 2 : 0; }

    /** Índice de la porción bajo el puntero para una rotación dada. */
    indexAt(rotation = this.rotation) {
      const n = this.labels.length;
      if (!n) return -1;
      const local = (((this.pointerAngle - rotation) % TAU) + TAU) % TAU;
      return Math.min(n - 1, Math.floor(local / this.sliceAngle));
    }

    /** Destello de luces al anunciar ganador. */
    celebrate(ms = 3500) { this.lightMode = 'win'; this._winUntil = performance.now() + ms; }

    prerender() {
      const c = this.off.getContext('2d');
      const S = this.off.width;
      const R = S / 2;
      const lights = !!this.style.lights;
      this.ringW = lights ? Math.max(12, S * 0.036) : Math.max(6, S * 0.012);
      const r = R - this.ringW;
      c.clearRect(0, 0, S, S);
      c.save();
      c.translate(R, R);

      // Borde exterior (con leve degradado para dar volumen)
      const rg = c.createRadialGradient(0, 0, r, 0, 0, R);
      rg.addColorStop(0, this.style.border);
      rg.addColorStop(0.55, this.style.border);
      rg.addColorStop(1, Wheel.shade(this.style.border, -0.25));
      c.beginPath(); c.arc(0, 0, R - 1, 0, TAU); c.fillStyle = rg; c.fill();

      this._buildBulbs(S);

      const n = this.labels.length;
      if (!n) {
        c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = '#2b2b2b'; c.fill();
        c.restore();
        return;
      }

      const a = this.sliceAngle;
      const palette = this.style.colors.length ? this.style.colors : ['#DA291C', '#FFFFFF'];
      const L = palette.length;

      // ¿Caben los nombres?
      const arcLen = a * r * 0.78;
      const fontSize = Math.min(S * 0.042, arcLen * 0.75);
      const mode = this.style.labelMode;
      const showText = mode === 'always' ? fontSize >= 3 : mode === 'never' ? false : fontSize >= S * 0.011;

      // Con muchos participantes (sin texto) se pinta en bloques de color para evitar el efecto "moiré";
      // la lógica sigue teniendo una porción por persona y el nombre se muestra arriba en el marcador.
      const sectors = showText ? n : Math.min(n, Math.max(L, Math.round(24 / L) * L));
      const colorIdx = (i) => {
        let ci = Math.floor((i * sectors) / n) % L;
        if (showText && i === n - 1 && n > 1 && ci === 0 && L > 1) ci = 1; // primera y última distintas
        return ci;
      };
      this.colorIdx = colorIdx;

      for (let i = 0; i < n; i++) {
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, r, -Math.PI / 2 + i * a, -Math.PI / 2 + (i + 1) * a + (showText ? 0 : 0.002));
        c.closePath();
        c.fillStyle = palette[colorIdx(i)];
        c.fill();
      }

      if (showText && n <= 120) {
        // Líneas divisorias
        c.strokeStyle = 'rgba(0,0,0,.12)';
        c.lineWidth = Math.max(1, S * 0.0015);
        for (let i = 0; i < n; i++) {
          const ang = -Math.PI / 2 + i * a;
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ang) * r, Math.sin(ang) * r); c.stroke();
        }
      } else if (!showText) {
        // Marcas en el borde: una por participante
        c.strokeStyle = 'rgba(0,0,0,.28)';
        c.lineWidth = Math.max(1, S * 0.0012);
        const step = n > 1500 ? Math.ceil(n / 1500) : 1;
        for (let i = 0; i < n; i += step) {
          const ang = -Math.PI / 2 + i * a;
          c.beginPath();
          c.moveTo(Math.cos(ang) * r * 0.955, Math.sin(ang) * r * 0.955);
          c.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
          c.stroke();
        }
        // Anillos decorativos
        c.strokeStyle = 'rgba(255,255,255,.35)';
        c.lineWidth = Math.max(1, S * 0.003);
        c.beginPath(); c.arc(0, 0, r * 0.95, 0, TAU); c.stroke();
      }

      if (showText) {
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.font = `700 ${fontSize}px ${this.style.font}`;
        const maxW = r * 0.68;
        for (let i = 0; i < n; i++) {
          c.save();
          c.rotate(-Math.PI / 2 + (i + 0.5) * a);
          c.fillStyle = Wheel.contrast(palette[colorIdx(i)], this.style.textColor);
          let label = this.labels[i];
          c.font = `700 ${fontSize}px ${this.style.font}`;
          const w = c.measureText(label).width;
          if (w > maxW) {
            // Primero reducimos la letra (hasta 62 %); si aún no cabe, recortamos con "…"
            const fs = Math.max(fontSize * 0.62, fontSize * (maxW / w));
            c.font = `700 ${fs}px ${this.style.font}`;
            if (c.measureText(label).width > maxW) {
              while (label.length > 3 && c.measureText(label + '…').width > maxW) label = label.slice(0, -1);
              label += '…';
            }
          }
          c.fillText(label, r * 0.93, 0);
          c.restore();
        }
      }

      // Volumen: sombra hacia el borde y brillo suave arriba a la izquierda
      const shade = c.createRadialGradient(0, 0, r * 0.2, 0, 0, r);
      shade.addColorStop(0, 'rgba(0,0,0,0)');
      shade.addColorStop(0.8, 'rgba(0,0,0,0)');
      shade.addColorStop(1, 'rgba(0,0,0,.22)');
      c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = shade; c.fill();
      const gloss = c.createLinearGradient(-r, -r, r * 0.4, r * 0.4);
      gloss.addColorStop(0, 'rgba(255,255,255,.16)');
      gloss.addColorStop(0.5, 'rgba(255,255,255,0)');
      c.fillStyle = gloss; c.fill();
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = Math.max(1, S * 0.002);
      c.stroke();

      // Puntos blancos en las divisiones (pocas porciones y sin luces)
      if (!lights && showText && n <= 60) {
        c.fillStyle = '#FFFFFF';
        for (let i = 0; i < n; i++) {
          const ang = -Math.PI / 2 + i * a;
          c.beginPath(); c.arc(Math.cos(ang) * (r - S * 0.006), Math.sin(ang) * (r - S * 0.006), Math.max(1.5, S * 0.004), 0, TAU); c.fill();
        }
      }
      c.restore();
    }

    _buildBulbs(S) {
      if (!this.style.lights) { this.bulbOn = this.bulbOff = null; return; }
      const col = this.style.lightColor || '#FFD54F';
      const size = Math.ceil(this.ringW * 1.5);
      const mk = (on) => {
        const cv = document.createElement('canvas');
        cv.width = cv.height = size;
        const g = cv.getContext('2d');
        const m = size / 2;
        if (on) {
          const glow = g.createRadialGradient(m, m, 0, m, m, m);
          glow.addColorStop(0, '#FFFFFF');
          glow.addColorStop(0.24, col);
          glow.addColorStop(0.5, Wheel.alpha(col, 0.6));
          glow.addColorStop(1, Wheel.alpha(col, 0));
          g.fillStyle = glow; g.fillRect(0, 0, size, size);
        } else {
          g.beginPath(); g.arc(m, m, this.ringW * 0.2, 0, TAU);
          g.fillStyle = Wheel.alpha(Wheel.shade(col, -0.35), 0.75); g.fill();
          g.lineWidth = Math.max(1, size * 0.03); g.strokeStyle = 'rgba(0,0,0,.25)'; g.stroke();
        }
        return cv;
      };
      this.bulbOn = mk(true);
      this.bulbOff = mk(false);
    }

    _drawLights(c, S) {
      if (!this.style.lights || !this.bulbOn) return;
      const R = S / 2;
      const rr = R - this.ringW / 2;
      const b = this.bulbOn.width;
      const ph = this.lightPhase;
      const mode = this.spinning ? 'spin' : this.lightMode;
      for (let i = 0; i < BULBS; i++) {
        let lit;
        if (mode === 'spin') lit = (i + ph) % 3 === 0;
        else if (mode === 'win') lit = ph % 2 === 0 ? true : i % 2 === 0;
        else lit = (i + ph) % 2 === 0;
        const ang = -Math.PI / 2 + (i + 0.5) * (TAU / BULBS);
        c.drawImage(lit ? this.bulbOn : this.bulbOff, R + Math.cos(ang) * rr - b / 2, R + Math.sin(ang) * rr - b / 2);
      }
    }

    static contrast(bg, preferred) {
      const lum = (hex) => {
        const h = hex.replace('#', '');
        if (h.length < 6) return 0.5;
        const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const diff = Math.abs(lum(bg) - lum(preferred));
      if (diff > 0.4) return preferred;
      return lum(bg) > 0.55 ? '#1A1A1A' : '#FFFFFF';
    }

    static rgb(hex) {
      let h = String(hex || '').replace('#', '');
      if (h.length === 3) h = h.split('').map((x) => x + x).join('');
      if (!/^[0-9a-f]{6}/i.test(h)) return [255, 255, 255];
      return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16));
    }
    static alpha(hex, a) { const [r, g, b] = Wheel.rgb(hex); return `rgba(${r},${g},${b},${a})`; }
    static shade(hex, k) {
      const [r, g, b] = Wheel.rgb(hex).map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
      return `rgb(${r},${g},${b})`;
    }

    draw() {
      const S = this.canvas.width;
      const c = this.ctx;
      c.clearRect(0, 0, S, S);
      c.save();
      c.translate(S / 2, S / 2);
      c.rotate(this.rotation);
      c.drawImage(this.off, -S / 2, -S / 2);
      c.restore();
      this._drawLights(c, S);
    }

    /**
     * Gira hasta que la porción `index` quede bajo el puntero.
     * El índice se decide ANTES de girar (aleatorio criptográfico en app.js).
     */
    spinTo(index, durationMs, { onTick, onEnd } = {}) {
      if (this.spinning || !this.labels.length) return;
      this.spinning = true;
      const a = this.sliceAngle;
      const offset = (0.15 + Math.random() * 0.7) * a; // posición aleatoria dentro de la porción (solo visual)
      const targetLocal = index * a + offset;
      const start = this.rotation;
      const turns = Math.max(4, Math.round(durationMs / 1000) + 2);
      const base = this.pointerAngle - targetLocal;
      const delta = ((base - start) % TAU + TAU) % TAU;
      const end = start + delta + turns * TAU;
      const t0 = performance.now();
      let lastIdx = this.indexAt();

      const step = (now) => {
        const t = Math.min(1, (now - t0) / durationMs);
        this.rotation = start + (end - start) * easeOut(t);
        this.lightPhase = Math.floor(now / 70);
        this.draw();
        const idx = this.indexAt();
        if (idx !== lastIdx) { lastIdx = idx; onTick && onTick(idx); }
        if (t < 1) requestAnimationFrame(step);
        else {
          this.rotation = ((this.rotation % TAU) + TAU) % TAU;
          this.spinning = false;
          this.draw();
          onEnd && onEnd(this.indexAt());
        }
      };
      requestAnimationFrame(step);
    }
  }

  global.Wheel = Wheel;
})(window);
