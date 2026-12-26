/* ============================================================
   Kanji Duel — the world behind the duel: one night's journey.
   Pass at sunset -> bridge in the midnight rain -> moonlit bamboo grove -> burning castle -> summit at sunrise.
   Everything that stands still is painted once into spare canvases. These are put together at most
   20 times a second and in every third frame, which is plenty for such slow drifting; the frames in
   between copy the finished picture.
   ============================================================ */
"use strict";
const World = (() => {
  let place = -1, L = null, old = null, since = 0, light = 0, before = 0, flat = null, drawn = 0, copies = 0, built = "";
  let w = 0, h = 0, g0 = 0, V = 0, S = 1;
  const Y = (f) => g0 * (f / 0.82);                 // heights: fractions of a screen whose floor is at 0.82
  const X = (f) => w / 2 + (f - 0.5) * V;           // widths: a narrow screen shows the middle, not a squeezed whole
  const PAD = 40;                                   // painted beyond both edges, so layers may slide

  /* ---- tools ---- */
  function seeded(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
  function noise(seed) {
    const r = seeded(seed), t = Array.from({ length: 257 }, r);
    const at = (x) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f), a = t[i & 255], b = t[(i + 1) & 255]; return a + (b - a) * k; };
    return (x) => (at(x + 40) + at(x * 2.1 + 80) * 0.5 + at(x * 4.3 + 9) * 0.25 + at(x * 9.1 + 5) * 0.12) / 1.87 - 0.5;
  }
  function layer(top, bottom, scale, paint) {
    const c = document.createElement("canvas"), y = Math.floor(top), hh = Math.ceil(bottom) - y, ww = w + PAD * 2;
    c.width = Math.ceil(ww * scale); c.height = Math.ceil(hh * scale);
    const g = c.getContext("2d");
    g.setTransform(scale, 0, 0, scale, PAD * scale, -y * scale);
    paint(g);
    return { c, y, w: ww, h: hh };
  }
  const put = (ctx, l, dx = 0, dy = 0) => ctx.drawImage(l.c, -PAD + dx, l.y + dy, l.w, l.h);
  function vertical(g, y0, y1, stops) {
    const k = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach(([p, c]) => k.addColorStop(p, c));
    return k;
  }
  const inkGrain = seeded(77);
  function grain(g, top, bottom, n) {               // fibres of the printing paper
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? "rgba(255,240,215,0.05)" : "rgba(10,5,20,0.07)";
      g.fillRect(-PAD + inkGrain() * (w + PAD * 2), top + inkGrain() * (bottom - top), 1 + inkGrain() * 5, 1);
    }
  }

  /* a mountain range: colour at the ridge, dissolving into mist at the foot, with brushed folds */
  function range(g, o) {
    const n = noise(o.seed), y = (u) => Y(o.y(u) - n(u * o.freq) * o.amp);
    const line = () => { g.beginPath(); for (let x = -PAD; x <= w + PAD; x += 2) { const u = (x - w / 2) / V + 0.5; if (x === -PAD) g.moveTo(x, y(u)); else g.lineTo(x, y(u)); } };
    g.save();
    line(); g.lineTo(w + PAD, g0 + 2); g.lineTo(-PAD, g0 + 2); g.closePath();
    g.fillStyle = vertical(g, Y(o.top), g0, o.colors); g.fill(); g.clip();
    const r = seeded(o.seed + 5);
    g.lineCap = "round"; g.strokeStyle = o.ink;
    for (let i = 0; i < o.folds; i++) {
      const u = (r() * (w + PAD * 2) - PAD - w / 2) / V + 0.5, d = y(u + 0.004) - y(u - 0.004), side = d > 0 ? 1 : -1;
      const len = Y(0.03 + r() * 0.13), x0 = X(u), y0 = y(u) + r() * Y(0.02);
      g.globalAlpha = 0.05 + r() * 0.16; g.lineWidth = 0.8 + r() * 2.6;
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + side * len * 0.18, y0 + len * 0.5, x0 + side * len * (0.3 + r() * 0.3), y0 + len); g.stroke();
    }
    g.restore();
    if (o.rim) { line(); g.strokeStyle = o.rim; g.lineWidth = 1.4; g.stroke(); }
    return y;
  }
  function cedar(g, x, base, t, r) {
    g.beginPath(); g.moveTo(x, base - t);
    const n = 7;
    for (let i = 1; i <= n; i++) { const k = i / n, a = t * 0.17 * k * (0.8 + r() * 0.4); g.lineTo(x + a, base - t * (1 - k) + t * 0.03); g.lineTo(x + a * 0.55, base - t * (1 - k) - t * 0.01); }
    for (let i = n; i >= 1; i--) { const k = i / n, a = t * 0.17 * k * (0.8 + r() * 0.4); g.lineTo(x - a * 0.55, base - t * (1 - k) - t * 0.01); g.lineTo(x - a, base - t * (1 - k) + t * 0.03); }
    g.closePath(); g.fill();
  }
  /* long mist bands with round ends, as in old prints */
  function kasumi(g, list, color) {
    list.forEach(([u, f, len, thick, a]) => {
      const x = X(u), y = Y(f), l = V * len, t = Y(thick);
      g.fillStyle = vertical(g, y - t / 2, y + t / 2, [[0, `rgba(${color},${a})`], [1, `rgba(${color},${a * 0.25})`]]);
      g.beginPath(); g.moveTo(x - l / 2, y - t / 2); g.lineTo(x + l / 2, y - t / 2);
      g.arc(x + l / 2, y, t / 2, -Math.PI / 2, Math.PI / 2); g.lineTo(x - l / 2, y + t / 2);
      g.arc(x - l / 2, y, t / 2, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fill();
    });
  }
  function clouds(g, o) {                            // a bank of billowing cloud with a lit edge
    const r = seeded(o.seed), n = noise(o.seed), puffs = [];
    for (let x = -PAD - 30; x < w + PAD + 30; x += V * o.step) {
      const u = (x - w / 2) / V + 0.5;
      puffs.push([x + (r() - 0.5) * V * o.step, Y(o.y(u) - n(u * o.freq) * o.amp), Y(o.size * (0.55 + r() * 0.75))]);
    }
    const shape = (dy, body) => { g.beginPath(); puffs.forEach(([x, y, k]) => { g.moveTo(x + k, y + dy); g.arc(x, y + dy, k, 0, Math.PI * 2); }); g.fill();
      if (body) { g.beginPath(); puffs.forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y + dy)); g.lineTo(w + PAD + 60, g0 + 9); g.lineTo(-PAD - 60, g0 + 9); g.closePath(); g.fill(); } };
    g.save(); g.beginPath(); g.rect(-PAD, 0, w + PAD * 2, g0 + 2); g.clip();
    g.fillStyle = o.rim; shape(0, false);
    g.fillStyle = vertical(g, Y(o.top), g0, o.colors); shape(Y(0.006), true);
    g.restore();
  }
  function floor(g, o) {
    const hh = h - g0;
    g.fillStyle = vertical(g, g0, h, o.colors); g.fillRect(-PAD, g0, w + PAD * 2, hh);
    // the light of the sky lies on the ground in front of it
    g.save(); g.translate(w / 2, g0); g.scale(1, Math.min(0.32, hh / (V * 0.5)));
    const k = g.createRadialGradient(0, 0, 0, 0, 0, V * 0.5); k.addColorStop(0, o.glow); k.addColorStop(1, o.glow.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = k; g.fillRect(-w, 0, w * 2, V * 0.5); g.restore();
    const vy = g0 - Y(0.24), r = seeded(o.seed);       // boards or slabs run toward one far point
    g.strokeStyle = "rgba(0,0,0,0.38)"; g.lineWidth = 1.6;
    for (let i = -24; i <= 24; i++) {
      const x0 = w / 2 + (i + 0.5) * V * 0.085, x1 = w / 2 + (x0 - w / 2) * ((h - vy) / (g0 - vy));
      g.beginPath(); g.moveTo(x0, g0); g.lineTo(x1, h); g.stroke();
      if (o.slabs) for (let k = 0; k < 3; k++) {
        const t = Math.pow((k + r()) / 3, 1.5), y = g0 + hh * t, e = V * 0.085 * ((y - vy) / (g0 - vy)), x = w / 2 + (x0 - w / 2) * ((y - vy) / (g0 - vy));
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + e, y); g.stroke();
      }
    }
    if (o.lamps) o.lamps.forEach((k) => { g.save(); g.translate(side(k), g0); g.scale(1, 0.3); g.beginPath(); g.rect(-V, 0, V * 2, V); g.clip(); glow(g, 0, 0, V * 0.16, "255,190,96", 0.5); g.restore(); });
    grain(g, g0, h, 900);
    g.fillStyle = o.edge; g.fillRect(-PAD, g0, w + PAD * 2, 2.5);
  }
  /* sun or moon on its own small canvas, because it moves */
  function disc(radius, core, rim, halo) {
    const R = radius * 2.6, c = document.createElement("canvas");
    c.width = c.height = Math.ceil(R * 2 * S);
    const g = c.getContext("2d"); g.setTransform(S, 0, 0, S, R * S, R * S);
    const k = g.createRadialGradient(0, 0, radius * 0.9, 0, 0, R);
    for (let i = 0; i <= 8; i++) k.addColorStop(i / 8, `rgba(${halo},${0.6 * Math.pow(1 - i / 8, 2.4)})`);
    g.fillStyle = k; g.fillRect(-R, -R, R * 2, R * 2);
    g.fillStyle = vertical(g, -radius, radius, [[0, core], [1, rim]]);
    g.beginPath(); g.arc(0, 0, radius, 0, Math.PI * 2); g.fill();
    return { c, R, r: radius };
  }

  /* ---- the great gate that frames the duel ---- */
  function gate(g) {
    const half = Math.min(w * 0.43, V * 0.43), top = Y(0.265), t = Math.max(10, V * 0.02), cx = w / 2;
    const wood = vertical(g, top, g0, [[0, "#7d1a1e"], [0.55, "#8f2a27"], [1, "#6d2c2c"]]);
    [-1, 1].forEach((s) => {
      const x = cx + s * half;
      g.fillStyle = wood;
      g.beginPath(); g.moveTo(x - s * t * 0.9 - t * 0.5, top); g.lineTo(x - s * t * 0.9 + t * 0.5, top); g.lineTo(x + t * 0.72, g0); g.lineTo(x - t * 0.72, g0); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,190,120,0.28)"; g.beginPath(); g.moveTo(x - s * t * 1.4, top); g.lineTo(x - s * t * 0.72, g0); g.lineTo(x - s * t * 0.5, g0); g.lineTo(x - s * t * 1.15, top); g.fill();
      g.fillStyle = "#1c1420"; g.fillRect(x - t * 0.85, g0 - Y(0.05), t * 1.7, Y(0.05));
    });
    g.fillStyle = "#7d1a1e"; g.fillRect(cx - half - t * 0.6, top + Y(0.055), half * 2 + t * 1.2, t * 0.95);
    const beam = (y, k, over, color) => {
      const e = half + over; g.fillStyle = color;
      g.beginPath(); g.moveTo(cx - e, y - k * 1.1); g.quadraticCurveTo(cx, y + k * 0.75, cx + e, y - k * 1.1);
      g.lineTo(cx + e - k * 0.5, y + k * 0.2); g.quadraticCurveTo(cx, y + k * 1.7, cx - e + k * 0.5, y + k * 0.2); g.closePath(); g.fill();
    };
    beam(top - t * 0.1, t, V * 0.05, "#8f2226"); beam(top - t * 0.95, t, V * 0.065, "#1c1420");
    // straw rope with paper streamers
    g.strokeStyle = "#d8bd84"; g.lineWidth = t * 0.32; g.lineCap = "round";
    const ry = top + Y(0.055) + t * 1.1, sag = Y(0.035), e = half - t * 1.6;
    g.beginPath(); g.moveTo(cx - e, ry); g.quadraticCurveTo(cx, ry + sag * 2, cx + e, ry); g.stroke();
    g.fillStyle = "#f6ead0";
    [-0.72, -0.4, 0.4, 0.72].forEach((k) => {
      const x = cx + e * k, y = ry + sag * (1 - k * k), q = t * 0.42;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + q, y); g.lineTo(x + q, y + q * 1.6); g.lineTo(x + q * 2, y + q * 1.6); g.lineTo(x + q * 2, y + q * 3.4);
      g.lineTo(x + q, y + q * 3.4); g.lineTo(x + q, y + q * 1.9); g.lineTo(x, y + q * 1.9); g.closePath(); g.fill();
    });
  }
  function pine(g, x, base, t, lean, r) {
    g.strokeStyle = g.fillStyle; g.lineCap = "round"; g.lineWidth = t * 0.045;
    g.beginPath(); g.moveTo(x, base); g.bezierCurveTo(x + lean * t * 0.35, base - t * 0.35, x - lean * t * 0.15, base - t * 0.6, x + lean * t * 0.3, base - t); g.stroke();
    const ink = g.fillStyle;
    [[0.30, 1.02, 0.15], [0.10, 0.93, 0.17], [0.44, 0.90, 0.16], [0.20, 0.80, 0.20], [-0.08, 0.73, 0.16], [0.52, 0.72, 0.17], [0.30, 0.62, 0.20], [-0.12, 0.54, 0.15], [0.56, 0.52, 0.15]].forEach(([dx, dy, k]) => {
      const px = x + lean * dx * t, py = base - dy * t, a = k * t, top = [];
      for (let i = 0; i <= 5; i++) top.push([px - a + (i / 5) * 2 * a, py - Math.sin((i / 5) * Math.PI) * a * 0.22, a * (0.17 + 0.1 * Math.sin((i / 5) * Math.PI) + r() * 0.05)]);
      [["rgba(150,200,212,0.5)", 0], [ink, a * 0.035]].forEach(([c, dyy]) => {
        g.fillStyle = c; g.beginPath(); top.forEach(([cx, cy, q]) => { g.moveTo(cx + q, cy + dyy); g.arc(cx, cy + dyy, q, 0, Math.PI * 2); }); g.fill();
      });
      g.beginPath(); g.ellipse(px, py + a * 0.06, a * 1.05, a * 0.13, 0, 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = ink;
  }
  /* a dragon drawn in cloud across the sky of the last duel */
  function skyDragon(g) {
    const N = 150, span = Math.min(V * 0.66, w * 0.72), at = (k) => [w / 2 + (k - 0.55) * span, Y(0.315 + 0.062 * Math.sin(k * 11 + 0.6) * (0.55 + 0.45 * k) - 0.05 * k)];
    const wide = (k) => Y(0.021) * Math.min(1, k * 2.4) * (1 - 0.25 * k) + 0.6, up = [], down = [];
    g.fillStyle = vertical(g, Y(0.2), Y(0.42), [[0, "#ffc4c4"], [1, "#e59a94"]]);
    for (let i = 0; i <= N; i++) {
      const k = i / N, [x, y] = at(k), [x2, y2] = at(k + 0.004), a = Math.atan2(y2 - y, x2 - x) - Math.PI / 2, q = wide(k), fin = i % 5 === 0 ? 1.75 : 1;
      up.push([x + Math.cos(a) * q * fin - (fin > 1 ? q * 0.5 : 0), y + Math.sin(a) * q * fin]); down.push([x - Math.cos(a) * q, y - Math.sin(a) * q]);
    }
    g.beginPath(); up.concat(down.reverse()).forEach(([x, y], i) => g[i ? "lineTo" : "moveTo"](x, y)); g.closePath(); g.fill();
    const [hx, hy] = at(1), [px, py] = at(0.985), m = Math.min(Y(0.03), span * 0.03);
    g.save(); g.translate(hx, hy); g.rotate(Math.atan2(hy - py, hx - px) * 0.6);
    g.beginPath();                                   // head: mane, horns, snout, open jaw
    [[-0.6, -0.7], [-1.9, -1.5], [-0.5, -1.05], [-1.5, -2.3], [0.15, -1.15], [0.7, -0.95], [1.3, -0.55], [2.2, -0.45], [2.5, -0.1], [2.3, 0.15], [1.3, 0.1], [2.0, 0.6], [1.7, 0.8], [0.7, 0.75], [0.1, 1.2], [-0.2, 0.7], [-1.1, 1.3], [-0.7, 0.5]].forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](a * m, b * m));
    g.closePath(); g.fill();
    g.strokeStyle = "#ffcebe"; g.lineWidth = 1.6; g.lineCap = "round";
    g.beginPath(); g.moveTo(2.3 * m, -0.3 * m); g.bezierCurveTo(3.4 * m, -1.4 * m, 3.7 * m, 0.3 * m, 4.8 * m, -0.7 * m); g.moveTo(2.0 * m, 0.5 * m); g.bezierCurveTo(3 * m, 1.3 * m, 3.4 * m, 0.4 * m, 4.3 * m, 1.1 * m); g.stroke();
    g.fillStyle = "#ffe9a8"; g.beginPath(); g.arc(0.95 * m, -0.5 * m, m * 0.13, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function rail(g) {
    const top = g0 - Y(0.092), step = V * 0.145, t = Math.max(4, V * 0.0075);
    g.fillStyle = "#6e2529"; g.fillRect(-PAD, top, w + PAD * 2, t); g.fillRect(-PAD, top + Y(0.042), w + PAD * 2, t * 0.7);
    g.fillStyle = "rgba(190,225,235,0.5)"; g.fillRect(-PAD, top, w + PAD * 2, 1.4);
    for (let i = -5; i <= 5; i++) {
      const x = w / 2 + (i + 0.5) * step; if (x < -PAD || x > w + PAD) continue;
      g.fillStyle = "#5c1f26"; g.fillRect(x - t, top - t * 1.2, t * 2, g0 - top + t * 1.2);
      g.fillStyle = "rgba(190,225,235,0.28)"; g.fillRect(x - t, top - t * 1.2, 1.5, g0 - top);
      g.fillStyle = "#23262f"; g.beginPath(); g.moveTo(x - t * 1.15, top - t); g.quadraticCurveTo(x - t * 1.7, top - t * 3, x, top - t * 4.6); g.quadraticCurveTo(x + t * 1.7, top - t * 3, x + t * 1.15, top - t); g.closePath(); g.fill();
    }
  }

  /* ---- the bamboo grove ---- */
  const side = (k) => w / 2 + k * Math.min(w, V) * 0.5;   // -1 and 1 are the edges of what is seen, also on a narrow screen
  function blades(g, x, y, len, dir, n, r) {         // a fan of long pointed leaves
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = dir + ((i + 0.5) / n - 0.5) * 1.9 + (r() - 0.5) * 0.3, l = len * (0.65 + r() * 0.5), q = l * 0.1, cx = Math.cos(a), cy = Math.sin(a), droop = l * 0.16;
      g.moveTo(x, y); g.quadraticCurveTo(x + cx * l * 0.4 - cy * q, y + cy * l * 0.4 + cx * q, x + cx * l, y + cy * l + droop);
      g.quadraticCurveTo(x + cx * l * 0.4 + cy * q, y + cy * l * 0.4 - cx * q, x, y);
    }
    g.fill();
  }
  /* one stem, joint by joint; the edge toward the moon is lit */
  function bamboo(g, o, x, t, lean, r) {
    const lit = x < w / 2 ? 1 : -1, bend = (r() - 0.5) * t * 2.5, at = (y) => x + lean * (g0 - y) + bend * Math.pow(1 - y / g0, 2), a = t / 2;
    let y = g0 + r() * t * 2, len = t * (4.6 + r() * 1.6);
    for (let i = 0; y > -10; i++) {
      const y2 = y - len, p = at(y), q = at(y2), m = (p + q) / 2, ym = (y + y2) / 2;
      const strip = (k0, k1, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(p + k0 * a * 1.12, y); g.quadraticCurveTo(m + k0 * a * 0.9, ym, q + k0 * a * 1.12, y2); g.lineTo(q + k1 * a * 1.12, y2); g.quadraticCurveTo(m + k1 * a * 0.9, ym, p + k1 * a * 1.12, y); g.closePath(); g.fill(); };
      strip(-1, 1, o.body); strip(-lit, -lit * 0.35, o.shade); strip(lit, lit * 0.68, o.light);
      g.fillStyle = o.joint; g.fillRect(q - a * 1.2, y2 - t * 0.05, a * 2.4, Math.max(1, t * 0.13));
      g.fillStyle = o.light; g.fillRect(q - a * 1.1, y2 + t * 0.09, a * 2.2, Math.max(0.7, t * 0.07));
      if (o.leaf && y2 < g0 * o.leafTo && r() < o.leafy) {
        const d = r() < 0.5 ? -1 : 1, l = t * (3 + r() * 2.5), ex = q + d * l, ey = y2 - l * 0.35;
        g.strokeStyle = g.fillStyle = o.leaf; g.lineWidth = Math.max(0.8, t * 0.09); g.beginPath(); g.moveTo(q, y2); g.quadraticCurveTo(q + d * l * 0.6, y2 - l * 0.45, ex, ey); g.stroke();
        blades(g, ex, ey, t * o.leafSize, Math.PI / 2 - d * 0.55, 6, r); blades(g, (q + ex) / 2, y2 - l * 0.3, t * o.leafSize * 0.8, Math.PI / 2 - d * 0.2, 4, r);
      }
      y = y2; len = Math.min(len * 1.05, t * 8);
    }
  }
  function glow(g, x, y, radius, color, a) {
    const k = g.createRadialGradient(x, y, 0, x, y, radius);
    for (let i = 0; i <= 5; i++) k.addColorStop(i / 5, `rgba(${color},${a * Math.pow(1 - i / 5, 1.8)})`);
    g.fillStyle = k; g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function lantern(g, x, base, t, stone, lit) {      // stone lantern: foot, post, fire box, curved roof, jewel
    const P = (list) => { g.beginPath(); list.forEach(([a, b], i) => g[i ? "lineTo" : "moveTo"](x + a * t, base - b * t)); g.closePath(); g.fill(); };
    glow(g, x, base - t * 0.6, t * 1.15, "255,190,96", 0.5);
    g.fillStyle = stone;
    P([[-0.24, 0], [-0.2, 0.07], [-0.12, 0.1], [0.12, 0.1], [0.2, 0.07], [0.24, 0]]);
    P([[-0.09, 0.09], [-0.07, 0.26], [-0.1, 0.27], [-0.1, 0.31], [-0.07, 0.32], [-0.08, 0.44], [0.08, 0.44], [0.07, 0.32], [0.1, 0.31], [0.1, 0.27], [0.07, 0.26], [0.09, 0.09]]);
    P([[-0.1, 0.42], [-0.22, 0.48], [-0.22, 0.52], [0.22, 0.52], [0.22, 0.48], [0.1, 0.42]]);
    P([[-0.15, 0.51], [-0.15, 0.71], [0.15, 0.71], [0.15, 0.51]]);
    g.beginPath(); g.moveTo(x - 0.34 * t, base - 0.74 * t); g.quadraticCurveTo(x - 0.24 * t, base - 0.69 * t, x, base - 0.69 * t); g.quadraticCurveTo(x + 0.24 * t, base - 0.69 * t, x + 0.34 * t, base - 0.74 * t);
    g.quadraticCurveTo(x + 0.12 * t, base - 0.76 * t, x + 0.05 * t, base - 0.88 * t); g.lineTo(x - 0.05 * t, base - 0.88 * t); g.quadraticCurveTo(x - 0.12 * t, base - 0.76 * t, x - 0.34 * t, base - 0.74 * t); g.fill();
    g.beginPath(); g.moveTo(x - 0.03 * t, base - 0.86 * t); g.quadraticCurveTo(x - 0.1 * t, base - 0.94 * t, x, base - 1.02 * t); g.quadraticCurveTo(x + 0.1 * t, base - 0.94 * t, x + 0.03 * t, base - 0.86 * t); g.fill();
    const s = x < w / 2 ? 1 : -1; g.strokeStyle = lit; g.lineWidth = Math.max(1, t * 0.014); g.lineCap = "round";
    g.beginPath(); g.moveTo(x + s * 0.06 * t, base - 0.87 * t); g.quadraticCurveTo(x + s * 0.13 * t, base - 0.765 * t, x + s * 0.33 * t, base - 0.745 * t); g.moveTo(x + s * 0.21 * t, base - 0.49 * t); g.lineTo(x + s * 0.21 * t, base - 0.515 * t); g.moveTo(x + s * 0.075 * t, base - 0.12 * t); g.lineTo(x + s * 0.065 * t, base - 0.42 * t); g.stroke();
    g.fillStyle = "#ffcf75"; g.fillRect(x - 0.105 * t, base - 0.685 * t, 0.21 * t, 0.145 * t);
    g.fillStyle = "#fff3c4"; g.fillRect(x - 0.05 * t, base - 0.655 * t, 0.1 * t, 0.115 * t);
    g.fillStyle = stone; g.fillRect(x - 0.012 * t, base - 0.69 * t, 0.024 * t, 0.16 * t); g.fillRect(x - 0.11 * t, base - 0.622 * t, 0.22 * t, 0.018 * t);
    glow(g, x, base - t * 0.61, t * 0.42, "255,214,130", 0.4);
  }

  /* ---- the burning castle ---- */
  /* a fire of three tongues in three flat colours; t moves it */
  function fire(g, x, y, s, t, seed) {
    for (let c = 0; c < 3; c++) {
      const k = s * (c === 0 ? 1 : c === 1 ? 0.68 : 0.36);
      g.fillStyle = c === 0 ? "#d8301c" : c === 1 ? "#ff8a24" : "#ffe27a"; g.beginPath();
      for (let i = -1; i < 2; i++) {
        const cx = x + i * k * 0.34, hh = k * (i ? 1.05 + 0.2 * Math.sin(seed * 3 + i) : 1.8) * (1 + 0.14 * Math.sin(t * 5.1 + seed + i * 2)), a = k * (i ? 0.3 : 0.4), tip = cx + k * (0.22 * Math.sin(t * 3.3 + seed * 2 + i * 1.7) + i * 0.12);
        g.moveTo(cx - a, y); g.bezierCurveTo(cx - a * 1.5, y - hh * 0.45, cx + a * 0.3, y - hh * 0.55, tip, y - hh); g.bezierCurveTo(cx + a * 0.75, y - hh * 0.68, cx + a * 1.6, y - hh * 0.35, cx + a, y); g.quadraticCurveTo(cx, y + k * 0.14, cx - a, y);
      }
      g.fill();
    }
  }
  /* a tower on its stone foot: storeys of plaster and windows under sweeping roofs */
  function tower(g, x, base, wide, tall, storeys, foot, r) {
    const f = tall * foot, T = (tall - f) / (storeys + 0.35), half = (i) => wide * (0.37 - 0.25 * (i / Math.max(4, storeys)));
    const stone = vertical(g, base - f, base, [[0, "#2c1326"], [1, "#6a2a2c"]]), top = half(0) * 1.12;
    g.fillStyle = stone; g.beginPath(); g.moveTo(x - wide * 0.5, base); g.quadraticCurveTo(x - top * 1.06, base - f * 0.45, x - top, base - f); g.lineTo(x + top, base - f); g.quadraticCurveTo(x + top * 1.06, base - f * 0.45, x + wide * 0.5, base); g.closePath(); g.fill();
    g.save(); g.clip(); g.strokeStyle = "rgba(255,130,70,0.2)"; g.lineWidth = 1.2;
    for (let i = 0, n = 5; i < n; i++) { const y = base - f * (i / n), q = f / n; g.beginPath(); g.moveTo(x - wide, y); g.lineTo(x + wide, y); for (let a = -wide * 0.55 + r() * q; a < wide * 0.55; a += q * (1.1 + r())) { g.moveTo(x + a, y); g.lineTo(x + a + q * 0.15, y - q); } g.stroke(); }
    g.restore();
    let y = base - f;
    for (let i = 0; i < storeys; i++) {
      const a = half(i), b = i + 1 < storeys ? half(i + 1) : a * 0.62, wall = T * 0.5, roof = T * 0.62, e = a * 1.2 + T * 0.12, ye = y - wall, lift = T * 0.17;
      g.fillStyle = "#3a1730"; g.fillRect(x - a, y - wall - 1, a * 2, wall + 1);
      g.fillStyle = "#170a1c"; g.fillRect(x - a, y - wall * 0.34, a * 2, wall * 0.34);
      const n = Math.max(3, 9 - i * 2 - (storeys < 4 ? 3 : 0)), step = a * 2 / n;
      for (let k = 0; k < n; k++) { g.fillStyle = r() < 0.72 ? (r() < 0.4 ? "#ffe08a" : "#ff9c3a") : "#170a1c"; g.fillRect(x - a + step * (k + 0.24), y - wall * 0.8, step * 0.52, wall * 0.4); g.fillStyle = "#170a1c"; g.fillRect(x - a + step * (k + 0.47), y - wall * 0.8, Math.max(1, step * 0.06), wall * 0.4); }
      const eave = () => { g.moveTo(x - e, ye - lift); g.quadraticCurveTo(x - e * 0.84, ye + T * 0.03, x - e * 0.55, ye + T * 0.03); g.lineTo(x + e * 0.55, ye + T * 0.03); g.quadraticCurveTo(x + e * 0.84, ye + T * 0.03, x + e, ye - lift); };
      g.fillStyle = "#0e0716"; g.beginPath(); eave(); g.quadraticCurveTo(x + b * 1.3, ye - roof * 0.42, x + b, ye - roof); g.lineTo(x - b, ye - roof); g.quadraticCurveTo(x - b * 1.3, ye - roof * 0.42, x - e, ye - lift); g.fill();
      g.strokeStyle = "rgba(255,122,52,0.85)"; g.lineWidth = Math.max(1, T * 0.035); g.beginPath(); eave(); g.stroke();
      const q = a * (i % 2 ? 0.42 : 0.56);
      if (storeys > 3 && i < storeys - 1) for (const c of i % 2 ? [0] : [-0.52, 0.52]) {     // gables
        const gx = x + a * c, gw = i % 2 ? q : q * 0.62, gh = roof * 0.86;
        const tri = (k) => { g.beginPath(); g.moveTo(gx - gw * k, ye - lift * 0.1); g.quadraticCurveTo(gx - gw * 0.36 * k, ye - gh * 0.38 * k, gx, ye - gh * k); g.quadraticCurveTo(gx + gw * 0.36 * k, ye - gh * 0.38 * k, gx + gw * k, ye - lift * 0.1); g.closePath(); };
        g.fillStyle = "#0e0716"; tri(1.12); g.fill(); g.strokeStyle = "rgba(255,122,52,0.6)"; g.lineWidth = Math.max(0.8, T * 0.022); g.stroke(); g.fillStyle = "#4a1a30"; tri(0.62); g.fill();
      }
      y = ye - roof * (i + 1 < storeys ? 0.94 : 1);
      if (i + 1 === storeys) {                       // ridge with its two golden fish
        const z = T * 0.13; g.fillStyle = "#0e0716"; g.beginPath(); g.moveTo(x - b, y + z * 1.5); g.quadraticCurveTo(x, y - z * 0.2, x + b, y + z * 1.5); g.lineTo(x + b * 1.06, y - z * 0.7); g.quadraticCurveTo(x, y - z * 0.1, x - b * 1.06, y - z * 0.7); g.closePath(); g.fill(); g.fillRect(x - b, y, b * 2, z * 1.6);
        g.fillStyle = "#e8963a"; [-1, 1].forEach((d) => { const px = x + d * b * 0.94; g.beginPath(); g.moveTo(px - d * z * 1.1, y - z * 0.2); g.quadraticCurveTo(px + d * z * 0.9, y - z * 0.3, px + d * z * 0.5, y - z * 1.8); g.lineTo(px + d * z * 1.3, y - z * 2.9); g.lineTo(px + d * z * 0.1, y - z * 2.5); g.lineTo(px - d * z * 0.9, y - z * 2.8); g.quadraticCurveTo(px - d * z * 0.1, y - z * 1.2, px - d * z * 1.1, y - z * 0.2); g.fill(); });
      }
    }
  }
  const KEEP = () => [w / 2, Y(0.70), V * 0.44, Y(0.50)];        // middle, foot, width and height of the great keep
  const FIRES = [[-0.33, 0.33, 0.085, 1], [-0.24, 0.30, 0.06, 4], [0.36, 0.36, 0.07, 2.2], [0.25, 0.54, 0.075, 5], [-0.20, 0.72, 0.055, 3.1], [0.12, 0.90, 0.05, 0.4]];   // on the keep: x, height, size, seed
  function smoke(g) {                                // two heavy plumes, lit from below
    [[-1, 0.09, 61], [1, 0.1, 83]].forEach(([d, from, seed]) => {
      const r = seeded(seed), puffs = [];
      for (let i = 0; i < 40; i++) { const k = i / 39; puffs.push([X(0.5 + d * (from + 0.42 * Math.pow(k, 1.25)) + (r() - 0.5) * 0.035), Y(0.46 - 0.26 * Math.pow(k, 0.7) + (r() - 0.5) * 0.04), Y(0.026 + 0.045 * k * (0.6 + r() * 0.7))]); }
      const all = (dy, c) => { g.fillStyle = c; g.beginPath(); puffs.forEach(([x, y, k]) => { g.moveTo(x + k, y + dy); g.arc(x, y + dy, k, 0, Math.PI * 2); }); g.fill(); };
      all(Y(0.006), vertical(g, Y(0.12), Y(0.5), [[0, "#5a1626"], [1, "#ff7a3a"]])); all(0, vertical(g, Y(0.12), Y(0.5), [[0, "#12081a"], [0.6, "#2c0f22"], [1, "#5c1a24"]]));
    });
  }
  function stake(g, x, base, len, a, t) {            // sharpened trunk, lit by the fire on one side
    g.save(); g.translate(x, base); g.rotate(a); g.fillStyle = "#0d0612";
    g.beginPath(); g.moveTo(-t, 4); g.lineTo(-t * 0.8, -len + t * 3.2); g.lineTo(0, -len); g.lineTo(t * 0.8, -len + t * 3.2); g.lineTo(t, 4); g.closePath(); g.fill();
    const d = x < w / 2 ? 1 : -1; g.fillStyle = "rgba(255,120,52,0.75)"; g.beginPath(); g.moveTo(d * t, 0); g.lineTo(d * t * 0.8, -len + t * 3.2); g.lineTo(0, -len); g.lineTo(d * t * 0.45, -len + t * 3.4); g.lineTo(d * t * 0.62, 0); g.closePath(); g.fill();
    g.restore();
  }

  /* ---- the five places ---- */
  const slope = (inner, outer, p) => (u) => outer + (inner - outer) * Math.pow(Math.max(0, 1 - Math.abs(u - 0.5) * 2), p);   // low in the middle, high at the sides
  const PLACES = [
    { // 1. mountain pass, autumn sunset
      sky: [[0, "#14162c"], [0.2, "#2a2447"], [0.42, "#7d3350"], [0.6, "#d4683c"], [0.76, "#f2b45f"], [1, "#fbe2a8"]],
      disc: () => disc(Math.min(w, Y(1)) * 0.165, "#fff3cf", "#ffc766", "255,196,110"), from: 0.40, to: 0.50,
      paint: () => [
        [layer(Y(0.3), g0, S, (g) => range(g, { seed: 11, y: (u) => 0.60 - 0.13 * Math.exp(-Math.pow((u - 0.47) / 0.13, 2)), freq: 7, amp: 0.05, top: 0.45, folds: 90, ink: "#7a3040",
          colors: [[0, "#b0556a"], [0.5, "#e39a6a"], [1, "#fbdca0"]] })), 0.25],
        [layer(Y(0.1), g0, S, (g) => { const r = seeded(4), y = range(g, { seed: 23, y: slope(0.80, 0.34, 1.05), freq: 6, amp: 0.10, top: 0.3, folds: 260, ink: "#3b1534",
          colors: [[0, "#6a2c50"], [0.45, "#b9605a"], [0.85, "#f0b377"], [1, "#fbd79c"]] });
          g.fillStyle = "#5d2648"; for (let i = 0; i < 46; i++) { const u = r(), e = Math.abs(u - 0.5) * 2; if (e > 0.45) cedar(g, X(u), y(u) + 4, Y(0.03 + r() * 0.035), r); } }), 0.5],
        [layer(Y(0.0), g0, S, (g) => { const r = seeded(9), y = range(g, { seed: 41, y: slope(1.75, 0.34, 0.8), freq: 5, amp: 0.10, top: 0.3, folds: 160, ink: "#0d0718",
          colors: [[0, "#2a1434"], [0.6, "#43203f"], [1, "#6d3546"]] });
          g.fillStyle = "#2a1434"; for (let i = 0; i < 70; i++) { const u = r(), e = Math.abs(u - 0.5) * 2; if (e > 0.76) cedar(g, X(u), y(u) + 6, Y(0.06 + r() * 0.08), r); } }), 0.8],
        [layer(Y(0.15), g0, S, gate), 1],
      ],
      mist: "255,226,170", bands: [[0.33, 0.455, 0.26, 0.016, 0.75], [0.66, 0.485, 0.3, 0.014, 0.6], [0.52, 0.425, 0.13, 0.010, 0.5]],
      floor: { colors: [[0, "#5a3a34"], [0.35, "#33222a"], [1, "#150e16"]], glow: "rgba(255,186,100,0.42)", edge: "rgba(255,214,140,0.6)", slabs: true, seed: 3 },
      weather: "leaf",
    },
    { // 2. bridge, midnight rain; the clouds open as the wanderer falls
      sky: [[0, "#070a17"], [0.25, "#0f1c33"], [0.5, "#21455c"], [0.72, "#4f8291"], [1, "#a5c7c4"]],
      disc: () => disc(Math.min(w, Y(1)) * 0.15, "#fbf6df", "#cfe3df", "170,215,225"), from: 0.40, to: 0.32,
      paint: () => [
        [layer(Y(0.3), g0, S, (g) => range(g, { seed: 19, y: (u) => 0.55 - 0.05 * Math.sin(u * 7), freq: 5, amp: 0.09, top: 0.45, folds: 100, ink: "#123243",
          colors: [[0, "#2f5a6c"], [0.55, "#6f9fa8"], [1, "#a9cbc7"]] })), 0.25],
        [layer(Y(0.1), g0, S, (g) => { // river between two banks
          const r = seeded(31), y = range(g, { seed: 57, y: slope(0.86, 0.50, 0.75), freq: 5, amp: 0.05, top: 0.42, folds: 120, ink: "#081c2a", colors: [[0, "#183848"], [0.6, "#4a7885"], [1, "#8fb5b5"]] });
          g.fillStyle = "#15323f"; for (let i = 0; i < 60; i++) { const u = r(), e = Math.abs(u - 0.5) * 2; if (e > 0.55) cedar(g, X(u), y(u) + 4, Y(0.04 + r() * 0.05), r); }
          g.fillStyle = "rgba(20,50,64,0.16)"; for (let i = 0; i < 90; i++) { const k = r(); g.fillRect(X(0.12 + r() * 0.76), Y(0.665 + k * 0.15), V * (0.01 + k * 0.05), 1 + k * 1.6); } }), 0.5],
        [layer(Y(0.05), g0, S, (g) => { const r = seeded(8); g.fillStyle = "#0b1a27"; const e = Math.min(w * 0.5, V * 0.5), t = Math.min(Y(0.56), w * 0.4);
          pine(g, w / 2 - e * 0.99, g0, t, 0.62, r); pine(g, w / 2 + e * 1.02, g0, t * 0.84, -0.6, r); }), 0.8],
        [layer(Y(0.6), g0, S, rail), 1],
      ],
      mist: "190,220,220", bands: [[0.38, 0.37, 0.3, 0.030, 0.42], [0.62, 0.42, 0.34, 0.026, 0.45], [0.5, 0.325, 0.2, 0.018, 0.3]],
      floor: { colors: [[0, "#33424d"], [0.35, "#1a2530"], [1, "#0a0f17"]], glow: "rgba(170,220,230,0.40)", edge: "rgba(205,235,240,0.65)", seed: 6 },
      weather: "rain",
    },
    { // 3. bamboo grove under the moon; it climbs above the haze with every blow
      sky: [[0, "#070a20"], [0.22, "#0b2138"], [0.45, "#0f4a4c"], [0.7, "#3c8f74"], [1, "#bfe6b0"]],
      disc: () => disc(Math.min(w, Y(1)) * 0.185, "#fffbe0", "#d9efc0", "165,235,190"), from: 0.47, to: 0.29,
      paint: () => [
        [layer(0, g0, Math.min(S, 1), (g) => { const r = seeded(17), o = { body: vertical(g, 0, g0, [[0, "#124246"], [0.5, "#2f7a69"], [1, "#a5d6a4"]]), shade: "rgba(8,50,56,0.28)", light: "rgba(215,250,205,0.35)", joint: "rgba(8,50,56,0.45)", leaf: "rgba(24,86,80,0.75)", leafTo: 0.42, leafy: 0.35, leafSize: 4.5 };
          for (let i = 0; i < 46; i++) { const u = (i + r()) / 46, e = Math.abs(u - 0.5) * 2; if (e > 0.32 || i % 5 === 0) bamboo(g, o, X(u), V * (0.0055 + r() * 0.0045), (r() - 0.5) * 0.14, r); } }), 0.2],
        [layer(0, g0, S, (g) => { const r = seeded(23);
          range(g, { seed: 37, y: slope(0.80, 0.69, 1), freq: 8, amp: 0.035, top: 0.64, folds: 60, ink: "#1c5a4c", colors: [[0, "#2f7a62"], [1, "#a9d9a6"]] });
          const o = { body: vertical(g, 0, g0, [[0, "#0b2c36"], [0.55, "#17564f"], [1, "#4d9478"]]), shade: "rgba(4,24,34,0.4)", light: "rgba(200,248,200,0.42)", joint: "rgba(4,24,34,0.6)", leaf: "#0e3a3e", leafTo: 0.45, leafy: 0.5, leafSize: 4.6 };
          for (let i = 0; i < 34; i++) { const u = (i + r()) / 34, e = Math.abs(u - 0.5) * 2; if (e > 0.42 + r() * 0.2) bamboo(g, o, X(u), V * (0.010 + r() * 0.006), (u < 0.5 ? 1 : -1) * r() * 0.09, r); }
          lantern(g, X(0.392), g0 - Y(0.012), Y(0.12), "#2c6457", "rgba(220,250,210,0.5)"); lantern(g, X(0.613), g0 - Y(0.012), Y(0.12), "#2c6457", "rgba(220,250,210,0.5)");
          g.fillStyle = "#2c6457"; for (let i = 0; i < 12; i++) blades(g, X((i % 2 ? 0.392 : 0.613) + (r() - 0.5) * 0.07), g0 - Y(0.008), Y(0.014 + r() * 0.014), -Math.PI / 2, 5, r); }), 0.45],
        [layer(0, g0, S, (g) => { const r = seeded(5), o = { body: vertical(g, 0, g0, [[0, "#071a26"], [0.6, "#0f3c3c"], [1, "#22594c"]]), shade: "rgba(2,10,20,0.45)", light: "rgba(190,245,195,0.5)", joint: "#04141c", leaf: "#08242c", leafTo: 0.5, leafy: 0.6, leafSize: 4.6 };
          [-0.97, -0.84, -0.73, 0.76, 0.88, 1.01].forEach((k) => bamboo(g, o, side(k), V * (0.016 + r() * 0.005), -Math.sign(k) * (r() * 0.1 - 0.02), r)); }), 0.75],
        [layer(0, g0, S, (g) => { const r = seeded(12), o = { body: vertical(g, 0, g0, [[0, "#040d18"], [1, "#0b2a2c"]]), shade: "rgba(0,4,10,0.5)", light: "rgba(175,240,185,0.55)", joint: "#020a10", leaf: "#051820", leafTo: 0.5, leafy: 0.7, leafSize: 3.6 };
          bamboo(g, o, side(-1.02), V * 0.032, 0.05, r); bamboo(g, o, side(0.985), V * 0.03, -0.03, r);
          lantern(g, side(-0.85), g0, Y(0.21), "#0c2529", "rgba(195,245,200,0.7)"); lantern(g, side(0.88), g0, Y(0.19), "#0c2529", "rgba(195,245,200,0.7)");
          g.fillStyle = "#051820"; for (let i = 0; i < 26; i++) { const d = i % 2 ? 1 : -1; blades(g, side(d * (0.74 + r() * 0.3)), g0 + 3, Y(0.03 + r() * 0.03), -Math.PI / 2, 6, r); }
          for (let i = 0; i < 26; i++) { const d = i % 2 ? 1 : -1, k = r(); blades(g, side(d * (1.02 - k * 0.5)), Y(0.10 + (1 - k) * 0.13 * r()), Y(0.10), Math.PI / 2 + d * 0.5, 6, r); } }), 1],
      ],
      mist: "196,236,190", bands: [[0.30, 0.50, 0.30, 0.018, 0.36], [0.70, 0.46, 0.28, 0.016, 0.32], [0.5, 0.535, 0.34, 0.018, 0.34]],
      floor: { colors: [[0, "#37564a"], [0.35, "#1a2f30"], [1, "#080e17"]], glow: "rgba(190,245,190,0.36)", edge: "rgba(214,250,205,0.6)", slabs: true, seed: 21, lamps: [-0.85, 0.88] },
      weather: "firefly", spot: ["250,255,205", "176,240,84"],
    },
    { // 4. the castle burns; a blood-red moon climbs out of the smoke
      sky: [[0, "#07040f"], [0.25, "#1b0826"], [0.48, "#520d2a"], [0.68, "#a8242a"], [0.86, "#ec6a34"], [1, "#ffae62"]],
      disc: () => disc(Math.min(w, Y(1)) * 0.22, "#ff4a3a", "#b3142a", "235,45,50"), from: 0.45, to: 0.33, under: 0.35,
      paint: () => [
        [layer(Y(0.3), g0, Math.min(S, 1), (g) => { const r = seeded(33);
          for (let i = 0; i < 13; i++) { const u = (i + r() * 0.8) / 13; if (Math.abs(u - 0.5) > 0.16) fire(g, X(u), Y(0.70), Y(0.028 + r() * 0.03), 0, i); }
          range(g, { seed: 91, y: () => 0.685, freq: 5, amp: 0.03, top: 0.65, folds: 0, ink: "#000", colors: [[0, "#7a1c2a"], [1, "#e87a48"]] });
          g.fillStyle = "#7a1c2a"; for (let i = 0; i < 26; i++) { const x = X(r()), y = Y(0.70), a = V * (0.014 + r() * 0.016); g.beginPath(); g.moveTo(x - a * 1.3, y - a * 0.5); g.quadraticCurveTo(x - a * 0.4, y - a * 0.7, x, y - a * 1.4); g.quadraticCurveTo(x + a * 0.4, y - a * 0.7, x + a * 1.3, y - a * 0.5); g.lineTo(x + a, y); g.lineTo(x - a, y); g.fill(); } }), 0.2],
        [layer(Y(0.08), g0, S, (g) => { const [x, y, a, t] = KEEP();
          g.fillStyle = vertical(g, Y(0.66), g0, [[0, "#4a1a2a"], [1, "#d86a42"]]); g.beginPath(); g.moveTo(X(0.18), g0); g.quadraticCurveTo(X(0.3), Y(0.70), X(0.36), Y(0.69)); g.lineTo(X(0.64), Y(0.69)); g.quadraticCurveTo(X(0.7), Y(0.70), X(0.82), g0); g.fill();
          tower(g, x, y, a, t, 5, 0.2, seeded(6)); }), 0.35],
        [layer(Y(0.1), g0, S, (g) => { const r = seeded(15);
          [[-1, -0.93, 0.30, 2], [1, 0.95, 0.36, 3]].forEach(([d, k, t, n]) => {
            for (let i = 0; i < 5; i++) fire(g, side(d * (0.75 + i * 0.07)), Y(0.71), Y(0.035 + r() * 0.035), 0, i + d);
            tower(g, side(k), g0, Y(t) * 0.62, Y(t), n, 0.3, r);
            const x0 = side(d * 0.69), x1 = d < 0 ? -PAD : w + PAD, y = Y(0.70);          // the outer wall with its tiled cap and loopholes
            g.fillStyle = vertical(g, y, g0, [[0, "#4a1b2c"], [1, "#94403a"]]); g.fillRect(Math.min(x0, x1), y, Math.abs(x1 - x0), g0 - y);
            g.fillStyle = "#1a0a1a"; g.fillRect(Math.min(x0, x1), Y(0.785), Math.abs(x1 - x0), g0 - Y(0.785));
            for (let i = 0; i < 9; i++) { const x = side(d * (0.73 + i * 0.045)); g.beginPath(); if (i % 2) g.arc(x, Y(0.745), Y(0.006), 0, 7); else g.rect(x - Y(0.004), Y(0.735), Y(0.008), Y(0.02)); g.fill(); }
            g.fillStyle = "#0e0716"; g.beginPath(); g.moveTo(x0 - d * Y(0.018), y); g.lineTo(x0, y - Y(0.022)); g.lineTo(x1, y - Y(0.022)); g.lineTo(x1, y); g.fill();
            g.fillStyle = "rgba(255,130,60,0.85)"; g.fillRect(Math.min(x0 - d * Y(0.018), x1), y - 1, Math.abs(x1 - x0) + Y(0.018), 1.8);
          }); }), 0.65],
        [layer(Y(0.4), g0, S, (g) => { const r = seeded(44), t = Math.max(3, Y(0.0085));
          [-1, 1].forEach((d) => {                       // a barrier of crossed stakes
            g.fillStyle = "#0d0612"; g.fillRect(Math.min(side(d * 0.77), side(d * 1.3)), g0 - Y(0.062), Math.abs(side(0.53) - side(0)), t * 1.7);
            for (let i = 0; i < 3; i++) { const x = side(d * (0.82 + i * 0.12)), l = Y(0.15 + i * 0.02 + r() * 0.03); stake(g, x + d * Y(0.034), g0, l, -d * (0.44 + r() * 0.1), t); stake(g, x - d * Y(0.034), g0, l * 0.92, d * (0.44 + r() * 0.1), t); } }); }), 1],
      ],
      mist: "255,166,108", smoke: "34,10,28", bands: [[0.26, 0.43, 0.30, 0.022, 0.62], [0.76, 0.475, 0.32, 0.020, 0.55], [0.6, 0.38, 0.2, 0.014, 0.5]],
      floor: { colors: [[0, "#5c2826"], [0.35, "#2a131c"], [1, "#0c0710"]], glow: "rgba(255,120,60,0.42)", edge: "rgba(255,180,104,0.75)", slabs: true, seed: 27 },
      weather: "ember", spot: ["255,226,150", "255,104,34"], far: smoke, veil: 0.9, fires: FIRES,
    },
    { // 5. summit above the clouds; the sun rises with every blow that lands
      sky: [[0, "#120f33"], [0.2, "#2d1c55"], [0.42, "#7d3273"], [0.6, "#dc5f6e"], [0.76, "#fba877"], [1, "#ffe6b5"]],
      disc: () => disc(Math.min(w, Y(1)) * 0.20, "#ff5a3c", "#ffc061", "255,150,95"), from: 0.62, to: 0.36,
      paint: () => [
        [layer(Y(0.3), g0, S, (g) => { range(g, { seed: 71, y: (u) => 0.72 - 0.22 * Math.exp(-Math.pow((u - 0.16) / 0.07, 2)) - 0.17 * Math.exp(-Math.pow((u - 0.86) / 0.06, 2)), freq: 9, amp: 0.05, top: 0.45, folds: 140, ink: "#3a1648",
          colors: [[0, "#7a3a78"], [0.5, "#d57c86"], [1, "#ffd3a6"]], rim: "rgba(255,225,190,0.7)" }); }), 0.2],
        [layer(Y(0.4), g0, S, (g) => clouds(g, { seed: 13, y: () => 0.665, freq: 5, amp: 0.05, size: 0.032, step: 0.028, top: 0.61, rim: "#fff0cf", colors: [[0, "#f3a08c"], [0.45, "#f9c49c"], [1, "#ffe0b4"]] })), 0.45],
        [layer(Y(0.4), g0, S, (g) => clouds(g, { seed: 29, y: slope(0.80, 0.70, 1), freq: 4, amp: 0.05, size: 0.045, step: 0.04, top: 0.66, rim: "#fff6de", colors: [[0, "#e58d92"], [0.5, "#f7bfa6"], [1, "#ffe3c0"]] })), 0.75],
        [layer(Y(0.2), g0, S, (g) => range(g, { seed: 88, y: slope(1.16, 0.56, 0.72), freq: 13, amp: 0.13, top: 0.5, folds: 150, ink: "#090512", colors: [[0, "#2b1a44"], [1, "#4b2a52"]], rim: "rgba(255,236,214,0.9)" })), 1],
      ],
      mist: "255,214,190", bands: [[0.3, 0.50, 0.24, 0.014, 0.6], [0.7, 0.465, 0.22, 0.012, 0.5], [0.55, 0.535, 0.3, 0.014, 0.5]],
      floor: { colors: [[0, "#6b5268"], [0.25, "#3a2a45"], [1, "#150f20"]], glow: "rgba(255,170,130,0.45)", edge: "rgba(255,240,222,0.85)", slabs: true, seed: 12 },
      weather: "snow", banners: true, far: skyDragon,
    },
  ];

  /* Safari frees a canvas late, and an iPad has little room for them: empty the old ones by hand. */
  function release() {
    if (L) [L.sky, L.disc, L.far, L.bands, L.top, L.floor, L.spot, ...L.planes.map(([l]) => l)].forEach((l) => { if (l) l.c.width = l.c.height = 0; });
    L = null;
  }
  function build() {
    release();
    const p = PLACES[place];
    V = Math.max(w, g0 * 1.35); S = Math.min(DPR, 1.5);   // 1.5 is sharp enough for scenery and saves memory
    const planes = p.paint(), g = planes[1][0].c.getContext("2d");
    // light haze behind the fighters: whatever stands in front of it stands out
    g.fillStyle = vertical(g, Y(0.5), g0, [[0, `rgba(${p.mist},0)`], [0.6, `rgba(${p.mist},0.34)`], [1, `rgba(${p.mist},0.5)`]]); g.fillRect(-PAD, Y(0.5), w + PAD * 2, g0);
    L = {
      p,
      sky: layer(0, g0 + 2, 1, (g) => { g.fillStyle = vertical(g, 0, g0, p.sky); g.fillRect(-PAD, 0, w + PAD * 2, g0 + 2); grain(g, 0, g0, 2600); }),
      disc: p.disc(), planes,
      far: p.far ? layer(Y(0.12), Y(0.5), S, p.far) : null,
      bands: layer(Y(0.25), Y(0.6), S, (g) => kasumi(g, p.bands, p.smoke || p.mist)),
      // the dark band of old prints along the top edge; it also keeps the names readable
      top: layer(0, 120, 0.5, (g) => { g.fillStyle = vertical(g, 0, 120, [[0, "rgba(9,8,22,0.72)"], [0.55, "rgba(9,8,22,0.6)"], [1, "rgba(9,8,22,0)"]]); g.fillRect(-PAD, 0, w + PAD * 2, 120); }),
      floor: layer(g0, h, S, (g) => floor(g, p.floor)),
      spot: p.spot ? spot(...p.spot) : null,
    };
  }
  function spot(core, halo) {                         // one soft light, drawn many times
    const c = document.createElement("canvas"); c.width = c.height = 48;
    const g = c.getContext("2d"); glow(g, 24, 24, 24, halo, 0.75); glow(g, 24, 24, 9, core, 1); g.fillStyle = `rgb(${core})`; g.beginPath(); g.arc(24, 24, 3.4, 0, Math.PI * 2); g.fill();
    return { c };
  }
  function banner(ctx, x, t, side) {                 // tattered war banner on a pole
    const top = Y(0.34), len = Y(0.33), bw = V * 0.045;
    ctx.fillStyle = "#1a1026"; ctx.fillRect(x - 2.5, top - Y(0.03), 5, g0 - top + Y(0.03));
    ctx.beginPath();
    const at = (k) => Math.sin(t * 1.7 + k * 4 + side) * bw * 0.16 * k;
    for (let i = 0; i <= 8; i++) ctx.lineTo(x + side * 2 + at(i / 8) * 0.3, top + len * (i / 8));
    ctx.lineTo(x + side * bw * 0.5 + at(1), top + len * 0.9);
    for (let i = 8; i >= 0; i--) ctx.lineTo(x + side * bw + at(i / 8), top + len * (i / 8) * (i === 8 ? 1.04 : 1));
    ctx.closePath(); ctx.fillStyle = "#4b1734"; ctx.fill();
    ctx.fillStyle = "#e0a93a"; ctx.fillRect(x + (side < 0 ? -bw : 0), top - 3, bw, 4);
    ctx.beginPath(); ctx.arc(x + side * bw * 0.5 + at(0.3), top + len * 0.3, bw * 0.24, 0, Math.PI * 2); ctx.fill();
  }

  function back(ctx, time) {
    const want = G.enemyIndex, key = `${want}|${W}|${H}|${GROUND}|${DPR}`;
    if (key !== built) {
      const moved = place !== want && L && !calm();
      if (moved) {                                   // keep one flat picture of the old place to fade from, without the fighters
        old = old || document.createElement("canvas"); old.width = W; old.height = H;
        old.getContext("2d").drawImage(flat, 0, 0, W, H); since = time;
      } else since = time - 9;
      place = want; w = W; h = H; g0 = GROUND; built = key; light = 0;
      build();
      flat = flat || document.createElement("canvas"); flat.width = Math.round(w * S); flat.height = Math.round(h * S);
      drawn = -1;
    }
    const age = clamp((time - since) / 1.8, 0, 1);
    if (drawn < 0 || time < drawn || (copies >= 2 && time - drawn > 0.045)) { const g = flat.getContext("2d"); g.setTransform(S, 0, 0, S, 0, 0); compose(g, time, age); drawn = time; copies = 0; } else copies++;
    ctx.drawImage(flat, 0, 0, w, h);
    if (age < 1) { ctx.globalAlpha = 1 - easeInOut(age); ctx.drawImage(old, 0, 0, w, h); ctx.globalAlpha = 1; }
    else if (old) { old.width = old.height = 0; old = null; }
  }
  function compose(ctx, time, age) {
    const still = calm(), t = still ? 0 : time, p = L.p;
    const goal = G.scene === "title" || !G.enemyMaxHits ? 0 : 1 - G.enemyHits / G.enemyMaxHits;
    light = still ? goal : light + (goal - light) * (1 - Math.exp(-1.2 * clamp(time - before, 0, 0.5)));
    before = time;
    const come = (1 - easeOut(age)) * PAD * 0.8, sway = Math.sin(t * 0.13) * 7;

    put(ctx, L.sky);
    const d = L.disc, dy = Math.max(Y(p.from + (p.to - p.from) * light), Math.min(100, g0 * 0.15) + d.r * (p.under || 1));
    ctx.drawImage(d.c, w / 2 - d.R, dy - d.R, d.R * 2, d.R * 2);
    if (L.far) { ctx.globalAlpha = p.veil || 0.36; put(ctx, L.far, sway * 1.6, Math.sin(t * 0.35) * 4); ctx.globalAlpha = 1; }
    put(ctx, L.bands, clamp(Math.sin(t * 0.05) * 30 + come * 0.2, -PAD, PAD));
    L.planes.forEach(([l, depth], i) => {
      if (i === L.planes.length - 1) { if (p.weather === "rain") glitter(ctx, t, d.r); if (p.banners) { const e = Math.min(w * 0.46, V * 0.46); banner(ctx, w / 2 - e, t, 1); banner(ctx, w / 2 + e, t, -1); } }
      const dx = depth === 1 ? 0 : sway * depth + come * depth;
      put(ctx, l, dx);
      if (i === 1 && p.fires) blaze(ctx, t, dx, p.fires);
    });
    put(ctx, L.top);
    put(ctx, L.floor);
  }
  function glitter(ctx, t, r) {                      // the moon on the river
    ctx.fillStyle = "rgba(250,250,230,0.5)";
    for (let i = 0; i < 13; i++) { const y = Y(0.665 + i * 0.0115), a = r * (0.35 + i * 0.09) * (0.75 + 0.25 * Math.sin(t * 1.3 + i * 2.1)); ctx.fillRect(w / 2 - a + Math.sin(t + i * 1.7) * 5, y, a * 2, 1.6); }
  }

  function blaze(ctx, t, dx, list) {                 // the keep burns higher as its lord falls
    const a = V * 0.44, y = Y(0.70), tall = Y(0.50);
    for (let i = 0; i < list.length; i++) { const f = list[i]; fire(ctx, w / 2 + f[0] * a + dx, y - f[1] * tall, f[2] * a * (0.85 + 0.45 * light), t, f[3]); }
  }

  /* ---- weather, in front of the fighters: one fixed pool, no new objects ---- */
  function front(ctx, list, time) {
    const kind = L.p.weather;
    if (kind === "rain") {
      if (calm()) return;
      const n = Math.round(list.length * (1 - light * 0.75));
      ctx.strokeStyle = "rgba(205,230,240,0.34)"; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {      // each drop of the pool stands for three
        const q = list[i], v = 620 + q.s * 40, y = ((q.y * 7 + k * h * 0.41 + time * v) % (h + 60)) - 40, x = (q.x * 3.7 + k * w * 0.37 - y * 0.16 + w * 2) % (w + 40);
        ctx.moveTo(x, y); ctx.lineTo(x - q.s * 0.42, y + q.s * 2.6);
      }
      ctx.stroke();
      ctx.strokeStyle = "rgba(210,235,245,0.4)"; ctx.lineWidth = 1;
      for (let i = 0; i < n; i += 2) {                               // rings on the wet boards
        const q = list[i], a = (time * 1.4 + q.phase) % 1, near = (q.s - 6) / 7, y = g0 + 8 + (h - g0 - 12) * near;
        ctx.globalAlpha = (1 - a) * 0.7; ctx.beginPath(); ctx.ellipse((q.x * 5.3 + Math.floor(time * 1.4 + q.phase) * 137) % w, y, 3 + a * 11, 1 + a * 3, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1; return;
    }
    if (kind === "firefly" || kind === "ember") {    // both keep to the time and to what is fixed in the pool; with calm() they stand still
      const t = calm() ? 0 : time, c = L.spot.c, fly = kind === "firefly", big = Math.max(1, g0 / 672);
      for (let i = 0; i < list.length; i++) {
        const q = list[i], a = (q.phase * 15.9) % 1, b = (q.s * 23.7) % 1;
        if (fly) {
          const blink = 0.5 + 0.5 * Math.sin(t * (0.9 + b * 0.6) + q.phase * 5), r = q.s * 2 * big;
          ctx.globalAlpha = 0.08 + 0.92 * blink * blink;
          ctx.drawImage(c, a * w + Math.sin(t * 0.31 + q.phase) * 38 + Math.sin(t * 0.17 + b * 9) * 52 - r, Y(0.3) + b * (h * 0.96 - Y(0.3)) + Math.sin(t * 0.43 + q.phase * 2) * 24 - r, r * 2, r * 2);
        } else for (let k = 0; k < 1 + i % 2; k++) {   // every other spark of the pool stands for two
          const up = (t * (0.07 + b * 0.07) + a + k * 0.53) % 1, r = q.s * big * (k ? 0.75 : 1.35) * (1 - up * 0.6), y = h + 14 - up * (h - 60);
          ctx.globalAlpha = Math.min(1, (1 - up) * 2.2) * (0.7 + 0.3 * Math.sin(t * 7 + q.phase * 3));
          ctx.drawImage(c, ((b * 5.3 + a * 3.1 + k * 0.41) % 1) * (w + 80) - 40 + up * 60 + Math.sin(up * 11 + q.phase) * 26 - r, y - r, r * 2, r * 2);
        }
      }
      ctx.globalAlpha = 1; return;
    }
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      ctx.save(); ctx.translate(q.x, q.y);
      if (kind === "snow" && i % 4) { ctx.fillStyle = "rgba(255,246,236,0.85)"; ctx.beginPath(); ctx.arc(0, 0, q.s * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); continue; }
      ctx.rotate(q.rot); ctx.scale(1, 0.55 + 0.45 * Math.cos(q.rot * 2.3));
      if (kind === "leaf") {
        ctx.fillStyle = ["#e2512c", "#f08a2e", "#b92a2c"][i % 3]; ctx.beginPath();     // maple leaf: five points
        for (let k = 0; k < 11; k++) { const a = -Math.PI / 2 + (k - 5) * 0.52, rr = q.s * (k % 2 ? 0.95 - Math.abs(k - 5) * 0.07 : 0.4); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
        ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(255,205,220,0.92)"; ctx.beginPath(); ctx.moveTo(0, -q.s * 0.5);
        ctx.quadraticCurveTo(q.s * 0.6, 0, 0, q.s * 0.5); ctx.quadraticCurveTo(-q.s * 0.6, 0, 0, -q.s * 0.5); ctx.fill();
      }
      ctx.restore();
    }
  }
  return { back, front, get light() { return light; }, get layers() { return L; } };
})();
