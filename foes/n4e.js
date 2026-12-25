/* Kanji Duel — two more N4 enemies on the bridge in the midnight rain: Bakegani, the samurai crab, and Rokurokubi, the long neck. */
"use strict";
{
  /* poses may carry more numbers than the usual ones; they are blended the same way */
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });
  const lerp = (a, b, e) => a + (b - a) * e;
  const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  const turn = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  const out = (f) => f.state === "defeat" && f.t > 0.55;           // eyes shut for good
  const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
  const blink = (f, every) => !calm() && f.clock % every < 0.13;
  const lag = (f, k, a, b) => clamp(-(((f.cloth[0] || [])[3] || {}).vx || 0) * k, a, b);     // how far cloth trails behind a movement
  /* the short moment after the blow: 1 fading to 0, or 0 */
  const blow = (f, a, b) => (f.state === "attack" && f.t > a && f.t < b && f.mode === "ink" && !calm() ? 1 - (f.t - a) / (b - a) : 0);

  /* ===== Bakegani: a crab with a dead samurai's scowl on its shell and one pincer far too big ===== */
  /* pincer along +x, hinge near 40; jaw = how far it gapes */
  const pincer = (f, c, p, a, jaw, k, col) => f.at(c, p[0], p[1], a, () => {
    c.scale(k, k);
    const dark = hexTint(col, -0.4), ivory = "#f8ecd2", tooth = (x, y, s, up) => f.shape(c, [[x - s, y], [x + s * 0.3, y + up * s * 1.7], [x + s, y]], ivory, 2.2 / Math.sqrt(k));
    const ink = 4 / Math.sqrt(k), body = f.cel(0, -30, 0, 30, col, dark, 0.58);
    // the thumb, which moves
    f.at(c, 40, -9, -jaw, () => {
      for (const [x, y, s] of [[17, 3.5, 4.4], [28, 2.5, 4]]) tooth(x, y, s, 1);
      f.shape(c, [[-8, -13], [14, -30, 40, -16], [56, -7, 58, 13], [46, 2, 30, 1], [14, 1, 4, 9], [-10, 6, -8, -13]], body, ink);
      f.flat(c, [[38, -15], [55, -7, 57, 11], [50, 3, 42, 1.4], [44, -6, 38, -15]], ivory);
      f.flat(c, [[-2, -14], [14, -24, 32, -16], [14, -19, -2, -9]], tint(col, 0.34));
    });
    for (const [x, y, s] of [[57, 5, 4.6], [69, 4.6, 4.2], [80, 3.4, 3.4]]) tooth(x, y, s, -1);
    f.shape(c, [[-8, -8], [2, -27, 24, -28], [44, -28, 47, -12], [48, 0, 54, 5], [74, 10, 96, -5], [92, 18, 66, 25], [40, 34, 16, 27], [-2, 20, -8, 8]], body, ink);
    f.flat(c, [[78, 6.4], [88, 3, 95, -3], [91, 14, 74, 21], [80, 14, 78, 6.4]], ivory);
    f.flat(c, [[4, -14], [10, -24, 26, -24], [38, -23, 41, -17], [22, -20, 4, -14]], tint(col, 0.34));
    f.line(c, [[8, 12], [28, 20, 48, 15]], tint(col, -0.55), 2.4);
    for (const [x, y, q] of [[14, -4, 3.4], [26, -9, 2.6], [27, 5, 3]]) { f.flat(c, [[x - q, y], [x, y - q * 2, x + q, y], [x, y + q * 1.4, x - q, y]], tint(col, -0.5)); f.flat(c, [[x - q * 0.7, y - 1], [x, y - q * 1.6, x + q * 0.7, y - 1]], tint(col, 0.4)); }
    f.ball(c, -4, 0, 9, dark, ink);
  });
  const barnacle = (f, c, x, y, a, k) => f.at(c, x, y, a, () => {
    c.scale(k, k);
    f.shape(c, [[-8, 2], [-6, -7, -3.6, -9], [3.6, -9], [6, -7, 8, 2], [0, 4, -8, 2]], f.cel(-8, 0, 8, 0, "#b6a493", "#f3e6cd", 0.42), 3);
    f.flat(c, [[-3.4, -8.4], [0, -10.6, 3.4, -8.4], [0, -5.6, -3.4, -8.4]], INK); f.line(c, [[-3, -4], [-4.4, 1]], "#8d7a70", 1.4); f.line(c, [[2.6, -4], [3.8, 1]], "#8d7a70", 1.4);
  });
  /* the face the drowned left in the shell; mood -1 asleep, 0 angry, 1 raging */
  const mask = (f, c, col, mood) => {
    const cut = tint(col, -0.66), lit = tint(col, 0.36), low = tint(col, -0.3), eye = mood > 0 ? "#ffe14d" : "#f8ecd2";
    f.flat(c, [[-30, 14], [-42, 8, -44, -2], [-54, 8, -40, 22], [-34, 24, -30, 14]], low); f.flat(c, [[30, 14], [42, 8, 44, -2], [54, 8, 40, 22], [34, 24, 30, 14]], low);
    for (const s of [-1, 1]) {
      const p = (l) => l.map((q) => q.map((v, i) => (i % 2 ? v : v * s)));
      if (mood < 0) f.line(c, p([[13, -2], [26, 5, 40, -5]]), cut, 4.4);
      else {
        f.flat(c, p([[8, -2], [24, -13, 45, -17], [44, 3, 26, 6], [13, 6, 8, -2]]), cut);
        f.flat(c, p([[14, -1], [28, -7, 40, -10], [38, 0, 26, 2.6], [18, 3, 14, -1]]), eye);
        f.flat(c, p([[21, -4.6], [28, -7.4], [28, 1.6], [22, 1]]), mood > 0 ? "#d3221c" : INK);
      }
      f.flat(c, p([[4, -8], [14, -14, 26, -23], [40, -33, 52, -26], [40, -19, 27, -11], [14, -3, 5, -1]]), cut);                          // brow and the light on it
      f.flat(c, p([[6, -9.6], [16, -17, 27, -25], [39, -33, 49, -28], [38, -25, 26, -17], [15, -9, 6, -9.6]]), lit);
      f.line(c, p([[10, 10], [22, 12, 30, 22]]), cut, 2.8); f.line(c, p([[36, 9], [44, 5, 48, -4]]), lit, 2.6);
    }
    f.flat(c, [[-5, -6], [0, -9, 5, -6], [6, 5, 12, 10], [0, 15, -12, 10], [-6, 5, -5, -6]], cut); f.flat(c, [[-3, -5], [3, -5], [4, 4, 8, 8], [0, 11, -8, 8], [-4, 4, -3, -5]], lit);
    f.line(c, [[0, -34], [0, -20]], cut, 3); f.line(c, [[-14, -34], [-8, -26, -5, -19]], cut, 2.6); f.line(c, [[14, -34], [8, -26, 5, -19]], cut, 2.6);
    f.flat(c, [[-23, 28], [-14, 15, 0, 16], [14, 15, 23, 28], [10, 24, 0, 25], [-10, 24, -23, 28]], cut);
    if (mood >= 0) f.flat(c, [[-15, 22.4], [-8, 18, 0, 18.4], [8, 18, 15, 22.4], [8, 21.4, 0, 22], [-8, 21.4, -15, 22.4]], "#f8ecd2");
    if (mood >= 0) for (const x of [-7, 0, 7]) f.line(c, [[x, 18], [x, 23]], cut, 1.6);
  };
  defineFoe({
    id: "bakegani", level: "n4", temper: "heavy", name: "化蟹", sub: "BAKEGANI · THE SAMURAI CRAB", call: "IT", size: 1.04,
    intro: "A drowned general's scowl grew into its shell, and it took over his grudges too. It approaches every kanji sideways, and still arrives.",
    colors: { foe: "#ff7043", deep: "#8c2a14", glow: "#ffe0c4", slab: "#7c2614", under: "#12233f", name: "#fff1da" },
    palette: { robe: "#e2532b", trim: "#f8ecd2", skin: "#e2532b", helm: "#7a2016", crest: "#f8ecd2", cloth: "#8e1c3c" },
    crest: [
      { fill: "#e2532b", stroke: "#1a0f1e", "stroke-width": "3", d: "M33 20 25-2 33-4 42 18ZM67 20 75-2 67-4 58 18Z" },
      { fill: "#f8ecd2", stroke: "#1a0f1e", "stroke-width": "3", d: "M18-9A10 10 0 1 1 38-9 10 10 0 1 1 18-9ZM62-9A10 10 0 1 1 82-9 10 10 0 1 1 62-9Z" },
      { fill: "#1a0f1e", d: "M24-9A5 5 0 1 1 34-9 5 5 0 1 1 24-9ZM66-9A5 5 0 1 1 76-9 5 5 0 1 1 66-9Z" },
      { fill: "#e2532b", stroke: "#1a0f1e", "stroke-width": "3", d: "M30 14Q12 4 4 24-8 44 4 62 14 84 34 90 50 96 66 90 86 84 96 62 108 44 96 24 88 4 70 14 60 20 50 14 40 20 30 14Z" },
      { fill: "#8c2a14", d: "M50 14Q60 20 70 14 88 4 96 24 108 44 96 62 86 84 66 90 58 93 50 93Z", opacity: ".55" },
      { fill: "#4a1016", d: "M44 48Q28 32 6 28L8 40Q14 60 34 60ZM56 48Q72 32 94 28L92 40Q86 60 66 60Z" },
      { fill: "#ffa27a", d: "M45 44Q28 26 6 22L7 31Q28 34 43 50ZM55 44Q72 26 94 22L93 31Q72 34 57 50Z" },
      { fill: "#f8ecd2", d: "M15 42 39 53Q30 60 20 54ZM85 42 61 53Q70 60 80 54Z" },
      { fill: "#1a0f1e", d: "M26 47 33 50 31 57 25 56ZM74 47 67 50 69 57 75 56Z" },
      { fill: "#ffa27a", d: "M45 46H55L62 66Q50 72 38 66Z" },
      { fill: "#4a1016", d: "M22 88Q30 72 50 72 70 72 78 88 64 84 50 85 36 84 22 88Z" },
      { fill: "#f8ecd2", d: "M33 81Q40 75 48 75V81ZM67 81Q60 75 52 75V81Z" },
    ],
    build: { leg: [36, 50], arm: [33, 33], spine: 40, neck: 8, chains: [[1, -20, 4, 9, 0.4]], gap: 176, size: 1, hop: 7 },
    poses: {
      idle:   more({ jaw: 0.42, oa: -1.75, oj: 0.4 }, -6, -62, 0, 0, 78, -62, -1.2, 84, 0, -84, 0, -82, -66),
      coil:   more({ jaw: 1.12, oa: -2.3, oj: 0.7 }, -18, -50, -0.2, 0, 58, -104, -1.0, 78, 0, -92, 0, -92, -52),
      dash:   more({ jaw: 1.12, oa: -2.5, oj: 0.5 }, 0, -62, 0.06, 0, 92, -96, -0.42, 90, -4, -82, -4, -84, -80),
      strike: more({ jaw: 0.02, oa: -2.6, oj: 0.2 }, 8, -58, 0.13, 0, 112, -80, 0.02, 98, 0, -78, 0, -72, -92),
      follow: more({ jaw: -0.02, oa: -2.5, oj: 0.2 }, 10, -54, 0.17, 0, 112, -68, 0.1, 98, 0, -78, 0, -74, -82),
      hit:    more({ jaw: 0.85, oa: -0.9, oj: 0.9 }, -18, -64, -0.26, 0, 60, -96, -1.75, 74, -5, -90, 0, -98, -92),
      win:    more({ jaw: 0.75, oa: -1.3, oj: 0.7 }, -4, -74, -0.04, 0, 72, -98, -1.3, 78, 0, -80, 0, -74, -106),
      fall:   more({ jaw: 0.7, oa: 3.0, oj: 0.6 }, -52, -50, 0, 0, 10, -33, 0.03, 84, 0, -84, 0, -118, -25),
    },
    draw(c, S) {
      const { r, P } = S, col = P.robe, dim = hexTint(col, -0.36), ivory = P.trim, down = fallen(this, r), shut = out(this), win = this.state === "win";
      /* it does not fall like a man: it hops and lands on its back, so everything is worked out upright */
      const e = clamp((down - 0.15) / 0.75, 0, 1), cos = Math.cos(e * Math.PI), sy = Math.abs(cos) < 0.36 ? (cos < 0 ? -0.36 : 0.36) : cos;
      const cx = r.hx, cy = r.hy - Math.sin(e * Math.PI) * 44, on = (x, y) => { const p = turn([x, y * sy], r.torso); return [cx + p[0], cy + p[1]]; };
      const busy = this.state === "attack" && !calm(), step = this.offset(r) / 13 + this.t * 24;
      c.save(); c.rotate(-r.tilt); c.translate(0, -r.lift * down);

      // the torn war banner; when the crab goes over it is left standing in the planks
      const gust = lag(this, 0.03, -16, 16), w1 = wave(this, 2.1) * 3, w2 = wave(this, 2.1, -1.3) * 4;
      const base = lerp2(on(-30, -34), [-152, -5], e), lean = lerp(r.torso - 0.12, -0.2, e);
      this.at(c, base[0], base[1], lean, () => {
        this.shape(c, [[-2.2, 6], [-2.2, -94], [2.2, -94], [2.2, 6]], "#5a3a2a", 3.4);
        c.translate(0, 10); const g = gust * (1 - e), x = -g, cloth = [[-1, -96], [-38, -94], [-41 + x * 0.4 + w1, -70, -39 + x + w1, -46], [-37 + x + w2, -32], [-31 + x + w2, -40], [-26 + x + w2, -22], [-18 + x * 0.8 + w2, -34], [-13 + x * 0.6 + w2, -18], [-6 + x * 0.4 + w1, -30], [-1, -36]];
        this.shape(c, cloth, this.cel(-42, 0, 0, 0, tint(P.cloth, -0.38), P.cloth, 0.34));
        if (this.mode === "ink") {
          const q = x * 0.4 + w1 * 0.6;                                                 // swallowtail butterfly of the Heike
          for (const s of [-1, 1]) { this.flat(c, [[-20 + q, -68], [-20 + q + s * 6, -86, -20 + q + s * 14, -82], [-20 + q + s * 16, -72, -20 + q, -66]], ivory); this.flat(c, [[-20 + q, -67], [-20 + q + s * 14, -68, -20 + q + s * 11, -57], [-20 + q + s * 6, -54, -20 + q, -64]], ivory); }
          this.line(c, [[-20 + q, -74], [-20 + q, -58]], INK, 2.2);
          this.line(c, [[-33 + x * 0.5 + w1, -52], [-30 + x * 0.7 + w1, -44]], INK, 2.6);
        }
        this.shape(c, [[-41, -99], [4, -101], [4, -96], [-41, -94]], "#5a3a2a", 3);
        this.ball(c, 0, -106, 4.6, "#e9b64a", 3);
      });

      // six legs, the middle ones first; they paddle when it runs and curl up when it is over
      for (const i of [0, 1, 2]) for (const s of [-1, 1]) {
        const hip = on(s * (28 + i * 11), 16 - i * 4), lift = busy ? Math.max(0, Math.sin(step + i * 2.1 + (s > 0 ? 1.4 : 0))) * 9 * clamp((this.dur - this.t) / 0.15, 0, 1) : 0;
        const up = [(s > 0 ? r.fx : r.bx) - s * (2 - i) * 25, (s > 0 ? r.fy : r.by) - lift], limp = [cx + s * (10 + i * 17), cy - 62 + i * 9 + (shut ? wave(this, 9, i * 2 + s) * 1.6 * Math.max(0, wave(this, 1.1)) : 0)];
        const foot = lerp2(up, limp, e), L1 = 34 + i * 5, L2 = 50 + i * 5, k0 = joint(hip[0], hip[1], foot[0], foot[1], L1, L2, -s), k1 = joint(hip[0], hip[1], foot[0], foot[1], L1 * 0.95, L2 * 0.72, s), kn = lerp2(k0, k1, e);
        const m = lerp2(kn, foot, 0.5), tone = i === 1 ? hexTint(col, -0.2) : i ? col : dim, d = Math.hypot(foot[0] - m[0], foot[1] - m[1]) || 1;
        this.at(c, m[0], m[1], Math.atan2(foot[1] - m[1], foot[0] - m[0]), () => {
          this.shape(c, [[-3, -5.6], [d * 0.6, -4, d, 0], [d * 0.6, 4, -3, 5.6]], this.cel(0, -5, 0, 5, tone, tint(tone, -0.42), 0.55), 3.8);
          this.flat(c, [[d * 0.62, -3], [d, 0], [d * 0.62, 3]], ivory);
        });
        this.limb(c, kn, m, 7, 6, tone, 1.05); this.limb(c, hip, kn, 10.5, 8, tone, 1.12);
        this.ball(c, kn[0], kn[1], 4, tint(tone, 0.25), 0.1);
      }

      const small = [r.ox, r.oy], sh2 = on(-48, 6), el2 = joint(sh2[0], sh2[1], small[0], small[1], 24, 24, e > 0.5 ? 1 : -1);
      const shell = () => {
        // underside with the jaws, then eyes, then the shell over both
        this.shape(c, [[-40, 14], [40, 14], [38, 36, 18, 42], [0, 46, -18, 42], [-38, 36, -40, 14]], this.cel(-36, 0, 38, 0, "#bfa78f", ivory, 0.36));
        this.line(c, [[-12, 30], [-9, 38, -13, 43]], "#8d7a70", 2); this.line(c, [[12, 30], [9, 38, 13, 43]], "#8d7a70", 2); this.line(c, [[0, 32], [0, 44]], "#8d7a70", 2);
        const look = wave(this, 1.3) * 0.07, lid = blink(this, 3.7);
        const eyes = () => { for (const s of [-1, 1]) this.at(c, s * 15, -38, s * 0.2 + look + s * 1.15 * e + (busy ? -0.2 : 0), () => {
          this.shape(c, [[-4, 6], [-3.4, -18], [3.4, -18], [4, 6]], s < 0 ? dim : col, 3.8);
          this.ball(c, 0, -23, 9.4, s < 0 && !shut ? "#e3d3bb" : "#fff8e6", 3.8);
          if (this.state === "defeat" || this.state === "hit") { this.line(c, [[-4.6, -27.6], [4.6, -18.4]], INK, 2.8); this.line(c, [[4.6, -27.6], [-4.6, -18.4]], INK, 2.8); }
          else if (win) this.line(c, [[-6, -20], [0, -31, 6.4, -20]], INK, 3.2);
          else if (lid) this.line(c, [[-7, -22], [0, -19, 7, -22]], INK, 3);
          else {
            if (this.mode === "ink") { c.beginPath(); c.arc(3.4, -21.6, 4.2, 0, Math.PI * 2); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(4.8, -23.4, 1.4, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill(); }
            this.flat(c, [[-9.4, -25], [-6, -33, 2, -32.6], [9, -31, 9.4, -22.6], [0, -26, -9.4, -25]], s < 0 ? dim : col);
          }
        }); };
        if (sy > 0) eyes();
        this.shape(c, [[-26, -44], [-46, -54, -54, -38], [-74, -24, -69, -2], [-66, 22, -38, 32], [0, 42, 38, 32], [66, 22, 69, -2], [74, -24, 54, -38], [46, -54, 26, -44], [18, -38, 11, -43], [0, -38, -11, -43], [-18, -38, -26, -44]], this.cel(-62, -20, 58, 20, dim, col, 0.24), 4.4);
        this.flat(c, [[-69, 2], [-62, 20, -38, 27], [0, 37, 38, 27], [62, 20, 69, 2], [64, 23, 38, 32], [0, 42, -38, 32], [-64, 23, -69, 2]], tint(col, -0.46));
        this.flat(c, [[28, -41], [44, -50, 51, -37], [64, -28, 66, -12], [58, -26, 46, -34], [40, -39, 28, -41]], tint(col, 0.36));
        mask(this, c, col, shut ? -1 : this.state === "attack" && this.t > 0.05 && this.t < 0.6 || win ? 1 : 0);
        for (const [x, y] of [[-60, -8], [-57, 4], [60, -2], [56, 9]]) this.flat(c, [[x - 2.6, y], [x, y - 4, x + 2.6, y], [x, y + 3, x - 2.6, y]], tint(col, -0.6));
        barnacle(this, c, -50, -36, -0.6, 1.15); barnacle(this, c, -62, -23, -1, 0.85); barnacle(this, c, 47, 29, 2.6, 0.75);
        if (sy < 0) eyes();                                                            // they flop down over the rim
      };
      c.save(); c.translate(cx, cy); c.rotate(r.torso); c.scale(1, sy); shell(); c.restore();

      // foam at the mouth, and bubbles that drift off and burst
      const mouth = on(4, 41);
      if (!shut) for (const [x, y, q] of [[-9, 0, 4], [9, 1, 4.6], [-1, 2.4, 5.6], [16, -2, 3]]) { const g = 1 + wave(this, 3, x) * 0.14; this.ball(c, mouth[0] + x, mouth[1] + y, q * g, "#dff3fb", 2.6); this.flat(c, [[mouth[0] + x - q * 0.5, mouth[1] + y - q * 0.1], [mouth[0] + x - q * 0.3, mouth[1] + y - q * 0.8, mouth[0] + x + q * 0.4, mouth[1] + y - q * 0.6]], "#ffffff"); }
      if (this.mode === "ink" && down < 0.2) for (const [k, x, q] of [[0, 22, 4], [0.34, 34, 5.4], [0.68, 16, 3.2], [0.85, 44, 2.8]]) {
        const u = calm() ? k * 0.6 + 0.2 : (this.clock * (win ? 0.7 : 0.4) + k) % 1, bx = mouth[0] + x - 16 + Math.sin(u * 9 + k * 5) * 3 + u * 26, by = mouth[1] + 4 - u * 24;
        c.globalAlpha = this.alpha * Math.min(1, (1 - u) * 3, u * 8); c.beginPath(); c.arc(bx, by, q * (0.6 + u * 0.6), 0, Math.PI * 2); c.strokeStyle = "#e9fbff"; c.lineWidth = 1.8; c.stroke();
        this.flat(c, [[bx - q * 0.5, by - q * 0.2], [bx - q * 0.4, by - q * 0.7, bx + 0.4, by - q * 0.6]], "#ffffff"); c.globalAlpha = this.alpha;
      }

      // the ordinary pincer
      this.limb(c, sh2, el2, 8.6, 7, dim, 1.1); this.limb(c, el2, small, 7.4, 6, hexTint(col, -0.2), 1.1);
      const snip = win ? Math.max(0, wave(this, 11)) * 0.5 : this.state === "idle" && this.clock % 2.9 < 0.4 && !calm() ? Math.abs(Math.sin(this.clock * 16)) * 0.4 : 0;
      pincer(this, c, small, r.oa, r.oj - snip, 0.5, hexTint(col, -0.2));

      // the other one
      const sh = on(48, 8), dx = r.wx - sh[0], dy = r.wy - sh[1], far = Math.min(1, 65 / (Math.hypot(dx, dy) || 1)), h = [sh[0] + dx * far, sh[1] + dy * far], el = joint(sh[0], sh[1], h[0], h[1], 33, 33, 1);
      this.limb(c, sh, el, 13, 11, col, 1.12); this.limb(c, el, h, 11.5, 10, col, 1.12);
      pincer(this, c, h, r.wa, r.jaw + (win ? Math.max(0, wave(this, 11, 1.5)) * -0.55 : this.state === "idle" ? wave(this, 1.3) * 0.07 : 0), 1, col);
      const k = blow(this, 0.2, 0.42);
      if (k) this.at(c, h[0] + 90, h[1] - 4, 0, () => {                                // CHAK
        c.globalAlpha = this.alpha * Math.min(1, k * 2);
        for (let i = 0; i < 9; i++) this.at(c, 0, 0, i * 0.7 + 0.2, () => { const a = 15 + (1 - k) * 18, l = (i % 2 ? 15 : 26) * k; this.flat(c, [[a, -3 * k], [a + l, 0], [a, 3 * k]], i % 2 ? "#ffffff" : "#ffd9a0"); });
        c.globalAlpha = this.alpha;
      });
      if (k) for (const [x, v] of [[96, 1], [74, 0.5], [-66, -0.6], [-88, -1.2]]) {     // puddle water thrown up by the feet
        const g = 1 - k, px = x + v * g * 34, py = -5 - g * 60 + g * g * 62; c.globalAlpha = this.alpha * Math.min(1, k * 1.6);
        this.flat(c, [[px, py - 5], [px + 4.6, py + 2, px, py + 4], [px - 4.6, py + 2, px, py - 5]], "#bfe6f5"); c.globalAlpha = this.alpha;
      }
      c.restore();
    },
  });

  /* ===== Rokurokubi: a tavern lady whose neck goes for a walk ===== */
  const NECK = 18;
  /* n points at even steps along a smooth curve through P */
  const spline = (P, n) => {
    const raw = [[P[0][0], P[0][1], 0]];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)];
      for (let k = 1; k <= 8; k++) {
        const t = k / 8, q = [0, 1].map((j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t)), l = raw[raw.length - 1];
        raw.push([q[0], q[1], l[2] + Math.hypot(q[0] - l[0], q[1] - l[1])]);
      }
    }
    const all = raw[raw.length - 1][2], res = []; let j = 1;
    for (let i = 0; i < n; i++) {
      const w = all * i / (n - 1); while (j < raw.length - 1 && raw[j][2] < w) j++;
      const a = raw[j - 1], b = raw[j]; res.push(lerp2(a, b, Math.max(0, Math.min(1, (w - a[2]) / ((b[2] - a[2]) || 1)))));
    }
    return res;
  };
  /* a pose that also carries the way of the neck, counted from the collar in upright directions; ha = angle of the head, m = mouth */
  const long = (pts, ha, m, ...n) => { const o = { ha, m }; spline([[0, 0], ...pts], NECK + 1).slice(1).forEach(([x, y], i) => { o["x" + i] = x; o["y" + i] = y; }); return more(o, ...n); };
  /* the neck, laid down piece by piece from the collar up, so that it can lie over itself in loops; always lit from above */
  const neck = (f, c, pts, w0, w1, skin, shade) => {
    const n = pts.length, step = 4, over = 2 + Math.ceil(5 / (Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) || 1)), run = (from, to, dx, dy) => { c.beginPath(); for (let i = Math.max(0, from); i <= to; i++) c[i === Math.max(0, from) ? "moveTo" : "lineTo"](pts[i][0] + dx, pts[i][1] + dy); };
    c.save(); c.lineCap = "butt";
    for (let i = 0; i < n - 1; i += step) {
      const to = Math.min(n - 1, i + step), w = lerp(w0, w1, i / (n - 1)), draw = (back, wide, col, dx = 0, dy = 0) => { run(i - back, to, dx, dy); c.strokeStyle = col; c.lineWidth = wide; c.stroke(); };
      draw(1, w * 2 + 4, f.mode === "ink" ? INK : f.mode === "rim" ? "#ffd48a" : "#ffffff");
      if (f.mode !== "ink") continue;
      draw(2, w * 2 - 0.4, shade); draw(over, w * 1.36, skin, w * 0.14, -w * 0.28);
    }
    c.restore();
  };
  /* where it ends up: two loops on the planks beside her, the head on top */
  const LOOPS = [[-8, 6], ...Array.from({ length: 16 }, (_, i) => { const a = 0.6 + i * 0.785; return [-39 + Math.cos(a) * 28, 3 + Math.sin(a) * 11 - i * 1.9]; }), [-32, -36]];
  /* cloth that hangs from a forearm; len = how long, d = how far it trails */
  const sleeve = (f, c, r, arm, w, len, d, col, dark, edge) => {
    const g = [Math.sin(r.tilt), Math.cos(r.tilt)], { el, h } = arm, a = lerp2(el, h, 0.7), l = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1;
    const n = [(h[1] - el[1]) / l * w, -(h[0] - el[0]) / l * w], p = [a[0] + g[0] * len + d, a[1] + g[1] * len], q = [el[0] + g[0] * len * 0.86 + d * 1.3 - 5 * g[1], el[1] + g[1] * len * 0.86];
    f.shape(c, [[el[0] + n[0], el[1] + n[1]], [a[0] + n[0], a[1] + n[1]], p, [q[0], q[1] + 4, q[0], q[1]], [el[0] - 8 * g[1], el[1] + 4, el[0] + n[0], el[1] + n[1]]], col);
    f.flat(c, [el, a, [p[0] - 1, p[1] - 2], [q[0] + 1, q[1] - 1]], dark);
    f.line(c, [[a[0] + n[0] * 0.8, a[1] + n[1] * 0.8], [p[0] - 1, p[1] - 1], [q[0] + 2, q[1]]], edge, 3.2);
    return { p, q };
  };
  const bloom = (f, c, x, y, q, col, heart) => { if (f.mode !== "ink") return; c.fillStyle = col; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; c.moveTo(x, y); c.arc(x + Math.cos(a) * q * 0.62, y + Math.sin(a) * q * 0.62, q * 0.5, 0, 6.3); } c.fill(); c.fillStyle = heart; c.beginPath(); c.arc(x, y, q * 0.3, 0, 6.3); c.fill(); };
  defineFoe({
    id: "rokuro", level: "n4", temper: "steady", name: "轆轤", sub: "ROKUROKUBI · THE LONG NECK", call: "HER", size: 1.06,
    intro: "By day she pours the tea. By night her head wanders off to see what the guests are reading. She has been looking over your shoulder since N5.",
    colors: { foe: "#c77dff", deep: "#5b2489", glow: "#f3dcff", slab: "#4c1f73", under: "#0f1633", name: "#fff4e2" },
    palette: { robe: "#8a45b8", trim: "#f2bf4e", skin: "#fbeadb", helm: "#1d1428", crest: "#f2bf4e", cloth: "#d9354f" },
    crest: [
      { fill: "#fbeadb", stroke: "#1d1428", "stroke-width": "3", d: "M42 78Q42 96 24 98 0 100 2 78 4 62 18 66L18 76Q12 74 12 80 13 88 24 87 32 86 31 70Z" },
      { fill: "#1d1428", d: "M50-2Q92 0 90 40 90 58 78 64L70 44H30L22 64Q10 58 10 40 8 0 50-2Z" },
      { fill: "#1d1428", d: "M28 0Q22-20 50-20 78-20 72 0Z" },
      { fill: "#d9354f", d: "M42-20H58V-6H42Z" },
      { fill: "#f2bf4e", stroke: "#1d1428", "stroke-width": "2", d: "M30 8Q50-8 70 8L66 15Q50 4 34 15ZM74 2 104-14 107-9 78 9ZM26 2-4-14-7-9 22 9ZM80 14 108 8 109 14 82 20ZM20 14-8 8-9 14 18 20Z" },
      { fill: "#fbeadb", d: "M24 44Q30 22 50 22 70 22 76 44L74 64Q68 84 50 92 32 84 26 64Z" },
      { fill: "#d9b2c4", d: "M50 22Q70 22 76 44L74 64Q68 84 50 92Z", opacity: ".75" },
      { fill: "#1d1428", d: "M28 40Q38 34 46 42L45 45Q37 40 29 44ZM72 40Q62 34 54 42L55 45Q63 40 71 44Z" },
      { fill: "#1d1428", d: "M26 50Q37 46 46 55 36 60 26 50ZM74 50Q63 46 54 55 64 60 74 50Z" },
      { fill: "#ffd23f", d: "M34 51 41 54 35 56ZM66 51 59 54 65 56Z" },
      { fill: "#8e1230", d: "M27 63Q50 72 73 63 70 86 50 88 30 86 27 63Z" },
      { fill: "#fff8e6", d: "M29 65 38 68 35 75ZM39 68 48 69 44 78ZM52 69 61 68 56 78ZM62 68 71 65 65 75ZM36 83 41 75 46 86ZM54 86 59 75 64 83Z" },
    ],
    build: { leg: [30, 30], arm: [25, 26], spine: 40, neck: 10, chains: [[0.4, -14, 8, 8.4, 0.35]], gap: 166, size: 1, hop: 9, drop: [22, -5, 0.05] },
    poses: {
      idle:   long([[3, -12], [-9, -23], [-35, -25], [-55, -36], [-54, -56], [-34, -66], [-12, -57], [7, -43], [26, -45]], 0.06, 0, -4, -53, 0.05, 0, 40, -76, -0.42, 22, 0, -30, 0, 14, -62),
      coil:   long([[-5, -10], [-26, -13], [-52, -17], [-67, -35], [-60, -58], [-40, -68], [-22, -58], [-18, -42], [-3, -40]], -0.22, 0.45, -16, -47, -0.16, 0, 34, -92, -0.9, 26, 0, -42, 0, 30, -66),
      dash:   long([[-3, -13], [-14, -30], [-10, -52], [8, -64], [28, -58], [38, -44], [48, -38], [58, -42], [70, -48]], -0.1, 1, 6, -50, 0.3, 0, 28, -58, 0.2, 40, -5, -46, -6, -30, -80),
      strike: long([[-1, -14], [-4, -34], [8, -54], [30, -62], [50, -52], [66, -36], [82, -26], [100, -24], [118, -26]], 0.14, 1, 14, -47, 0.36, 0, 20, -46, 0.7, 48, 0, -50, 0, -36, -88),
      follow: long([[0, -14], [-1, -34], [12, -52], [33, -57], [52, -44], [68, -28], [84, -20], [101, -18], [118, -18]], 0.3, 0.55, 14, -46, 0.4, 0, 20, -46, 0.8, 48, 0, -50, 0, -34, -84),
      hit:    long([[3, -12], [19, -23], [23, -43], [5, -57], [-14, -48], [-24, -33], [-40, -30], [-53, -38], [-58, -52]], -0.55, 0.35, -14, -51, -0.36, 0, 24, -88, -1.2, 26, -4, -40, 0, 34, -64),
      win:    long([[4, -12], [12, -30], [3, -52], [-20, -62], [-43, -47], [-30, -27], [-6, -29], [15, -36], [30, -48]], -0.12, 0.3, -3, -55, -0.04, 0, 42, -88, -0.7, 20, 0, -28, 0, 44, -60),
      fall:   long(LOOPS, -0.42, 0.25, 2, -58, 0.02, 0, 24, -76, 0, 14, -4, 2, 0, 28, -96),
    },
    draw(c, S) {
      const { r, P } = S, robe = P.robe, dim = hexTint(robe, -0.4), skin = P.skin, pale = "#cfa3b4", gold = P.trim, red = P.cloth, down = fallen(this, r), go = this.state === "attack" ? clamp(Math.min(this.t / 0.08, (this.dur - this.t) / 0.16), 0, 1) : 0;
      const drift = lag(this, 0.006, -4, 16), shut = out(this), world = (draw) => this.at(c, 0, 0, -r.tilt, draw);
      // big bow of the sash at her back, with two loose ends
      this.ribbon(c, S, 0, 13, 17, gold, tint(gold, -0.34), false);
      const far = this.arm(c, S, -7, [r.ox, r.oy], 8.2, 4.8, dim, tint(skin, -0.25));
      sleeve(this, c, r, far, 7, 30 - down * 14, -go * 12, dim, tint(dim, -0.3), tint(red, -0.3));
      this.handOn(c, far.h, "#dcbcb8", 4.8);
      this.at(c, r.hx, r.hy, r.torso, () => {
        const f = wave(this, 1.7) * 0.05; c.scale(1 - 0.6 * down, 1);                  // she lies on it in the end
        for (const [a, y, k] of [[0.5 + f, -8, 0.92], [-0.42 - f, -13, 1.05]]) this.at(c, -12, y, a, () => {
          c.scale(k, k);
          this.shape(c, [[2, -5], [-14, -20, -30, -15], [-40, -8, -36, 6], [-30, 16, -14, 9], [-4, 6, 2, 5]], this.cel(0, -16, 0, 14, gold, tint(gold, -0.36), 0.55));
          this.flat(c, [[-31, -11], [-37, -5, -33, 6], [-27, 9, -26, 0], [-26, -8, -31, -11]], tint(gold, -0.6));
          this.line(c, [[-2, 0], [-12, -6, -21, -9]], "#a8641f", 2);
        });
      });
      // gown: crimson lining under plum, wisteria hanging down it
      const { hx, hy, fx, fy, bx, by } = r, b = bx - 16 - drift, y0 = Math.max(fy, by) - 1;
      this.shape(c, [[fx - 2, fy - 9], [fx + 17, fy - 9, fx + 21, fy - 2], [fx - 4, fy - 2]], skin, 3.4); this.shape(c, [[fx - 4, fy - 2.6], [fx + 24, fy - 2.6], [fx + 22, fy + 1], [fx - 4, fy + 1]], "#3a2238", 2.6);
      this.shape(c, [[hx - 10, hy + 6], [hx + 12, hy + 4], [fx + 10, (hy + fy) * 0.45, fx + 12, fy - 2], [(fx + b) / 2, y0 + 3, b - 7, by - 1], [hx - 22, hy * 0.5, hx - 10, hy + 6]], this.cel(-40, 0, 30, 0, tint(red, -0.4), red, 0.5));
      this.shape(c, [[hx - 13, hy - 5], [hx + 12, hy - 5], [lerp(hx, fx, 0.7) + 13, (hy + fy) * 0.5, fx + 5, fy - 8], [(fx + b) / 2 + 4, y0 - 3, b, by - 6], [lerp(hx, bx, 0.5) - 18, (hy + by) * 0.5, hx - 13, hy - 5]], this.cel(-28, 0, 22, 0, dim, robe, 0.42));
      if (this.mode === "ink") {
        this.line(c, [[hx + 6, hy + 4], [lerp(hx, fx, 0.7) + 4, (hy + fy) * 0.5, fx - 8, fy - 8]], tint(robe, -0.5), 2.2);
        for (const [k, u, n] of [[0.02, 0.2, 5], [0.42, 0.3, 5], [0.76, 0.14, 6]]) for (let i = 0; i < n; i++) {
          const v = u + i * 0.105, x = lerp(lerp(hx - 11, b + 4, v), lerp(hx + 10, fx + 3, v), k + 0.1), y = lerp(hy, y0 - 6, v), q = 5.4 - i * 0.7;
          c.fillStyle = i % 2 ? "#e6c4ff" : "#c99af0"; c.beginPath(); c.arc(x - q * 0.5, y, q * 0.62, 0, 6.3); c.arc(x + q * 0.5, y + 1.4, q * 0.62, 0, 6.3); c.fill();
        }
      }
      // where the neck starts, the points it runs through and where it ends; the head hangs on that end
      const root = turn(S.spine(-1, S.B.spine - 5), r.tilt), pts = [root];
      for (let i = 0; i < NECK; i++) { const s = (1 - down) * (1 - go * 0.8) * (i + 1) / NECK; pts.push([root[0] + r["x" + i] + wave(this, 1.5, -i * 0.55) * 4.4 * s, root[1] + r["y" + i] + wave(this, 1.9, -i * 0.7) * 3.2 * s]); }
      const line = spline(pts, 65), end = line[64];
      this.at(c, r.hx, r.hy, r.torso, () => {                                         // the back of the collar, pulled low
        this.shape(c, [[-16, -30], [-20, -42, -12, -46], [0, -42, 13, -40], [12, -28]], red); });
      world(() => neck(this, c, line, 7.6, 6.2, skin, pale));
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-13, 4], [-18, -20, -17, -36], [-15, -41, -10, -38], [-4, -30, 3, -30], [9, -32, 12, -39], [16, -38, 15, -30], [16, -14, 12, 4], [0, 8, -13, 4]], this.cel(-16, 0, 16, 0, dim, robe, 0.4));
        this.line(c, [[-14, -37], [-7, -27, -1, -17]], "#fff3e4", 4.4); this.line(c, [[-10.6, -37], [-4, -28, 2, -20]], red, 2.6);
        this.line(c, [[12.6, -37], [9, -28, 0, -17]], "#fff3e4", 4.4);
        this.shape(c, [[-14.6, -17], [14.6, -17], [13.4, 2], [-13.6, 2]], this.cel(-14, 0, 14, 0, tint(gold, -0.36), gold, 0.36), 3.6);
        this.line(c, [[-13, -7.6], [14, -7.6]], red, 3.6); bloom(this, c, 5, -7.6, 5.6, "#fff3e4", red);
      });
      const hand = this.arm(c, S, 7, [r.wx, r.wy], 0.1, 0.1, robe, skin).h;           // measured first: the pipe lies behind the fingers
      if (this.holds()) this.weapon(c, hand[0], hand[1], r.wa);
      const near = this.arm(c, S, 7, hand, 9.4, 5, robe, skin), hem = sleeve(this, c, r, near, 7.6, 34 - down * 18, -go * 14 + wave(this, 1.5) * 1.4, robe, dim, red);
      const heart = lerp2(lerp2(near.el, near.h, 0.35), lerp2(hem.p, hem.q, 0.5), 0.55); bloom(this, c, heart[0], heart[1], 7, "#e6c4ff", gold);
      this.handOn(c, near.h, skin, 5.2);
      this.line(c, [[near.h[0] - 1, near.h[1] - 3], [near.h[0] + 3, near.h[1] - 1]], tint(skin, -0.4), 1.4);

      // the head, joined to the end of the neck just behind the jaw
      world(() => this.at(c, end[0], end[1], r.ha + wave(this, 1.5, -5) * 0.06 * (1 - down) * (1 - go), () => {
        const k = 1.3 + 0.18 * go * r.m, m = r.m, d = m * 13, wild = m > 0.7;
        c.scale(k, k); c.translate(1, -9);
        const hair = this.cel(-10, -26, 8, 2, "#4a3a63", P.helm, 0.3), pin = (x, y, a, l, drop) => this.at(c, x, y, a, () => {
          this.shape(c, [[0, -1.3], [l, -1.9], [l + 3, 0], [l, 1.9], [0, 1.3]], gold, 2.6);
          if (drop) this.at(c, l - 1, 0, -a - r.ha + wave(this, 3, l) * 0.2 - go * 0.6, () => { this.line(c, [[0, 1], [0, 8]], gold, 1.6); this.ball(c, 0, 9.4, 2.4, red, 2); });
        });
        pin(-9, -15, -2.72, 17, true); pin(-9, -19, -2.3, 14, false);
        this.shape(c, [[-3, 4], [-10, 13, -18, 7], [-23, 1, -17, -6], [-10, -12, -3, 4]], hair, 3.4);                     // roll at the nape
        this.shape(c, [[-14, -17], [-19, -31, -6, -32], [9, -33, 7, -21], [-2, -14, -14, -17]], hair, 3.4);               // knot on top
        this.shape(c, [[-7, -33], [0, -34], [-1, -19], [-8, -18]], red, 2.6);
        this.shape(c, [[-7, -9], [8, -13], [14.4, -5], [14.6, 2], [13.6, 8 + d * 0.8, 8, 14 + d], [3, 15 + d, -1, 10 + d * 0.5], [-6, 6, -7, -9]], this.cel(-7, 0, 14, -2, pale, skin, 0.32), 3.6);
        if (m < 0.2) this.flat(c, [[-1, 5], [3, 3.4, 6, 5], [2, 7.4, -1, 5]], "#f0a0ac");
        if (this.state === "defeat" || this.state === "hit") for (const x of [4, 12]) { this.line(c, [[x - 2.6, -4.6], [x + 2, 0.4]], INK, 2.2); this.line(c, [[x + 2, -4.6], [x - 2.6, 0.4]], INK, 2.2); }
        else if (wild) {
          this.shape(c, [[-2, -6.4], [4, -8, 8.6, -3], [8, 2, 3, 1.4], [-1, 0, -2, -6.4]], "#ffe14d", 2.4); this.shape(c, [[14.8, -6], [12, -6, 10.8, -2.6], [11, 1, 14.8, 0]], "#ffe14d", 2.2);
          this.flat(c, [[4, -5], [6.2, -3, 4.4, -0.4], [2.6, -3, 4, -5]], INK); this.flat(c, [[13.2, -4.6], [14.6, -3, 13.2, -0.8], [12, -3, 13.2, -4.6]], INK);
          this.line(c, [[-2.4, -9.4], [4, -9, 9, -4]], INK, 2.8); this.line(c, [[15, -8.4], [12, -7.6, 10.6, -4]], INK, 2.6);
        } else {
          const lid = blink(this, 4.3) || this.state === "win";
          this.line(c, [[0, -9], [4, -11.4, 7.6, -8.8]], INK, 1.8); this.line(c, [[11.4, -8.8], [13, -10, 14.4, -8.6]], INK, 1.6);
          if (lid) { this.line(c, [[0, -1.4], [4, -5, 7.6, -1.6]], INK, 2.2); this.line(c, [[11, -1.8], [12.6, -4, 14.2, -1.8]], INK, 2); }
          else {
            this.flat(c, [[-0.4, -3.6], [4, -6, 8, -2], [4.4, 1.2, -0.4, -3.6]], INK); this.flat(c, [[14.4, -3.6], [12, -4.6, 10.8, -1.8], [13, 0.4, 14.6, -1.2]], INK);
            this.flat(c, [[3, -3], [6.2, -2.4], [4, -0.6]], "#e9b0ff"); this.flat(c, [[12.2, -3], [13.6, -2.4], [12.4, -1]], "#e9b0ff");
            this.line(c, [[-2.4, -4.6], [2, -6, 8, -2.4]], red, 1.4);
          }
        }
        if (m > 0.2) {                                                                  // the smile goes on, up to the ear
          const y = 5.4 + d;
          this.flat(c, [[-3.6, 2], [6, 6, 14.8, 3], [14.4, 5 + d * 0.7, 8.4, y + 5], [2, y + 5, -3.6, 2]], "#5c0a1e");
          this.flat(c, [[3, y + 1], [7, y - 3, 11, y + 0.6], [8, y + 4, 3, y + 1]], red);
          for (let i = 0; i < 5; i++) { const x = -1.6 + i * 3.5, t = 3.4 + Math.sin((i + 0.4) / 5 * Math.PI) * 1.2; this.flat(c, [[x - 1.8, t - 0.6], [x + 1.8, t - 0.2], [x + 0.2, t + 2 + m * 3.4]], "#fffaf0"); }
          if (m > 0.4) for (let i = 0; i < 3; i++) { const x = 2.6 + i * 3.4; this.flat(c, [[x - 1.8, y + 3.8 - (i === 0 ? 1.6 : 0)], [x + 1.8, y + 4.2], [x + 0.2, y + 0.4 - m * 2.4]], "#fffaf0"); }
          this.line(c, [[-3.6, 2], [6, 6, 14.8, 3]], INK, 1.6);
        } else { this.flat(c, [[7.4, 7], [9.4, 5.2, 10.6, 6.2], [12, 5.2, 13.2, 6.6], [11.4, 10, 7.4, 7]], "#cf1f3f"); this.line(c, [[6.6, 6.4], [10, 8, 13.4, 6.2]], "#5c0a1e", 1.2); }
        if (this.mode === "ink") { c.beginPath(); c.arc(4.6, 9.4 + d * 0.6, 0.9, 0, 6.3); if (!wild) { c.fillStyle = INK; c.fill(); } }
        // front and side hair in one swept roll
        this.shape(c, [[-14, -4], [-20, -20, -6, -23], [8, -27, 15, -15], [17, -10, 14.6, -6], [12, -12, 6, -12], [0, -11, -1.6, -5], [-2, 1, -4, 4], [-10, 3, -14, -4]], hair, 3.4);
        this.line(c, [[-11, -7], [-12, -16, -3, -18]], "#6a5788", 1.8);
        this.shape(c, [[-3, -22], [5, -29, 13, -20], [11.6, -16], [4, -22, -2, -18]], this.cel(-3, 0, 13, 0, "#c98a2e", gold, 0.4), 2.8);               // comb
        pin(8, -21, -0.62, 11, true); bloom(this, c, -8, -14, 5.4, "#e9b0ff", gold);
        if (down > 0.7) this.shape(c, [[9, 7], [14, 7], [17, 13, 13, 17], [9, 16, 9, 7]], "#e2526a", 2.4);
      }));
      const s = blow(this, 0.21, 0.4);
      if (s) world(() => this.at(c, end[0] + 30, end[1] - 2, 0, () => {                // the bite
        c.globalAlpha = this.alpha * Math.min(1, s * 2);
        for (let i = 0; i < 7; i++) this.at(c, 0, 0, i * 0.9 - 0.3, () => { const a = 16 + (1 - s) * 16, l = (i % 2 ? 13 : 24) * s; this.flat(c, [[a, -2.8 * s], [a + l, 0], [a, 2.8 * s]], i % 2 ? "#ffffff" : "#e9b0ff"); });
        c.globalAlpha = this.alpha;
      }));
    },
    /* kiseru: metal, bamboo, metal; held near the mouthpiece */
    weapon(c, x, y, a) {
      this.at(c, x, y, a, () => {
        this.shape(c, [[-26, -1.2], [-10, -2], [-10, 2], [-26, 1.2]], this.palette.trim, 3);
        this.shape(c, [[-10, -1.8], [38, -1.8], [38, 1.8], [-10, 1.8]], "#8c3040", 3); this.line(c, [[-8, -0.8], [36, -0.8]], "#d06a72", 1.2);
        this.shape(c, [[38, -2.6], [50, -2.6, 51, -8], [48, -8], [48, -13], [60, -13], [60, -8], [57, -8], [56, 3.4, 44, 3], [38, 2.6]], this.palette.trim, 3);
        if (this.holds()) this.flat(c, [[49.6, -13], [54, -16.4, 58.4, -13]], "#ff7a3c");
      });
      if (this.mode !== "ink" || this.state === "attack" || this.state === "hit") return;
      const tip = [x + Math.cos(a) * 54 + Math.sin(a) * 16, y + Math.sin(a) * 54 - Math.cos(a) * 16], q = wave(this, 1.4) * 5, lies = this.state === "defeat";
      c.globalAlpha = this.alpha * 0.8;
      this.line(c, [tip, [tip[0] + 7, tip[1] - 9, tip[0] - 1 + q, tip[1] - 18], [tip[0] - 10 + q, tip[1] - 27, tip[0] - 2 - q, tip[1] - (lies ? 30 : 38)]], "#efe2f6", 4); 
      c.globalAlpha = this.alpha;
    },
  });
}
