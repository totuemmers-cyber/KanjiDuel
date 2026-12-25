/* ============================================================
   Kanji Duel — the world behind the duel: one night's journey.
   Pass at sunset -> bridge in the midnight rain -> summit at sunrise.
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

  /* ---- the three places ---- */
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
    { // 3. summit above the clouds; the sun rises with every blow that lands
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
    if (L) [L.sky, L.disc, L.far, L.bands, L.top, L.floor, ...L.planes.map(([l]) => l)].forEach((l) => { if (l) l.c.width = l.c.height = 0; });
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
      bands: layer(Y(0.25), Y(0.6), S, (g) => kasumi(g, p.bands, p.mist)),
      // the dark band of old prints along the top edge; it also keeps the names readable
      top: layer(0, 120, 0.5, (g) => { g.fillStyle = vertical(g, 0, 120, [[0, "rgba(9,8,22,0.72)"], [0.55, "rgba(9,8,22,0.6)"], [1, "rgba(9,8,22,0)"]]); g.fillRect(-PAD, 0, w + PAD * 2, 120); }),
      floor: layer(g0, h, S, (g) => floor(g, p.floor)),
    };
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
      if (moved) {                                   // keep one flat picture of the old place to fade from
        old = old || document.createElement("canvas"); old.width = W; old.height = H;
        old.getContext("2d").drawImage(canvas, 0, 0, W, H); since = time;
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
    const d = L.disc, dy = Math.max(Y(p.from + (p.to - p.from) * light), 100 + d.r);
    ctx.drawImage(d.c, w / 2 - d.R, dy - d.R, d.R * 2, d.R * 2);
    if (L.far) { ctx.globalAlpha = 0.36; put(ctx, L.far, sway * 1.6, Math.sin(t * 0.35) * 4); ctx.globalAlpha = 1; }
    put(ctx, L.bands, clamp(Math.sin(t * 0.05) * 30 + come * 0.2, -PAD, PAD));
    L.planes.forEach(([l, depth], i) => {
      if (i === L.planes.length - 1) { if (p.weather === "rain") glitter(ctx, t, d.r); if (p.banners) { const e = Math.min(w * 0.46, V * 0.46); banner(ctx, w / 2 - e, t, 1); banner(ctx, w / 2 + e, t, -1); } }
      put(ctx, l, depth === 1 ? 0 : sway * depth + come * depth);
    });
    put(ctx, L.top);
    put(ctx, L.floor);
  }
  function glitter(ctx, t, r) {                      // the moon on the river
    ctx.fillStyle = "rgba(250,250,230,0.5)";
    for (let i = 0; i < 13; i++) { const y = Y(0.665 + i * 0.0115), a = r * (0.35 + i * 0.09) * (0.75 + 0.25 * Math.sin(t * 1.3 + i * 2.1)); ctx.fillRect(w / 2 - a + Math.sin(t + i * 1.7) * 5, y, a * 2, 1.6); }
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
