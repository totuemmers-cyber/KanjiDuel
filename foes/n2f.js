/* Kanji Duel — more N2 enemies: Gaki, Hikeshi. The place: a burning castle at night. */
"use strict";
{
  /* poses may carry more numbers than the usual ones; they are blended the same way
     jaw: how far the mouth gapes · len: from the hand to the ring of the matoi · two: both hands on the pole · wh: how wide its strips fly */
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });
  const lerp = (a, b, e) => a + (b - a) * e;
  const to = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
  const reach = (s, x, y, max) => { const k = Math.min(1, max / (Math.hypot(x - s[0], y - s[1]) || 1)); return [s[0] + (x - s[0]) * k, s[1] + (y - s[1]) * k]; };
  /* a tongue of fire: root at 0,0, tip at len; k bends it */
  const flame = (f, c, x, y, a, len, w, k, ink = 3) => { if (len > 3) f.at(c, x, y, a, () => {
    const lick = (l, b, col, line) => {
      const pts = [[-b * 0.5, 0], [0, -b * 1.3, l * 0.45, -b * 0.75 + k], [l * 0.7, -b * 0.5 + k, l, k * 2.2], [l * 0.75, b * 0.7 + k, l * 0.5, b * 0.7], [l * 0.1, b * 1.4, -b * 0.5, 0]];
      if (line) f.shape(c, pts, col, line); else f.flat(c, pts, col);
    };
    lick(len, w, "#f0501c", ink); lick(len * 0.72, w * 0.66, "#ff9d28"); lick(len * 0.42, w * 0.36, "#fff0a0");
  }); };

  /* ===== Gaki: the hungry ghost; everything it eats turns to fire ===== */
  const bowl = (f, c, x, y, a) => f.at(c, x, y, a, () => {
    const pale = "#e3eaf2";
    f.shape(c, [[-7, 8], [7, 8], [8, 13], [-8, 13]], "#93a3c4", 3.2);
    f.shape(c, [[-18, -6], [-17, 9, -6, 10.5], [6, 10.5], [17, 9, 18, -6]], f.cel(-16, 0, 18, 0, "#93a3c4", pale, 0.36), 3.6);
    f.line(c, [[-16.4, 0], [0, 6, 16.4, 0]], "#3a5fb0", 2.6);
    f.shape(c, [[-18, -6], [-15, -11, 0, -11], [4, -11], [7, -6.5], [10, -10.4], [18, -9, 18, -6], [13, -1.4, 0, -1.4], [-14, -1.4, -18, -6]], "#3b3550", 3);       // nothing in it; the rim is chipped
    f.line(c, [[-13, -4.6], [0, -1.8, 13, -4.6]], "#f7fbff", 1.8);
    f.line(c, [[8, -3], [5, 1], [9, 4], [6, 9]], INK, 1.8); f.line(c, [[9, 4], [13, 6]], INK, 1.5);
  });
  defineFoe({
    id: "gaki", level: "n2", temper: "quick", name: "餓鬼", sub: "GAKI · THE HUNGRY GHOST", call: "IT", size: 1.16,
    intro: "Whatever it eats turns to fire, so it is always hungry and never pleased. It has just swallowed a dictionary. Hold on to your brush.",
    colors: { foe: "#c5d63a", deep: "#5c6414", glow: "#f6ffc0", slab: "#4b4a12", under: "#c4501c", name: "#ffe9b0" },
    palette: { robe: "#a3422f", trim: "#ff9d28", skin: "#c5d63a", helm: "#4d3155", crest: "#ffb52e", cloth: "#8f3a30" },
    crest: [
      { fill: "#35203a", d: "M26 34 2 22 18 20 4-4 26 10 26-18 42 4 54-20 58 4 78-16 74 10 98 0 82 22 98 28 74 36Z" },
      { fill: "#a9b92c", d: "M20 40-4 34 4 52 22 58ZM80 40 104 34 96 52 78 58Z" },
      { fill: "#cbdc42", d: "M18 40Q18 6 50 6 82 6 82 40L78 66Q70 92 50 93 30 92 22 66Z" },
      { fill: "#76801c", d: "M50 6Q82 6 82 40L78 66Q70 92 50 93Z", opacity: ".55" },
      { fill: "#fffbe0", stroke: "#1a1020", "stroke-width": "3", d: "M22 38Q24 22 36 24 48 26 46 40 44 52 33 51 22 50 22 38ZM78 38Q76 22 64 24 52 26 54 40 56 52 67 51 78 50 78 38Z" },
      { fill: "#1a1020", d: "M33 36H42V46H33ZM58 36H67V46H58ZM20 22 42 12 43 17 22 27ZM80 22 58 12 57 17 78 27Z" },
      { fill: "#5a0f16", stroke: "#1a1020", "stroke-width": "3", d: "M22 60Q50 54 78 60 74 88 50 89 26 88 22 60Z" },
      { fill: "#ff7a1e", d: "M32 84Q28 70 40 74 40 60 50 64 62 60 60 74 72 70 68 84 50 92 32 84Z" },
      { fill: "#ffe27a", d: "M42 85Q40 76 50 72 60 76 58 85 50 89 42 85Z" },
      { fill: "#fffaf0", d: "M27 60 31 71 36 59ZM45 58 49 67 54 58ZM66 59 70 71 74 60Z" },
    ],
    build: { leg: [30, 32], arm: [32, 34], spine: 44, neck: 37, chains: [[0.12, -12, 6, 7, 0.4]], gap: 104, size: 1, hop: 44, drop: [44, -8, 2.92] },
    poses: {
      idle:   more({ jaw: 0.3 }, -14, -36, 0.34, -0.08, 58, -58, 0.06, 20, 0, -40, 0, 66, -92),
      coil:   more({ jaw: 0.12 }, -24, -29, 0.5, -0.1, -58, -78, 0, 16, 0, -44, 0, -50, -102),
      dash:   more({ jaw: 0.8 }, 10, -46, 0.6, -0.4, 74, -72, 0, 38, -18, -50, -22, 66, -54),
      strike: more({ jaw: 1.35 }, 14, -50, 0.62, -0.34, 94, -72, 0, 42, -13, -48, -20, 88, -46),
      follow: more({ jaw: 0.04 }, 22, -37, 0.6, -0.2, 92, -62, 0, 48, 0, -48, 0, 90, -42),
      hit:    more({ jaw: 0.55 }, -18, -42, -0.3, -0.3, 40, -86, -0.5, 24, -7, -40, 0, -64, -104),
      win:    more({ jaw: 0.42 }, -8, -42, -0.06, -0.16, 38, -122, 0.1, 24, 0, -36, 0, 30, -48),
      fall:   more({ jaw: 0.35 }, 13, -60, -0.06, -0.12, 50, -76, 0, 22, -4, 2, -2, 14, -152),
    },
    draw(c, S) {
      const { r, P, B, spine } = S, skin = P.skin, dim = hexTint(skin, -0.42), cut = tint(skin, -0.62), still = calm(), now = still ? 0.4 : this.clock, down = fallen(this, r);
      const atk = this.state === "attack" ? this.t : -1, out = this.state === "defeat" && this.t > 0.4, ouch = this.state === "hit" || (this.state === "defeat" && !out), grab = atk > 0.09 && atk < 0.5;
      const swallow = still ? -1 : (this.clock * 0.42) % 1 * 2.2;                      // an ember that goes down the needle neck now and then
      const bone = (a, b, col, w = 4) => this.limb(c, a, b, w, w * 0.86, col, 1.05);
      /* long grasping fingers with pale nails */
      const hand = (h, a, col, spread, curl) => {
        for (let i = 0; i < 4; i++) { const w = still ? 0 : Math.sin(now * 5 + i * 1.3) * 0.09, b = a + (i - 1.4) * spread + w; this.at(c, h[0], h[1], b, () => {
          this.shape(c, [[3, -2.7], [10, -4.4, 15, -1.8 + curl], [21, 1.4 + curl * 2.4], [12, 3.4 + curl, 3, 2.7]], col, 3.2);
          this.flat(c, [[15, -1.4 + curl], [21, 1.4 + curl * 2.4], [14, 2 + curl]], "#fff3cf"); }); }
        this.at(c, h[0], h[1], a + 1.5, () => this.shape(c, [[2, -3], [9, -4, 14, 1], [8, 4, 2, 3]], col, 3.2));
        this.ball(c, h[0], h[1], 6, col, 3.6);
      };
      const armTo = (sx, x, y, bend, col) => {
        const sh = spine(sx, B.spine - 6), h = reach(sh, x, y, B.arm[0] + B.arm[1] - 0.6), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], bend);
        bone(sh, el, col, 4.4); bone(el, h, col, 4); this.ball(c, el[0], el[1], 6.6, col, 3.6); this.ball(c, sh[0], sh[1], 7.4, col, 3.6);
        return { sh, el, h, a: Math.atan2(h[1] - el[1], h[0] - el[0]) };
      };
      const leg = (side, fx, fy, col, bend) => {
        const hip = [r.hx + side * 9, r.hy + 2], kn = joint(hip[0], hip[1], fx, fy - 7, B.leg[0], B.leg[1], bend);
        for (const x of [16, 10.5]) this.shape(c, [[fx + x - 8, fy - 7], [fx + x + 4, fy - 6, fx + x + 5, fy], [fx + x - 9, fy]], col, 3.4);                              // splayed toes
        this.shape(c, [[fx - 6, fy - 8], [fx - 10, fy - 4, fx - 9, fy], [fx + 9, fy], [fx + 9, fy - 7, fx + 4, fy - 10]], col, 3.6);
        for (const x of [20, 14, 8]) this.flat(c, [[fx + x - 4, fy - 3.4], [fx + x + 1, fy - 0.4], [fx + x - 5, fy - 0.4]], "#fff3cf");
        bone(hip, kn, col, 5); bone(kn, [fx, fy - 7], col, 4.2); this.ball(c, kn[0], kn[1], 8, col, 3.8);
        this.line(c, [[kn[0] - 3, kn[1] + 3], [kn[0] + 1, kn[1] + 5, kn[0] + 4, kn[1] + 1]], cut, 1.8);
      };
      if (down < 0.5) this.ribbon(c, S, 0, 20 - down * 15, 12 - down * 8, tint(P.robe, -0.35), null, true);
      const far = armTo(-8, r.ox, r.oy, r.ox < 0 ? -1 : 1, dim);
      hand(far.h, far.a - (atk < 0 && this.state === "idle" ? 0.25 : 0), dim, grab ? 0.42 : 0.3, grab ? 2 : 1);
      leg(-1, r.bx, r.by, dim, lerp(1, -1, down));
      this.at(c, r.hx, r.hy, r.torso, () => {
        // starved chest
        this.shape(c, [[-13, -12], [-16, -28, -12, -40], [0, -47, 12, -40], [17, -28, 14, -14]], this.cel(-14, 0, 15, 0, dim, skin, 0.4));
        for (const y of [-34, -28.5, -23]) this.line(c, [[-9, y + 1], [2, y + 5, 12.6, y - 1]], cut, 2);
        // belly like a drum
        c.beginPath(); c.ellipse(3, -10, 33, 28, 0, 0, Math.PI * 2); this.shape(c, null, this.cel(-24, 10, 30, -22, dim, skin, 0.36));
        this.flat(c, [[14, -34], [31, -27, 32, -11], [26, -25, 14, -34]], tint(skin, 0.55));
        this.line(c, [[16, -7], [19.5, -4, 17, -1]], cut, 2.6); this.line(c, [[-14, -20], [-19, -10, -15, 0]], cut, 1.8); this.line(c, [[-8, -22], [-12, -14, -11, -8]], cut, 1.6);
        // rag, knotted
        const lo = down ? 1 : clamp((-r.hy - 8) / 28, 0.6, 1);
        this.shape(c, [[-26, 1], [4, 16, 34, 0], [32, 9], [20, 15], [19, 27 * lo], [14, 20 * lo], [9, 32 * lo], [4, 21 * lo], [-2, 27 * lo], [-5, 16], [-23, 12]], this.cel(-20, 0, 30, 0, tint(P.robe, -0.42), P.robe, 0.42), 3.6);
        this.line(c, [[-18, 6], [6, 17, 29, 5]], tint(P.robe, -0.55), 1.8); this.line(c, [[9, 18], [9, 26]], tint(P.robe, -0.55), 1.8);
        this.flat(c, [[-10, 10], [-3, 12], [-4, 18], [-11, 16]], "#d9a648"); this.line(c, [[-12, 11], [-8, 13]], INK, 1.2); this.line(c, [[-5, 17], [-2, 18]], INK, 1.2);
      });
      leg(1, r.fx, r.fy, skin, -1);

      // neck like a straw, glowing where the fire is stuck
      const n0 = spine(2, B.spine - 5), ha = r.torso * 0.2 + r.head - r.jaw * 0.2, H = [S.head[0] + 6, S.head[1] - 2], n1 = [H[0] - 7 * Math.cos(ha), H[1] + 10], nm = [lerp(n0[0], n1[0], 0.35) + 5, lerp(n0[1], n1[1], 0.55) + 3];
      const nk = Array.from({ length: 7 }, (_, i) => { const t = i / 6, u = 1 - t; return [u * u * n0[0] + 2 * u * t * nm[0] + t * t * n1[0], u * u * n0[1] + 2 * u * t * nm[1] + t * t * n1[1]]; });
      const nw = nk.map((_, i) => 4.6 + (i === 0 ? 2.5 : 0)), L = nk.map((p, j) => { const a = nk[Math.max(0, j - 1)], b = nk[Math.min(6, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; });
      const nA = nk.map((p, j) => [p[0] + L[j][0] * nw[j], p[1] + L[j][1] * nw[j]]), nB = nk.map((p, j) => [p[0] - L[j][0] * nw[j], p[1] - L[j][1] * nw[j]]).reverse();
      this.shape(c, [nA[0], ...soft(nA), nB[0], ...soft(nB)], skin, 3.8);
      this.line(c, [nk[1], ...soft(nk.slice(1))], out ? dim : "#ff9d28", 4.4);
      if (!out) this.line(c, [nk[3], ...soft(nk.slice(3))], "#ffe27a", 2.2);
      if (swallow > 0 && swallow < 1 && this.state === "idle") { const k = (1 - swallow) * 6, i = Math.min(5, Math.floor(k)), p = to(nk[i], nk[i + 1], k - i); this.ball(c, p[0], p[1], 6.4, "#ff9d28", 3.2); dot(this, c, p[0], p[1], 3.4, "#ffe27a"); }

      this.at(c, H[0], H[1], ha, () => {
        c.scale(1 + Math.max(0, r.jaw - 0.6) * 0.24, 1 + Math.max(0, r.jaw - 0.6) * 0.24);
        const jaw = 0.1 + r.jaw * 0.86 + (still || this.state !== "idle" ? 0 : Math.max(0, Math.sin(now * 2.1)) * 0.07), hinge = [-13, 5], cj = Math.cos(jaw), sj = Math.sin(jaw), J = (x, y) => [hinge[0] + x * cj - y * sj, hinge[1] + x * sj + y * cj];
        // sparse wild hair; on the ground it lies flat
        const hair = P.helm, sway = still ? 0 : Math.sin(now * 2.3) * 0.06 + (atk > 0.1 && atk < 0.4 ? -0.35 : 0);
        [[-21, -6, 2.5, 30, -9], [-20, -12, 3.0, 36, 10], [-18, -18, 3.3, 27, -8], [-14, -23, 3.75, 38, 9], [-9, -27, 4.0, 24, -9], [-3, -30, 4.45, 33, -10], [4, -31, 4.6, 19, 8], [10, -30, 5.15, 26, 9]].forEach(([x, y, a, l, k], i) => this.at(c, x, y, lerp(a + sway * (1 + i % 3), 4.4 + i * 0.1, down), () =>
          this.shape(c, [[-3, -2.8], [l * 0.55, -3.4 + k, l, -k * 0.5], [l * 0.5, 2.6 + k, -3, 2.8]], hair, 2.8)));
        // the open mouth between the jaws
        const tip = J(41, -2);
        this.shape(c, [[-13, 3], [28, 3], [30 + r.jaw * 3, (tip[1] + 3) / 2, tip[0], tip[1]], J(20, 2), J(0, 2)], "#4a0c16", 3.6);
        this.flat(c, [[-10, 5], [6, 4], [12 + r.jaw * 3, 8 + r.jaw * 9, ...J(20, 0)], J(3, 0)], "#d8431a"); this.flat(c, [[-9, 6], [0, 5], [5 + r.jaw * 2, 8 + r.jaw * 6, ...J(12, 0)], J(3, 0)], "#ffb52e");
        if (r.jaw > 0.2) this.at(c, ...J(10, 0), jaw * 0.55, () => { const w = still ? 0 : Math.sin(now * 7) * 2; this.shape(c, [[-4, 0], [6, -7, 18, -4], [30, -3 + w, 28, 3 + w], [16, 4, -4, 4]], "#e2607a", 2.8); this.line(c, [[4, -1], [14, -2, 22, 0]], "#9c2c48", 1.6); });
        // lower jaw with stumps of teeth
        this.at(c, hinge[0], hinge[1], jaw, () => {
          for (const [x, h] of [[13, 6], [23, 8.5], [36, 9]]) this.shape(c, [[x - 3.4, 1], [x - 0.6, 1 - h], [x + 3, 1]], "#fff6da", 2);
          this.shape(c, [[-4, -4], [2, 2, 14, 1], [30, 0, 41, -3], [45, 4, 38, 9], [22, 15, 6, 10], [-7, 6, -4, -4]], this.cel(0, -2, 5, 13, skin, dim, 0.64), 3.6);
        });
        // skull
        this.shape(c, [[-15, -8], [-24, -19, -38, -16], [-37, -4, -26, 1], [-19, 4, -13, 2]], dim, 3.6); this.flat(c, [[-18, -7], [-25, -13, -33, -12], [-30, -5, -20, -2]], tint(skin, -0.62));        // bat ear
        for (const [x, h] of [[-3, 6], [8, 9], [24, 10]]) this.shape(c, [[x - 3.6, 2], [x + 0.6, 2 + h], [x + 3.4, 2]], "#fff6da", 2);
        this.shape(c, [[-17, 6], [-23, -6, -21, -16], [-15, -34, 5, -33], [26, -33, 30, -13], [31, -5, 31, 3], [24, 6, 16, 3], [6, 0, -4, 4], [-10, 7, -17, 6]], this.cel(-22, 0, 30, -14, dim, skin, 0.36));
        this.flat(c, [[8, -31.6], [23, -29, 27.6, -15], [20, -26, 8, -31.6]], tint(skin, 0.55));
        this.line(c, [[-13, -17], [-11, -12, -14, -7]], cut, 1.8); this.line(c, [[-5, -27], [0, -29.6, 6, -28]], cut, 1.8);
        // eyes: huge, wet, and on your lunch
        const blink = !still && (this.state === "idle" || this.state === "win") && (now * 0.31) % 1 > 0.965, ex = [[3, -10, 10.4], [22, -11, 8.4]];
        ex.forEach(([x, y, q], i) => {
          if (out) { this.line(c, [[x - 5, y - 5], [x + 5, y + 5]], INK, 3); this.line(c, [[x + 5, y - 5], [x - 5, y + 5]], INK, 3); return; }
          if (ouch) { const s = i ? -1 : 1; this.line(c, [[x - 6 * s, y - 5], [x + 5 * s, y], [x - 6 * s, y + 5]], INK, 3); return; }
          if (blink) { this.line(c, [[x - q, y], [x, y + 5, x + q, y]], INK, 2.6); return; }
          this.ball(c, x, y, q, "#fffbe0", 2.8);
          const mad = atk > 0.09 && atk < 0.5, look = still ? 0 : Math.sin(now * 0.8) * 1.2, px = x + 2.6 + look, py = y + (mad ? 0 : this.state === "win" ? -2.4 : 1.4), s = mad ? 2.3 : q * 0.5;
          dot(this, c, px, py, s + 1.6, "#d8431a"); dot(this, c, px, py, s, INK); if (!mad) { dot(this, c, px + 1.4, py - 1.8, 1.7, "#fff"); dot(this, c, px - 1.4, py + 1.8, 0.9, "#fff"); }
          if (mad) this.flat(c, i ? [[x + q + 1, y - q - 2], [x - q - 1, y - 2.6], [x - q, y - q - 2]] : [[x - q - 1, y - q - 2], [x + q + 1, y - 2.6], [x + q, y - q - 2]], dim);
          this.line(c, [[x - q * 0.8, y + q + 1.8], [x, y + q + 4, x + q * 0.7, y + q + 1]], cut, 1.7);
        });
        const mad = atk > 0.09 && atk < 0.5;                                                                                     // brows beg at rest and rage in the leap
        if (!out) { this.line(c, mad ? [[-9, -24], [2, -21, 12, -15]] : [[-9, -20], [-4, -25, 7, -26]], hair, 4); this.line(c, mad ? [[32, -23], [24, -20, 16, -15]] : [[32, -19], [28, -24, 19, -25]], hair, 4); }
        this.flat(c, [[14, -4], [12, -0.6], [15.4, -0.4]], INK); this.flat(c, [[18, -4], [17.6, -0.4], [20.6, -0.8]], INK);
        if (this.state === "idle" && !still) { const d = (now * 0.5) % 1; if (d < 0.7) this.at(c, -4 - d * 2, 2 + d * 22, 0, () => { if (d > 0.1) { this.flat(c, [[0, -5], [4, 1, 0, 3], [-4, 1, 0, -5]], "#bdeeff"); } }); }      // a tear
        // breath of fire
        if (!out) {
          const w = still ? 0.6 : Math.sin(now * 11), v = still ? 0.4 : Math.sin(now * 7.3 + 1), big = grab ? clamp((atk - 0.12) / 0.09, 0, 1) * clamp((0.5 - atk) / 0.2, 0, 1) : 0, m = [lerp(26, tip[0], 0.45), lerp(4, tip[1], 0.45)];
          if (big > 0) { flame(this, c, m[0] + 1, m[1] - 5, -0.42 + w * 0.06, 28 * big, 5.5, v * 3); flame(this, c, m[0] - 5, m[1] + 9, 0.75 + v * 0.06, 26 * big, 5, w * 3); flame(this, c, m[0] - 3, m[1] + 2, 0.12, 40 * big + w * 4, 7, v * 3); }
          else if (this.state !== "hit") { flame(this, c, m[0] + 4, m[1] + 1, -0.62 + v * 0.1, 23 + w * 3, 6.2, -3.5 + v * 1.4, 2.8); const e = still ? 0.4 : (now * 1.1) % 1; dot(this, c, m[0] + 24 + e * 9, m[1] - 14 - e * 26, 2.6 * (1 - e), "#ffb52e"); }
        }
      });
      // smoke from the last meal
      if (this.state === "defeat" && this.t > 0.9 && !still && this.mode === "ink") { c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift); for (let i = 0; i < 2; i++) { const e = (now * 0.5 + i * 0.5) % 1; c.globalAlpha = this.alpha * (1 - e) * 0.6; dot(this, c, -136 + Math.sin(e * 6 + i) * 5, -48 - e * 46, 4 + e * 6, "#cfc3d6"); } c.globalAlpha = this.alpha; c.restore(); }

      const near = armTo(10, r.wx, r.wy, this.state === "win" ? 1 : r.wx < 0 ? -1 : 1, skin);
      const a0 = 0.07, a1 = this.dur - 0.12, flying = !still && atk > a0 && atk < a1;                                                 // the bowl goes up, and comes down where it was thrown
      if (this.holds()) {
        if (flying) {
          const e = (atk - a0) / (a1 - a0), q = [a0, a1].map((t) => { const g = this.rig(t); return [this.offset(g) + g.wx + 6, g.lift + g.wy - 13]; }), p = to(q[0], q[1], e);
          bowl(this, c, p[0] - this.offset(r), p[1] - r.lift - 4 * 84 * e * (1 - e), e * Math.PI * 4);
        } else bowl(this, c, near.h[0] + 6, near.h[1] - 13, r.wa);
      }
      hand(near.h, flying || !this.holds() ? near.a : -0.35, skin, grab ? 0.42 : 0.3, grab ? 2 : -1);
    },
    weapon(c, x, y, a) { bowl(this, c, x, y, a); },
  });

  /* ===== Hikeshi: the fire brigade's champion with the matoi, the standard that is carried onto the burning roof ===== */
  const RED = "#d8352c", WHITE = "#fdf8ec";
  /* the matoi: pole along +x, hand at 0, leather strips from a ring at len; V: how the ring moved, now and before */
  const matoi = (f, c, x, y, a, len, wh, V, tail) => {
    const ax = Math.cos(a), ay = Math.sin(a), nx = -ay, ny = ax, bx = x + ax * len, by = y + ay * len, still = calm(), now = still ? 0.5 : f.clock, ph = now * 1.3 + (f.state === "win" && !still ? f.t * 5 : 0), N = 11;
    const strips = (front) => { for (let i = 0; i < N; i++) {
      const t = i / N * Math.PI * 2 + ph, side = Math.cos(t), depth = Math.sin(t); if (depth >= 0 !== front) continue;
      let p = [bx + nx * side * 13, by + ny * side * 13], d = [nx * side * wh, 1 + ny * side * wh], l = Math.hypot(d[0], d[1]) || 1; d = [d[0] / l, d[1] / l];
      const pts = [p], M = 7, seg = 10.4 - (i * 5 % 3) * 0.5;
      for (let j = 1; j <= M; j++) {
        const v = V[j - 1], w = still ? 0 : Math.sin(now * 5 - j * 0.9 + i * 2.1) * 0.13, k = 0.62;
        let gx = nx * side * wh * 1.7 - v[0] * 0.0022 + w, gy = 0.9 + ny * side * wh * 1.7 - v[1] * 0.0022;
        l = Math.hypot(gx, gy) || 1; d = [lerp(d[0], gx / l, k), lerp(d[1], gy / l, k)]; l = Math.hypot(d[0], d[1]) || 1; d = [d[0] / l, d[1] / l];
        p = [p[0] + d[0] * seg, p[1] + d[1] * seg];
        if (p[1] > -4) { d = [side * nx + (i % 3 - 1) * 0.5 - ax * (f.holds() ? 0 : 0.6) < 0 ? -1 : 1, 0]; p = [pts[j - 1][0] + d[0] * seg * (0.75 + i % 4 * 0.12), -3.5 - (i * 3 % 5) * 1.5 + Math.sin(j * 1.9 + i) * 1.2]; }                       // it settles on the ground
        pts.push(p);
      }
      const W = 3 + Math.abs(depth) * 1.5, A = [], B = [];
      pts.forEach((q, j) => { const m = pts[Math.max(0, j - 1)], n = pts[Math.min(M, j + 1)], h = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, u = -(n[1] - m[1]) / h * W, z = (n[0] - m[0]) / h * W; A.push([q[0] + u, q[1] + z]); B.push([q[0] - u, q[1] - z]); });
      B.reverse(); f.shape(c, [A[0], ...soft(A), B[0], ...soft(B)], front ? WHITE : "#b3aed0", 3);
      if (front && i % 2) f.line(c, [pts[1], ...soft(pts.slice(1, 7))], "#cfc6d8", 1.5);
    } };
    strips(false);
    f.at(c, x, y, a, () => {
      f.shape(c, [[-tail, -3.4], [len, -3.4], [len, 3.4], [-tail, 3.4]], f.cel(0, -3, 0, 3, "#5e2c1c", "#b0632e", 0.45), 3.6);
      f.shape(c, [[-tail - 3, -4.6], [-tail + 6, -4.6], [-tail + 6, 4.6], [-tail - 3, 4.6]], "#4a4662", 3);
      for (const q of [-16, 13]) f.line(c, [[q, -3], [q, 3]], WHITE, 3);
    });
    strips(true);
    f.at(c, x + ax * len, y + ay * len, a, () => {
      f.shape(c, [[-5, -16], [-1, -17], [3, -16], [3, 16], [-1, 17], [-5, 16]], f.cel(0, -16, 0, 16, tint(RED, -0.4), RED, 0.4), 3.4);
      f.line(c, [[-1, -15], [-1, 15]], "#f0c04a", 2);
      // box of the rice measure: front, side, top
      f.shape(c, [[4, -9], [7, -20], [27, -20], [24, -9]], "#8f88b4", 3.4);
      f.shape(c, [[24, -9], [27, -20], [30, -20], [31, 9], [24, 18]], "#d9d2e2", 3.4);
      f.shape(c, [[4, -9], [24, -9], [24, 18], [4, 18]], WHITE, 3.6);
      f.shape(c, [[8, -4], [20, -4], [20, 13], [8, 13]], RED, 2.6);
      f.flat(c, [[14, -1.5], [18, 4.5], [14, 10.5], [10, 4.5]], WHITE);
      // poppy head
      f.ball(c, 40, 0, 13, f.cel(0, -12, 0, 13, "#a29bc4", WHITE, 0.4), 3.8);
      f.line(c, [[29, 4], [40, 9, 51, 4]], INK, 2); f.line(c, [[29, -4], [40, -7, 51, -4]], INK, 2);
      f.shape(c, [[50, -4.5], [55, -6], [55, 6], [50, 4.5]], RED, 3);
    });
  };
  /* speed of the ring at seven moments, each a little further back */
  const speeds = (f) => {
    const at = (t) => { const q = f.rig(Math.max(0, t)); return [f.offset(q) + q.wx + Math.cos(q.wa) * q.len, q.lift + q.wy + Math.sin(q.wa) * q.len]; };
    const P = Array.from({ length: 8 }, (_, j) => at(f.t - j * 0.016));
    return P.slice(1).map((p, j) => [(P[j][0] - p[0]) / 0.016, (P[j][1] - p[1]) / 0.016]);
  };
  const REST = Array.from({ length: 7 }, () => [0, 0]);
  defineFoe({
    id: "hikeshi", level: "n2", temper: "heavy", name: "火消", sub: "HIKESHI · THE FIRE BRAND", call: "HIM", size: 1.1,
    intro: "The boldest fireman in Edo came to save the castle, but a duel comes first. He can read 火 through any smoke. Can you?",
    colors: { foe: "#4d7dff", deep: "#1c3a96", glow: "#dbe6ff", slab: "#1c2f74", under: "#c23a24", name: "#fff3dc" },
    palette: { robe: "#365fd6", trim: "#fdf8ec", skin: "#e5a574", helm: "#1d2450", crest: "#ff5a3c", cloth: "#fdf8ec" },
    crest: [
      { fill: "#fdf8ec", d: "M22 30-6 18 0 36-10 44 20 42Z" },
      { fill: "#1b1428", d: "M20 48Q10 8 40 2L38-14 50-20 64-14 60 2Q90 8 80 48L76 60H24Z" },
      { fill: "#e9ab7a", d: "M24 34H76L77 62Q74 80 62 90L50 94 38 90Q26 80 23 62Z" },
      { fill: "#a4603f", d: "M50 34H76L77 62Q74 80 62 90L50 94Z", opacity: ".55" },
      { fill: "#fdf8ec", stroke: "#1b1428", "stroke-width": "2.5", d: "M18 22Q50 12 82 22L81 37Q50 27 19 37Z" },
      { fill: "#d8352c", d: "M27 20 37 18 34 32 24 34ZM45 17H55V30H45ZM63 18 73 20 76 34 66 32Z" },
      { fill: "#1b1428", d: "M24 42 45 48 46 55 24 50ZM76 42 55 48 54 55 76 50Z" },
      { fill: "#fffaf0", d: "M29 53 45 57 41 62 31 61ZM71 53 55 57 59 62 69 61Z" },
      { fill: "#1b1428", d: "M35 54H42V62H35ZM58 54H65V62H58ZM29 70Q50 76 73 67 70 85 52 85 34 85 29 70Z" },
      { fill: "#fffaf0", d: "M33 73Q52 78 69 71 66 80 52 80 38 80 33 73Z" },
    ],
    build: { leg: [35, 35], arm: [31, 32], spine: 54, neck: 16, chains: [[1.5, -14, 7, 7, 0.95], [1.46, -14, 6, 7, 0.65]], gap: 158, size: 1, hop: 12, drop: [-2, -9, -0.055] },
    poses: {
      idle:   more({ len: 70, two: 0, wh: 0.28 }, -10, -62, 0.05, 0, 54, -88, -1.47, 24, 0, -38, 0, -27, -66),
      coil:   more({ len: 72, two: 1, wh: 0.2 }, -24, -54, -0.2, 0.1, 16, -148, -2.78, 26, 0, -50, 0, -30, -120),
      dash:   more({ len: 68, two: 1, wh: 0.2 }, 10, -58, 0.22, -0.1, 34, -158, -2.5, 44, -10, -52, -10, 0, -130),
      strike: more({ len: 58, two: 1, wh: 0.25 }, 10, -50, 0.46, -0.26, 84, -84, 0.06, 56, 0, -56, 0, 50, -84),
      follow: more({ len: 58, two: 1, wh: 0.25 }, 12, -46, 0.56, -0.3, 80, -68, 0.16, 57, 0, -58, 0, 50, -70),
      hit:    more({ len: 62, two: 0, wh: 0.3 }, -18, -58, -0.36, -0.25, 34, -102, -1.85, 30, -6, -44, 0, -56, -110),
      win:    more({ len: 44, two: 0, wh: 0.8 }, -10, -67, -0.12, -0.04, 54, -122, -1.3, 22, 0, -28, 0, -23, -70),
      fall:   more({ len: 70, two: 0, wh: 0.1 }, 12, -65, -0.1, -0.35, 38, -86, 0, 24, -4, 6, 0, 36, -126),
    },
    draw(c, S) {
      const { r, P, B, spine } = S, coat = P.robe, dark = hexTint(coat, -0.42), skin = P.skin, dim = hexTint(skin, -0.32), cut = tint(skin, -0.6), still = calm(), atk = this.state === "attack" ? this.t : -1, down = fallen(this, r);
      const held = this.holds(), ax = Math.cos(r.wa), ay = Math.sin(r.wa);
      // the arc of the swing: hot air
      if (atk > 0.2 && atk < 0.42 && !still && this.mode === "ink") {
        const R = r.len + 42 + 34, m = [r.wx - ax * 34, r.wy - ay * 34], a1 = r.wa, a0 = lerp(-2.5, a1, clamp((atk - 0.24) / 0.18, 0, 1)), O = [], I = [], G = [];
        for (let i = 0; i <= 18; i++) { const e = i / 18, a = lerp(a0, a1, e), w = 26 * Math.sin(e * 2.3); O.push([m[0] + Math.cos(a) * R, m[1] + Math.sin(a) * R]); I.push([m[0] + Math.cos(a) * (R - w), m[1] + Math.sin(a) * (R - w)]); G.push([m[0] + Math.cos(a) * (R - w * 0.4), m[1] + Math.sin(a) * (R - w * 0.4)]); }
        this.flat(c, [...O, ...I.reverse()], "#f0501c"); this.flat(c, [...O, ...G.reverse()], "#ffc04a");
      }
      if (down < 0.6) { this.ribbon(c, S, 1, 6, 8, "#b3aed0", null); this.ribbon(c, S, 0, 6, 9, WHITE, "#cfc6d8"); }
      /* short wide sleeve with a striped cuff over a bare, tattooed forearm */
      const armTo = (sx, x, y, bend, near) => {
        const s = near ? skin : dim, k = near ? coat : dark, sh = spine(sx, B.spine - 11), h = reach(sh, x, y, B.arm[0] + B.arm[1] - 0.6), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], bend), a = Math.atan2(h[1] - el[1], h[0] - el[0]);
        this.limb(c, el, h, 9.4, 6.6, s, 1.18);
        if (near) this.at(c, el[0], el[1], a, () => {                                                                   // waves and a flame under the skin
          this.flat(c, [[7, -8.6], [23, -8.4], [22, 7], [7, 8.8]], "#3b5f9c"); this.flat(c, [[8, 7.6], [9, -4, 14, -7], [13, -1, 17, 0], [18, -5, 20, -6], [23, 2, 20, 6.6]], RED);
          this.line(c, [[7, 3], [10, -2, 13, 3], [16, 7, 20, 2]], WHITE, 1.7); this.line(c, [[23, -7.6], [22, 6.6]], INK, 1.6); });
        const e = to(sh, el, 1.04), g = Math.atan2(el[1] - sh[1], el[0] - sh[0]);
        this.at(c, sh[0], sh[1], g, () => {
          const l = B.arm[0] * 1.06, u = near ? WHITE : "#b3aed0", q = near ? RED : tint(RED, -0.4);
          this.shape(c, [[-1, -11.5], [l * 0.5, -12.5, l, -12.5], [l + 2, 0], [l, 14], [l * 0.5, 13.5, -1, 11.5], [-12, 9, -12, 0], [-12, -9, -1, -11.5]], near ? this.cel(0, -12, 0, 14, coat, dark, 0.6) : k);
          this.flat(c, [[l - 12, -11.6], [l - 1.4, -11], [l, 0], [l - 1.4, 12.4], [l - 12, 12.4]], u); this.flat(c, [[l - 8, -11.4], [l - 4, -11.4], [l - 2.6, 0], [l - 4, 12.4], [l - 8, 12.4]], q);
          this.line(c, [[l - 12, -11.8], [l - 12, 12.6]], INK, 2); });
        return { sh, el, h, a, e };
      };
      const grip = [r.wx - ax * 27, r.wy - ay * 27], farAt = to([r.ox, r.oy], grip, r.two);
      const far = armTo(-19, farAt[0], farAt[1], r.two > 0.5 || r.ox > 0 ? 1 : this.state === "hit" ? -1 : 1, false);
      this.ball(c, far.h[0], far.h[1], 7.6, dim, 3.8);
      // fire hook in the belt
      this.at(c, ...spine(-14, 4), Math.PI - 0.55 + r.torso + clamp((r.hy + 58) / 16, 0, 1) * 0.35 + down * 1.95, () => {
        this.shape(c, [[-14, -2.8], [38, -3.4], [38, 3.4], [-14, 2.8]], "#9a5a2c", 3.4);
        this.shape(c, [[33, -5], [45, -6], [58, -8, 62, 10], [53, 3, 44, 5.4], [33, 5]], this.cel(0, -6, 0, 8, "#c3cbe0", "#6f7697", 0.5), 3.4); this.line(c, [[30, -3], [30, 3]], RED, 3);
      });
      const leg = (fx, fy, side) => {
        const col = side > 0 ? "#2b3672" : "#1b2250", sk = side > 0 ? skin : dim, hip = [r.hx + side * 9, r.hy + 2], kn = joint(hip[0], hip[1], fx, fy - 9, B.leg[0], B.leg[1], -1);
        this.shape(c, [[fx - 8, fy - 11], [fx - 11, fy - 2], [fx + 17, fy - 2], [fx + 18, fy - 8, fx + 6, fy - 12]], sk, 3.8);
        for (const x of [9, 13]) this.line(c, [[fx + x, fy - 6], [fx + x + 1.6, fy - 3]], cut, 1.5);
        this.shape(c, [[fx - 12, fy - 3], [fx + 18, fy - 3], [fx + 19, fy + 0.5], [fx - 12, fy + 0.5]], side > 0 ? "#e8c56a" : "#a3823e", 2.8);
        this.line(c, [[fx - 9, fy - 6], [fx, fy - 9, fx + 9, fy - 4]], side > 0 ? "#e8c56a" : "#a3823e", 3);
        this.limb(c, kn, [fx, fy - 11], 9.4, 6.4, col, 1.24); this.limb(c, hip, kn, 13.5, 9.8, col, 1.1);
        this.line(c, [[kn[0] + 2, kn[1] - 6], [kn[0] + 8, kn[1] - 1, kn[0] + 4, kn[1] + 5]], tint(col, 0.32), 2);
        this.at(c, fx, fy - 11, Math.atan2(fy - 11 - kn[1], fx - kn[0]) - Math.PI / 2, () => this.shape(c, [[-7.6, -7], [7.6, -7], [7, -1], [-7, -1]], side > 0 ? WHITE : "#b3aed0", 3));
      };
      leg(r.bx, r.by, -1); leg(r.fx, r.fy, 1);
      this.at(c, r.hx, r.hy, r.torso * 0.75, () => {
        // skirt of the quilted coat with its border of teeth
        const lean = clamp((r.fx + r.bx) * 0.1, -4, 6), b = [-30 - lean * 0.6, 25], f = [31 + lean, 24], q = (u, v) => [lerp(lerp(-23, 24, u), lerp(b[0], f[0], u), v), lerp(-6, lerp(b[1], f[1], u) + Math.sin(u * Math.PI) * 4, v)];
        this.shape(c, [[-23, -6], [-29, 8, ...q(0, 1)], [0, 33, ...q(1, 1)], [30, 8, 24, -6]], this.cel(-28, 0, 32, 0, dark, coat, 0.42));
        this.flat(c, [q(0.02, 0.56), [0, 14, ...q(0.98, 0.56)], q(0.98, 0.97), [0, 31, ...q(0.02, 0.97)]], WHITE);
        for (let i = 0; i < 6; i++) this.flat(c, [q(i / 6 + 0.015, 0.94), q((i + 0.5) / 6, 0.6), q((i + 1) / 6 - 0.015, 0.94)], RED);
        this.line(c, [q(0.02, 0.55), [0, 14, ...q(0.98, 0.55)]], INK, 2);
        this.line(c, [q(0.6, 0.1), q(0.64, 1)], INK, 2.4);
      });
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-23, -2], [-37, -28, -33, -50], [-16, -64, 14, -60], [39, -52, 35, -28], [30, -10, 25, -2]], this.cel(-34, 0, 37, 0, dark, coat, 0.42));
        if (this.mode === "ink") for (const y of [-18, -27, -36, -45]) this.line(c, [[-31, y], [-20, y + 2]], tint(coat, -0.62), 1.4);                       // quilting
        // bare chest in the open collar
        this.shape(c, [[-3, -60], [23, -58], [21, -40], [12, -22]], this.cel(0, 0, 22, 0, dim, skin, 0.45), 3);
        this.line(c, [[6, -40], [12, -36, 19, -41]], cut, 2);
        this.shape(c, [[-13, -62], [-3, -62], [15, -20], [16, -8], [6, -8]], WHITE, 3.4); this.line(c, [[-6, -58], [11, -14]], RED, 3);
        this.shape(c, [[21, -60], [29, -56], [24, -30], [16, -14], [13, -23]], WHITE, 3.2);
        // crest: 火
        this.at(c, -17, -33, 0, () => {
          this.ball(c, 0, 0, 13.5, WHITE, 3);
          this.line(c, [[0, -9.5], [0.6, 0, -7.4, 8.4]], RED, 3.8); this.line(c, [[0, -1], [2.6, 5, 7.6, 8.4]], RED, 3.8); this.line(c, [[-7.4, -4.4], [-5.4, 0.4]], RED, 3.4); this.line(c, [[7.4, -5], [4.6, -0.6]], RED, 3.4);
        });
        this.shape(c, [[-25, -11], [0, -7, 26, -11], [27, 0], [0, 5, -25, 0]], this.cel(-24, 0, 26, 0, tint(RED, -0.4), RED, 0.4), 3.6);
        this.line(c, [[-23, -5.6], [0, -1.4, 25, -5.6]], WHITE, 2.4);
        this.shape(c, [[14, -9], [22, -10], [23, 0], [15, 1]], WHITE, 3);
      });
      // neck and head
      if (held) matoi(this, c, r.wx, r.wy, r.wa, r.len, r.wh, speeds(this), 152 - r.len);                 // before the body, but never across his face
      this.limb(c, spine(4, B.spine - 3), [S.head[0] + 3, S.head[1] + 6], 10, 9.4, dim, 1);
      this.at(c, S.head[0] + 8, S.head[1] - 2, r.torso * 0.25 + r.head, () => {
        c.scale(1.08, 1.08);
        const hair = "#1b1428", hi = "#4a3f6c", out = this.state === "defeat" && this.t > 0.4, ouch = this.state === "hit" || (this.state === "defeat" && !out), roar = atk > 0.12 && atk < 0.5, blink = !still && this.state === "idle" && (this.clock * 0.27) % 1 > 0.965;
        this.shape(c, [[-13, -22], [-19, -31], [-29, -34], [-20, -38], [-21, -47], [-12, -40], [-4, -50], [-4, -39], [5, -41], [-3, -31], [-4, -23]], hair, 3.4); this.shape(c, [[-17, -28], [-3, -31], [-2, -25], [-14, -22]], RED, 2.8);                  // topknot
        this.shape(c, [[14, -14], [6, -24, -6, -22], [-20, -19, -19, -4], [-18, 7, -9, 11], [0, 0]], hair, 3.8);
        this.line(c, [[-14, -12], [-16, -4, -12, 4]], hi, 2);
        this.shape(c, [[-9, -9], [2, -16, 16, -11], [18, -6], [18, 7], [18, 17, 9, 20], [0, 21, -8, 12], [-10, 4, -9, -9]], this.cel(-9, 0, 18, 0, dim, skin, 0.36));
        this.flat(c, [[-10, -8], [-5, -9], [-4, 1], [-7, 6], [-10, 3]], hair);
        this.shape(c, [[-9, -3], [-16, -6, -15, 2], [-13, 8, -8, 5]], dim, 3);
        // twisted headband
        this.shape(c, [[-20, -13], [-4, -20, 17, -15], [19, -8], [0, -12, -19, -5]], this.cel(-19, 0, 18, 0, "#b3aed0", WHITE, 0.3), 3.4);
        for (const x of [-12, -4, 4, 12]) this.line(c, [[x + 1.6, -15.4 + Math.abs(x) * 0.08], [x - 1.4, -10.8 + Math.abs(x) * 0.04]], RED, 3);
        this.shape(c, [[-18, -9], [-25, -16], [-28, -8], [-24, -2]], WHITE, 3);
        // face
        this.flat(c, roar || ouch ? [[-6, -9], [6, -3.6], [5, 0], [-6, -4.6]] : [[-6, -6], [0, -9.6, 6.4, -5], [5.6, -1.8], [0, -5.4, -6, -2.6]], hair); this.flat(c, roar || ouch ? [[19, -8.4], [10, -3.6], [10.6, 0], [18.6, -4]] : [[18.6, -7], [14, -9, 9.8, -5], [10.4, -1.8], [14, -5, 18.6, -3.6]], hair);
        if (out) { this.line(c, [[-4, 1], [0, 4, 4, 1.4]], INK, 2.2); this.line(c, [[11, 1.4], [14, 4, 17.4, 1]], INK, 2.2); }
        else if (ouch) { this.line(c, [[-4, -1], [3, 2], [-4, 4]], INK, 2.2); this.line(c, [[17.4, -1], [12, 2], [17.4, 4]], INK, 2.2); }
        else if (blink) { this.line(c, [[-4, 1.4], [4.6, 1.8]], INK, 2.2); this.line(c, [[11, 1.8], [17, 1.4]], INK, 2.2); }
        else {
          this.flat(c, [[-4.4, 0], [0, -3.4, 5, 0.6], [3, 4.4, -3.4, 3.4]], "#fffaf0"); this.flat(c, [[17.6, -0.4], [14, -3.4, 10.6, 0.6], [12, 4.2, 17, 3]], "#fffaf0");
          dot(this, c, 2, 0.8, 2.2, INK); dot(this, c, 14.2, 0.7, 2, INK); this.line(c, [[-5, 0], [0, -3.6, 5.4, 0.6]], INK, 1.8); this.line(c, [[10.4, 0.6], [14, -3.6, 18, -0.4]], INK, 1.8);
        }
        this.line(c, [[7.6, -1], [12, 5.6, 7, 6.4]], cut, 2.2);
        if (roar) { this.flat(c, [[-2, 9], [8, 7, 16.6, 8.4], [15, 18, 7.6, 18], [0, 17, -2, 9]], "#5a0d14"); this.flat(c, [[-0.6, 9.4], [8, 8, 15.4, 9], [14.6, 11.4], [8, 10.6, 0.4, 12]], "#fffaf0"); }
        else if (out || ouch) { this.flat(c, [[2, 11], [8, 8.4, 13, 11], [12, 16, 7.6, 16], [3, 16, 2, 11]], "#5a0d14"); }
        else {                                                                                                         // the grin of a man who likes ladders
          this.flat(c, [[-3, 8.6], [8, 12.6, 17.4, 7], [16, 16, 8, 16.6], [0, 16, -3, 8.6]], "#5a0d14"); this.flat(c, [[-1.4, 10], [8, 13.6, 16.2, 9], [15, 13.6, 8, 14.2], [1, 14, -1.4, 10]], "#fffaf0");
          for (const x of [3, 7, 11]) this.line(c, [[x, 11.4], [x, 14]], "#a08f88", 1); this.line(c, [[-4.6, 7], [-3.6, 9.4, -4.6, 11]], cut, 1.8);
        }
        this.line(c, [[5, 19], [8, 17.8, 11, 19]], cut, 1.8);
      });
      if (held) {
        // embers knocked loose, some of them always in the air
        if (this.mode === "ink" && !still) {
          for (let i = 0; i < 4; i++) { const e = (this.clock * 0.45 + i * 0.27) % 1; c.globalAlpha = this.alpha * Math.min(1, (1 - e) * 2); dot(this, c, r.wx - 34 + i * 21 + Math.sin(e * 7 + i * 2) * 7, -60 - ((i * 37) % 50) - e * 80, 2.4 * (1 - e * 0.5), i % 2 ? "#ffc04a" : "#ff6a2a"); }
          c.globalAlpha = this.alpha;
          if (atk > 0.2 && atk < 0.6) for (let i = 0; i < 14; i++) { const e = (atk - 0.2) / 0.4, a = -2.6 + i * 0.27, v = 34 + (i * 29) % 46; c.globalAlpha = this.alpha * (1 - e); this.at(c, 158 + Math.cos(a) * v * Math.sqrt(e) * 1.4, -86 + Math.sin(a) * v * Math.sqrt(e) * 1.3 + e * e * 50, a, () => this.flat(c, [[-6, 0], [0, -2.6], [6, 0], [0, 2.6]], i % 3 ? "#ffc04a" : "#ff6a2a")); }
          c.globalAlpha = this.alpha;
        }
      }
      const near = armTo(16, r.wx, r.wy, 1, true);
      this.at(c, near.h[0], near.h[1], held ? r.wa : near.a, () => { this.ball(c, 0, 0, 8, skin, 3.8); for (const x of [-3.6, 0, 3.6]) this.line(c, [[x, 0], [x + 0.4, 6]], cut, 1.7); });
    },
    weapon(c) {                        // it topples like a mast instead of spinning through the air
      const [x, y, a] = BUILDS.hikeshi.drop, e = clamp((this.t - 0.05) / 0.62, 0, 1), k = e * e, q = lerp(-1.75, a, k);
      matoi(this, c, lerp(30, x, k), Math.min(lerp(-90, y, k), -4 + 82 * Math.sin(q)), q, 70, 0.15, REST, 82);
    },
  });
}
