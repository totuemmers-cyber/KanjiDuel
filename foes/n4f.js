/* ============================================================
   Kanji Duel — more N4 enemies on the bridge in the rain: basket monk, glowing heron
   ============================================================ */
"use strict";
{
  const lerp = (a, b, e) => a + (b - a) * e;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const soft = (pts) => pts.slice(1).map((p, i) => (i === pts.length - 2 ? p : [...p, ...mid(p, pts[i + 2])]));
  const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
  /* 0 at rest, 1 in the middle of an attack */
  const busy = (f, a = 0.08, b = 0.16) => (f.state === "attack" ? clamp(Math.min(f.t / a, (f.dur - f.t) / b), 0, 1) : 0);
  /* where a hand really ends up when it reaches for a point: a weapon is drawn there and never floats */
  const reach = (S, sx, to) => {
    const s = S.spine(sx, S.B.spine - 7), dx = to[0] - s[0], dy = to[1] - s[1], k = Math.min(1, (S.B.arm[0] + S.B.arm[1] - 0.6) / (Math.hypot(dx, dy) || 1));
    return [s[0] + dx * k, s[1] + dy * k];
  };
  /* back from the falling body to the ground's own frame */
  const world = (f, c, r, draw) => { c.save(); c.rotate(-r.tilt); c.translate(-f.offset(r), -r.lift); draw(); c.restore(); };
  const toWorld = (f, r, p) => { const k = Math.cos(r.tilt), s = Math.sin(r.tilt); return [f.offset(r) + p[0] * k - p[1] * s, r.lift + p[0] * s + p[1] * k]; };

  /* ===== Komusō: a reed basket with nobody in it, and a flute that is also a club ===== */
  const LONG = 84;                                     // the flute from mouth to root
  const flute = (f, c, x, y, a, slide) => f.at(c, x, y, a, () => {          // slide = how far from the mouth end he holds it
    c.translate(-slide, 0);
    f.shape(c, [[0, -4], [40, -4.6], [60, -5, 68, -9.5], [76, -14, 84, -12], [88, -4, 85, 5], [78, 9, 66, 6.4], [40, 5, 0, 4.4]], f.cel(0, -9, 0, 8, "#d99a4e", "#8a4f26", 0.6), 3.8);
    f.flat(c, [[2, -2.6], [40, -3], [62, -3.4, 74, -9], [62, -1, 40, -1], [2, -0.6]], "#f3c987");
    for (const [u, w] of [[15, 5], [33, 5.2], [50, 5.6]]) f.shape(c, [[u - 1.6, -w], [u + 1.6, -w], [u + 1.6, w], [u - 1.6, w]], "#a8652f", 2);
    for (const u of [23, 41]) dot(f, c, u, -0.6, 1.7, INK);
    for (const [u, v, q] of [[66, 6.5, 3.4], [73, 8, 3.8], [81, 7, 3.6], [87, 1, 3.4], [87, -7, 3.2], [79, -13, 3.2]]) f.ball(c, u, v, q, "#8a4f26", 2.6);       // knots of the root
    f.flat(c, [[64, -5], [76, -11, 83, -9], [86, -3, 83, 3], [75, 6, 65, 4]], "#b8763a"); f.line(c, [[70, -5], [78, -7, 82, -5]], "#7a4420", 1.8); f.line(c, [[68, 1], [76, 2, 82, 0]], "#7a4420", 1.8);
    f.shape(c, [[-1, -4.6], [5, -4.6], [5, 4.8], [-1, 4.8]], "#2b2733", 2.6);
  });
  const REED = "#e2bf7c", REED2 = "#a37a41", CUT = "#7d5729";
  /* the basket; its frame is the head's. glow 0-1 = the two lights; gape = seen from below, empty */
  const basket = (f, c, glow, gape) => {
    f.shape(c, [[-23, 21], [-23, -8, -16, -25], [-11, -37, 1, -37], [14, -37, 18, -25], [25, -8, 25, 21], [1, 30, -23, 21]], f.cel(-21, 0, 22, -4, REED2, REED, 0.36), 4);
    f.flat(c, [[11, -34], [16, -29], [19.5, -14, 20.4, -9], [16, -9], [15, -22, 9, -33]], "#f7dfa6");
    // the weave: bands of slanted reeds, turning at every row
    const rows = [-29, -20, -11, -2, 7, 16];
    rows.forEach((y, i) => {
      const w = [12, 17.6, 20, 21.6, 22.8, 23.4][i];
      f.line(c, [[1 - w, y], [1, y + 5, 1 + w, y]], CUT, 1.7);
      if (i < 5) for (let j = -3; j <= 3; j++) { const x = 1 + j * w * 0.29, b = 2.5 - j * j * 0.24, s = i % 2 ? 2 : -2; f.line(c, [[x - s, y + b + 1.4], [x + s, y + b + 7.4]], CUT, 1.3); }
    });
    f.shape(c, [[-24, 14], [1, 23, 26, 14], [26, 21.5], [1, 31, -24, 21.5]], f.cel(-21, 0, 22, 0, "#6d4a26", "#a8773c", 0.36), 3);
    // the slit
    f.shape(c, [[-2, -12.4], [9, -9.6, 21, -13], [22.2, -4], [10, -0.6, -2, -3]], "#120c18", 3);
    if (f.mode === "ink" && glow > 0) for (const [x, k] of [[5.4, 1], [15.4, 0.92]]) {
      c.globalAlpha = f.alpha * 0.3 * glow; dot(f, c, x, -6.8, 4.6 * k, "#b8e86a"); c.globalAlpha = f.alpha;
      c.beginPath(); c.ellipse(x, -6.8, 2.5 * k, 2.5 * k * glow, 0, 0, Math.PI * 2); c.fillStyle = "#e6ffad"; c.fill();
    }
    if (gape > 0) {
      c.beginPath(); c.ellipse(1, 21, 24, 9 * gape, 0, 0, Math.PI * 2); f.shape(c, null, "#a8773c", 3.6);
      if (f.mode === "ink") { c.beginPath(); c.ellipse(1, 21.6, 19.6, 6.2 * gape, 0, 0, Math.PI * 2); c.fillStyle = "#150e1a"; c.fill(); }
    }
  };
  /* cloth that hangs from a forearm; g = down */
  const sleeve = (f, c, r, arm, w, len, d, col, dark, edge) => {
    const g = [Math.sin(r.tilt), Math.cos(r.tilt)], { el, h } = arm, a = [lerp(el[0], h[0], 0.74), lerp(el[1], h[1], 0.74)], l = Math.hypot(h[0] - el[0], h[1] - el[1]) || 1;
    const n = [(h[1] - el[1]) / l * w, -(h[0] - el[0]) / l * w], p = [a[0] + g[0] * len + d, a[1] + g[1] * len], q = [el[0] + g[0] * len * 0.86 + d * 1.3 - 5 * g[1], el[1] + g[1] * len * 0.86];
    f.shape(c, [[el[0] + n[0], el[1] + n[1]], [a[0] + n[0], a[1] + n[1]], p, [q[0], q[1] + 4, q[0], q[1]], [el[0] - 8 * g[1], el[1] + 4, el[0] + n[0], el[1] + n[1]]], col);
    f.flat(c, [el, a, [p[0] - 1, p[1] - 2], [q[0] + 1, q[1] - 1]], dark);
    f.line(c, [[a[0] + n[0] * 0.8, a[1] + n[1] * 0.8], [p[0] - 1, p[1] - 1]], edge, 3.4);
  };
  defineFoe({
    id: "komuso", level: "n4", temper: "steady", name: "虚無", sub: "KOMUSŌ · THE BASKET MONK", call: "HIM", size: 1.1,
    intro: "Nobody lives under the basket, and nobody plays the flute so well. He has let go of every kanji but the one for nothing. He will help you do the same.",
    colors: { foe: "#8fbf5a", deep: "#3f6423", glow: "#eaffc4", slab: "#38512a", under: "#10141c", name: "#f6ffe4" },
    palette: { robe: "#4b4859", trim: "#dcc397", skin: "#efe3cc", helm: "#e2bf7c", crest: "#8fbf5a", cloth: "#7fb24a" },
    crest: [
      { fill: "#4b4859", d: "M-4 100 14 72H86L104 100Z" },
      { fill: "#dcc397", d: "M16 72 34 68 66 100H30Z" },
      { fill: "#e2bf7c", stroke: "#1a1220", "stroke-width": "2.4", d: "M14 76Q10 24 22 2 30-19 50-19 70-19 78 2 90 24 86 76 50 90 14 76Z" },
      { fill: "#a37a41", d: "M50-18Q69-18 77 2 89 24 85 75 68 82 50 82Z", opacity: ".6" },
      { fill: "none", stroke: "#7d5729", "stroke-width": "2.6", d: "M23 4Q50 14 77 4M17 20Q50 30 83 20M14 56Q50 66 86 56" },
      { fill: "none", stroke: "#7d5729", "stroke-width": "2.2", d: "M34-10 42 6M50-12V8M66-10 58 6M28 12 22 22M44 14 38 26M62 14 56 26M78 12 74 22M22 60 28 72M38 62 44 76M56 62 62 76M74 60 80 72" },
      { fill: "#120c18", stroke: "#5b3d1c", "stroke-width": "3", d: "M17 28Q50 38 83 28V50Q50 60 17 50Z" },
      { fill: "#8fbf5a", opacity: ".55", d: "M34 34a9 9 0 1 0 .1 0ZM66 34a9 9 0 1 0 .1 0Z" },
      { fill: "#efffc0", d: "M34 38a5 5 0 1 0 .1 0ZM66 38a5 5 0 1 0 .1 0Z" },
      { fill: "#8a5f30", stroke: "#1a1220", "stroke-width": "2.4", d: "M12 70Q50 84 88 70V80Q50 95 12 80Z" },
    ],
    build: { leg: [33, 33], arm: [26, 27], spine: 47, neck: 15, chains: [[0.12, -12, 8, 8, 0.6], [0.14, -12, 6, 8, 0.4]], gap: 134, size: 1, hop: 8, drop: [18, -8, 0.02] },
    poses: {
      idle:   pose(-3, -68, 0.03, 0.05, 41, -76, 0.86, 14, 0, -15, 0, 26, -92),
      coil:   pose(-18, -54, -0.14, 0.1, 22, -92, -1.55, 26, 0, -42, 0, 26, -92),
      dash:   pose(12, -54, 0.42, -0.25, 54, -104, -1.95, 46, -10, -50, -12, 44, -78),
      strike: pose(10, -47, 0.6, -0.3, 78, -92, 0.12, 54, 0, -56, 0, 56, -60),
      follow: pose(12, -44, 0.68, -0.32, 76, -72, 0.5, 54, 0, -56, 0, 54, -52),
      hit:    pose(-16, -56, -0.4, -0.22, 26, -78, 0.3, 32, -5, -38, 0, 24, -122),
      win:    pose(-3, -68, -0.05, -0.1, 14, -86, -2.8, 14, 0, -16, 0, 44, -94),
      fall:   pose(0, -62, 0.02, -0.1, 20, -84, 0, 12, -4, 2, 0, 24, -124),
    },
    draw(c, S) {
      const { r, P, B } = S, robe = P.robe, dark = "#2c2937", lit = "#6d697e", sand = P.trim, sand2 = "#a8895f", green = P.crest, green2 = "#4d7a2b", cloth = P.skin, down = clamp(-r.tilt / 1.4, 0, 1), go = busy(this);
      const lost = this.state === "defeat", gust = clamp((((this.cloth[0] || [])[3] || {}).vx || 0) / 900, 0, 1);
      const hold = this.state === "win" ? lerp(42, 10, clamp(this.t / 0.16, 0, 1)) : lerp(42, 13, go);
      const hand = reach(S, 7, [r.wx, r.wy]), a = [Math.cos(r.wa), Math.sin(r.wa)], play = this.state === "idle" ? 1 : this.state === "attack" ? 1 - busy(this, 0.05, 0.1) : 0;
      c.save();
      // nobody is inside: on the ground the robe sinks together
      if (down) { c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift); c.scale(1, lerp(1, 0.78, down)); c.translate(this.offset(r), r.lift); c.rotate(r.tilt); }
      // the tune: rings from the open end, and a note that climbs out of them
      if (play > 0 && this.mode === "ink") {
        const e = [hand[0] + a[0] * 50, hand[1] + a[1] * 50], T = calm() ? 0.5 : this.clock * 0.42;
        for (let i = 0; i < 3; i++) {
          const q = (T + i / 3) % 1; c.globalAlpha = this.alpha * play * 0.75 * Math.sin(q * Math.PI); c.strokeStyle = "#dff5ae"; c.lineWidth = 2.6 - q;
          c.beginPath(); c.arc(e[0], e[1], 6 + q * 30, r.wa - 0.85, r.wa + 0.85); c.stroke();
        }
        for (const i of [0, 1]) {
          const q = (T * 0.6 + i * 0.5) % 1, x = e[0] + 10 + Math.sin(q * 7 + i) * 7 + q * 8, y = e[1] - 12 - q * 74; c.globalAlpha = this.alpha * play * clamp(Math.sin(q * Math.PI) * 1.6, 0, 1);
          this.at(c, x, y, Math.sin(q * 7) * 0.2, () => { c.scale(-1, 1); this.line(c, [[3, 0], [3, -15], [6, -10, 11, -9]], INK, 6); this.ball(c, 0, 0, 3.6, "#dff5ae", 3.4); this.line(c, [[3, 0], [3, -15], [6, -10, 11, -9]], "#dff5ae", 2.6); });
        }
        c.globalAlpha = this.alpha;
      }
      if (down) for (const q of this.cloth) for (const p of q) p.y = Math.min(p.y, -5);      // they settle on the planks
      this.ribbon(c, S, 1, 9, 12, green2, null); this.ribbon(c, S, 0, 10, 14, green, green2);
      const to = [lerp(r.ox, hand[0] - a[0] * 20, play), lerp(r.oy, hand[1] - a[1] * 20, play)];
      const far = this.arm(c, S, -7, to, 8.5, 5.6, dark, tint(cloth, -0.35));
      sleeve(this, c, r, far, 7, 20, -gust * 10, dark, "#1c1a26", sand2);
      // legs: wrapped shins, straw sandals, the robe hitched to the knee
      const leg = (fx, fy, side, col, wrap) => {
        const hip = [r.hx + side * 4, r.hy], kn = joint(hip[0], hip[1], fx, fy - 9, B.leg[0], B.leg[1], -1), k2 = lerp(0.24, 0.4, side > 0 ? 1 : 0.6), hem = [lerp(kn[0], fx, k2), lerp(kn[1], fy - 9, k2)];
        this.shape(c, [[fx - 8, fy - 9], [fx - 9, fy - 2], [fx + 13, fy - 2], [fx + 13, fy - 7, fx + 4, fy - 11]], side > 0 ? cloth : tint(cloth, -0.35), 3.4);
        this.shape(c, [[fx - 11, fy - 3.4], [fx + 15, fy - 3.4], [fx + 15, fy], [fx - 11, fy]], side > 0 ? "#d2a45a" : "#8f6b3a", 2.8);
        this.line(c, [[fx - 5, fy - 9], [fx + 4, fy - 4]], "#8f6b3a", 2.4); this.line(c, [[fx + 4, fy - 10], [fx + 7, fy - 3]], "#8f6b3a", 2.4);
        this.limb(c, kn, [fx, fy - 9], 8, 5.6, wrap, 1.15);
        for (const m of [0.5, 0.66, 0.82]) { const x = lerp(kn[0], fx, m), y = lerp(kn[1], fy - 9, m); this.line(c, [[x - 6, y - 2], [x + 6, y + 2]], tint(sand2, -0.4), 1.6); }
        const back = clamp((hem[0] - hip[0]) * 0.1, -4, 4) - gust * 4;
        this.shape(c, [[hip[0] + 11, hip[1] - 5], [kn[0] + 15, kn[1] - 4, hem[0] + 12, hem[1] + 1], [hem[0], hem[1] + 6, hem[0] - 13 + back, hem[1] + 1], [kn[0] - 14, kn[1] - 2, hip[0] - 13, hip[1] - 4]], this.cel(-28, 0, 28, 0, tint(col, -0.3), col, side > 0 ? 0.44 : 0.6));
        this.line(c, [[hem[0] + 11, hem[1]], [hem[0], hem[1] + 4, hem[0] - 12 + back, hem[1]]], side > 0 ? sand : sand2, 2.6);
        this.line(c, [[hip[0] + 3, hip[1] + 8], [kn[0] + 5, kn[1], hem[0] + 4, hem[1] - 2]], INK, 1.6);
      };
      leg(r.bx, r.by, -1, dark, sand2); leg(r.fx, r.fy, 1, robe, sand);
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-13, 6], [-18, -26, -16, -42], [0, -51, 15, -42], [20, -24, 14, 6], [0, 10, -13, 6]], this.cel(-17, 0, 19, 0, dark, robe, 0.42));
        this.flat(c, [[14, -41], [18, -24, 13.4, -10], [9, -10], [14, -24, 10, -44]], lit);
        // the collar, and what is in it
        this.shape(c, [[-11, -44], [-9, -52, 2, -53], [12, -52, 13, -44], [2, -38, -11, -44]], sand2, 3.2);
        this.flat(c, [[-7, -45.6], [-6, -50, 2, -50.4], [9, -50, 9.6, -45.6], [2, -42, -7, -45.6]], "#0e0914");
        // kesa over the far shoulder
        this.shape(c, [[-16, -40], [-11, -48], [-1, -46], [17, -14], [16, 9], [-6, 13], [-15, -8]], this.cel(-16, 0, 17, 0, sand2, sand, 0.4), 3.6);
        this.line(c, [[-13, -28], [8, -31]], "#8a6a42", 1.8); this.line(c, [[-5, -47], [6, -20, 5, 11]], "#8a6a42", 1.8); this.line(c, [[-15, -14], [14, -19]], "#8a6a42", 1.8);
        // sash
        this.shape(c, [[-15.5, -13], [15.5, -13], [15, -1], [-15, -1]], this.cel(-15, 0, 15, 0, green2, green, 0.4), 3.4);
        this.line(c, [[-14, -7], [14, -7]], green2, 1.8);
        this.shape(c, [[-15, -13], [-8, -10], [-9, 1], [-17, 0]], green, 3);
      });
      // alms box on its cord, always hanging
      const box = S.spine(13, 1);
      this.line(c, [S.spine(9, 42), [S.spine(20, 22)[0], S.spine(20, 22)[1], box[0], box[1] - 2]], INK, 4.6); this.line(c, [S.spine(9, 42), [S.spine(20, 22)[0], S.spine(20, 22)[1], box[0], box[1] - 2]], "#f3ead2", 2.2);
      this.at(c, box[0], box[1], r.torso * 0.35 + wave(this, 1.3) * 0.03, () => {
        this.shape(c, [[-11, -3], [11, -3], [11, 14], [-11, 14]], this.cel(-11, 0, 11, 0, "#2c1f2b", "#4a3340", 0.3), 3.4);
        this.shape(c, [[-12.6, -5], [12.6, -5], [12.6, -1.4], [-12.6, -1.4]], "#6b4a50", 2.6);
        // 無
        const s = "#f3ead2"; this.line(c, [[-3.4, 0.4], [-5.6, 3]], s, 1.1); this.line(c, [[-3.6, 1.6], [5, 1.6]], s, 1.1); this.line(c, [[-6.4, 4.8], [6.4, 4.8]], s, 1.1); this.line(c, [[-6, 8.2], [6, 8.2]], s, 1.1);
        for (const x of [-3.6, -1.2, 1.2, 3.6]) this.line(c, [[x, 1.8], [x, 8]], s, 1.1); for (const x of [-4.8, -1.6, 1.6, 4.8]) this.line(c, [[x, 10], [x * 1.16, 11.8]], s, 1.3);
      });
      if (this.holds()) flute(this, c, hand[0], hand[1], r.wa, hold);
      // far hand: on the flute, in greeting, or holding out the bowl
      if (this.state === "attack" && play < 0.5) this.at(c, far.h[0], far.h[1], 0.1, () => { this.shape(c, [[-5, 5], [-5, -5], [-3, -17, 1, -17], [5, -16, 5, -4], [5, 5]], tint(cloth, -0.14), 3.4); this.line(c, [[1, -14], [1, -5]], sand2, 1.6); });
      else this.handOn(c, far.h, tint(cloth, -0.16), 5.2);
      if (this.state === "win") this.at(c, far.h[0] + 5, far.h[1] - 5, 0, () => { this.shape(c, [[-11, -6], [11, -6], [10, 6, 0, 7], [-10, 6, -11, -6]], this.cel(-11, 0, 11, 0, "#1f1a28", "#57506a", 0.4), 3.4); this.line(c, [[-10, -6], [10, -6]], "#8d86a3", 2); });
      const blink = calm() ? 1 : clamp(Math.abs(((this.clock * 0.27) % 1) - 0.5) * 40, 0.08, 1), jolt = this.state === "hit" ? clamp((0.4 - this.t) / 0.25, 0, 1) : 0;
      if (!lost) this.at(c, S.head[0] + jolt * 3, S.head[1] - 1 - jolt * 8, r.torso * 0.35 + r.head + wave(this, 1.3) * 0.025 * play - jolt * 0.16, () => basket(this, c, blink * (0.82 + 0.18 * wave(this, 3.1)), 0));
      if (lost && down < 0.3) dot(this, c, S.neck[0], S.neck[1], 8, "#0e0914");
      const near = this.arm(c, S, 7, hand, 9.5, 5.8, robe, cloth);
      sleeve(this, c, r, near, 7.4, 22, -gust * 12, robe, dark, sand);
      this.handOn(c, near.h, cloth, 5.6);
      c.restore();
      // the sound of the blow
      if (this.state === "attack" && this.t > 0.2 && this.t < 0.46 && this.mode === "ink" && !calm()) {
        const q = (this.t - 0.2) / 0.26, e = [hand[0] + a[0] * 66, hand[1] + a[1] * 66];
        for (const [i, col] of [[0, "#ffffff"], [1, "#dff5ae"], [2, green]]) { const k = clamp(q * 1.5 - i * 0.16, 0, 1); if (k <= 0) continue; c.globalAlpha = this.alpha * (1 - k); c.strokeStyle = col; c.lineWidth = 7 - k * 4; c.beginPath(); c.ellipse(e[0], e[1], 10 + k * 44, 12 + k * 52, 0, 0, Math.PI * 2); c.stroke(); }
        c.globalAlpha = this.alpha;
      }
      // the basket tumbles away: empty. Two small lights leave it.
      if (lost) world(this, c, r, () => {
        const q = clamp((this.t - 0.16) / 0.7, 0, 1), from = toWorld(this, r, S.head), x = lerp(from[0], -150, q), y = lerp(from[1], -26, q * q) - Math.sin(q * Math.PI) * 22;
        this.at(c, x, y, lerp(r.tilt, -1.44 - Math.PI * 2, q), () => basket(this, c, clamp(1 - this.t * 4, 0, 1), clamp(q * 2, 0, 1)));
        const z = clamp((this.t - 0.6) / 1.5, 0, 1);
        if (z > 0 && z < 1) for (const i of [0, 1]) { const px = -126 + i * 10 + Math.sin(z * 8 + i * 2) * 6, py = -26 - z * (80 + i * 22); c.globalAlpha = this.alpha * 0.35 * (1 - z); dot(this, c, px, py, 7, "#b8e86a"); c.globalAlpha = this.alpha * (1 - z); dot(this, c, px, py, 3, "#efffc0"); c.globalAlpha = this.alpha; }
      });
    },
    weapon(c, x, y, a) { flute(this, c, x, y, a, 0); },
  });

  /* ===== Aosagibi: the night heron that burns without heat; its neck is the spear ===== */
  const COLD = "#46d3e6", PALE = "#dffcf4";
  /* a feather along +x whose end is a flame; fire 0-1 */
  const feather = (f, c, x, y, a, len, w, col, fire, seed, ink = 3) => f.at(c, x, y, a, () => {
    f.shape(c, [[0, -w * 0.5], [len * 0.4, -w * 1.15, len * 0.78, -w * 0.8], [len, 0], [len * 0.8, w * 0.95, len * 0.5, w], [len * 0.25, w, 0, w * 0.5]], col, ink);
    f.line(c, [[3, 0], [len * 0.7, 0]], tint(col, 0.35), 1.4);
    if (fire > 0.05) {
      const s = wave(f, 8, seed) * w * 0.6, L = len, q = len + 32 * fire + wave(f, 6.3, seed * 2) * 4; w *= lerp(0.5, 1, fire);
      f.shape(c, [[L * 0.62, 0], [L * 0.72, -w * 1.5, L * 0.9, -w * 1.15], [L + 12 * fire, -w * 0.9, q, s - w * 1.1], [L + 12 * fire, w * 0.4, L + 5 * fire, w * 0.5], [L + 10 * fire, w * 1.1, L + 15 * fire, w * 1.7 + s], [L * 0.94, w * 1.9, L * 0.78, w * 1.1], [L * 0.68, w * 0.9, L * 0.62, 0]], COLD, ink);
      f.flat(c, [[L * 0.72, 0], [L * 0.84, -w * 0.9, L + 17 * fire, s * 0.7 - w * 0.5], [L * 0.98, w * 0.9, L * 0.72, 0]], PALE);
    }
  });
  defineFoe({
    id: "aosagi", level: "n4", temper: "quick", name: "青鷺", sub: "AOSAGIBI · THE GLOWING HERON", call: "IT", size: 1.1,
    intro: "On wet nights an old heron begins to glow, just brightly enough to read by. It looks at your page, tilts its head and picks out the mistake.",
    colors: { foe: "#46d3e6", deep: "#12606f", glow: "#d8fff8", slab: "#135a6b", under: "#081521", name: "#e6fffa" },
    palette: { robe: "#7e9dbd", trim: "#46d3e6", skin: "#e8f6f3", helm: "#2b3b63", crest: "#a8f0ea", cloth: "#46d3e6" },
    crest: [
      { fill: "#46d3e6", d: "M50 4Q30 0 26-16 14-4 16 12 2 10-6 0-4 24 8 34-6 36-12 32-4 54 12 60L30 100H70L88 60Q104 54 112 32 106 36 92 34 104 24 106 0 98 10 84 12 86-4 74-16 70 0 50 4Z", opacity: ".9" },
      { fill: "#2b3b63", d: "M44 14Q30-6 36-22 46-12 50 4 54-12 64-22 70-6 56 14Z" },
      { fill: "#7e9dbd", d: "M32 60 24 100H76L68 60Z" },
      { fill: "#e8f6f3", stroke: "#1a1220", "stroke-width": "2.4", d: "M50 4Q74 8 78 32 76 50 62 58L50 62 38 58Q24 50 22 32 26 8 50 4Z" },
      { fill: "#9db9cc", d: "M50 5Q73 9 77 32 75 50 62 57L50 61Z", opacity: ".75" },
      { fill: "#2b3b63", d: "M46 8Q28 8 16 22L24 34 46 44ZM54 8Q72 8 84 22L76 34 54 44Z" },
      { fill: "#ffe14a", stroke: "#1a1220", "stroke-width": "2", d: "M26 28 46 40Q42 50 33 46 26 40 26 28ZM74 28 54 40Q58 50 67 46 74 40 74 28Z" },
      { fill: "#1a1220", d: "M38 38a4 4 0 1 0 .1 0ZM62 38a4 4 0 1 0 .1 0Z" },
      { fill: "#d6e6e6", stroke: "#1a1220", "stroke-width": "2.4", d: "M50 36Q61 44 59 58L50 98 41 58Q39 44 50 36Z" },
      { fill: "#7793a8", d: "M50 37Q60 45 58 58L50 95Z" },
    ],
    // the head goes where the weapon hand would be; ox = how far the wings are open, oy = how high they are raised (both in hundredths)
    build: { leg: [36, 44], arm: [20, 20], spine: 36, neck: 84, chains: [], gap: 162, size: 1.04, hop: 34 },
    poses: {
      idle:   pose(-8, -80, 0.72, 0, 27, -160, 0.14, 12, -34, -4, 0, 0, 400),
      coil:   pose(-20, -62, 0.6, 0, 4, -140, 0.12, 14, 0, -28, 0, 34, 400),
      dash:   pose(4, -74, 1.0, 0, 34, -132, 0.1, 4, -22, -46, -30, 90, 440),
      strike: pose(8, -68, 1.12, 0, 130, -94, 0.08, 40, 0, -34, 0, 66, 440),
      follow: pose(10, -64, 1.16, 0, 134, -80, 0.14, 40, 0, -34, 0, 56, 420),
      hit:    pose(-18, -70, 0.3, 0, -18, -160, -0.62, 20, -8, -26, 0, 62, 380),
      win:    pose(-8, -80, 0.5, 0, 18, -164, -0.36, 12, -34, -4, 0, 74, 415),
      fall:   pose(0, -62, 0.6, 0, 20, -120, 0, 12, -4, 2, 0, 20, 380),
    },
    draw(c, S) {
      const { P, B } = S, lost = this.state === "defeat", q = lost ? clamp((this.t - 0.1) / (this.dur - 0.1), 0, 1) : 0, e = q * q * (3 - 2 * q);
      // it does not topple like a man: it folds up where it stands
      const LIE = pose(-84, -17, 1.62, 0, 16, -9, 0.06, -146, -8, -134, -5, 42, 366);
      const r = lost ? (this.t < 0.1 ? S.r : { ...mix({ ...POSES.aosagi.hit }, LIE, e) }) : S.r;
      const burn = (k) => (lost ? Math.max(clamp(1.25 - this.t * 1.5 - (k % 3) * 0.18, 0, 1), k % 5 === 0 ? 0.3 : 0) : 1), fire = lost ? clamp(1 - this.t, 0.15, 1) : 1;      // the flames go out one by one
      const paint = () => {
        const up = [Math.sin(r.torso), -Math.cos(r.torso)], open = clamp(r.ox / 100, 0, 1), rear = r.torso + Math.PI / 2, high = r.oy / 100;
        const on = (x, l) => [r.hx + up[0] * l - up[1] * x, r.hy + up[1] * l + up[0] * x];
        const chest = on(3, B.spine - 4), H = [r.wx, r.wy], grey = P.robe, slate = "#56729a", night = P.helm, pale = P.skin;
        // the light it gives
        if (this.mode === "ink") { const o = on(-4, 6); c.globalAlpha = this.alpha * 0.16 * fire * (1 - e); dot(this, c, o[0], o[1] - 4, 58 + wave(this, 2.2) * 3, COLD); c.globalAlpha = this.alpha; }
        if (!lost) for (const i of [0, 1, 2]) {      // cold little flames that come loose and go out
          const z = ((calm() ? 0.4 : this.clock * 0.22) + i / 3) % 1, k = Math.sin(z * Math.PI) * 0.9, s = wave(this, 7, i * 2) * 2;
          if (k > 0.15) this.at(c, r.hx + [-58, 42, -34][i] + Math.sin(z * 6 + i * 2) * 5, r.hy + 26 - z * 84, 0, () => {
            c.scale(k, k);
            this.shape(c, [[0, 7], [-9, 6, -7, -3], [-5, -8, -2, -9], [-1, -14, 4 + s, -20], [3, -12, 7, -5], [9, 6, 0, 7]], COLD, 3.4); this.flat(c, [[0, 5], [-4, 3, -2, -2], [1, -6, 2 + s * 0.5, -10], [6, 3, 0, 5]], PALE);
          });
        }
        const wing = (far) => {
          const sh = on(far ? 2 : -5, 25), k = (col) => (far ? hexTint(col, -0.34) : col), aw = lerp(rear, high + 0.3, open), L = lerp(9, 35, open), w = [sh[0] + Math.cos(aw) * L, sh[1] + Math.sin(aw) * L], n = 5, beat = wave(this, 5) * 0.05 * open + (far ? 0.2 : 0) * open;
          for (let i = n - 1; i >= 0; i--) { const m = i / (n - 1); feather(this, c, w[0], w[1], lerp(rear + 0.02 + m * 0.2, lerp(rear + 0.5, high, m), open) + beat, lerp(56 - m * 8, 50 + m * 16, open), 7, k(i % 2 ? night : "#38507f"), burn(i + (far ? 2 : 0)) * lerp(0.8, 1, open), i * 1.7 + (far ? 3 : 0)); }
          for (let i = 3; i >= 0; i--) { const m = i / 3.4, p = [lerp(sh[0], w[0], m), lerp(sh[1], w[1], m)]; feather(this, c, p[0], p[1], lerp(rear - 0.08 + m * 0.14, rear + 0.1 + m * 0.7, open) + beat, 42, 7.6, k(i % 2 ? slate : "#6483ab"), burn(i + 1) * 0.75 * clamp(open * 3, 0, 1), i * 2.3 + 1); }
          for (let i = 4; i >= 0; i--) { const m = i / 4.2, p = [lerp(sh[0], w[0], m), lerp(sh[1], w[1], m)]; feather(this, c, p[0], p[1], lerp(rear - 0.2 + m * 0.34, rear + 0.05 + m * 1.2, open) + beat, 25, 7.4, k(i % 2 ? grey : "#97b4cd"), 0, 0, 2.8); }
          this.limb(c, w, sh, 6, 9, k(grey), 1.1);
        };
        const leg = (fx, fy, side, col) => {
          const hip = on(side * 3, -4), a = lost ? lerp(0, -2.95, e) : fy < -8 ? 1.15 : 0, an = joint(hip[0], hip[1], fx, fy - 4, B.leg[0], B.leg[1], 1);
          this.at(c, fx, fy - 4, a, () => { for (const [x, y] of a > 0.5 ? [[15, -5], [17, 0], [14, 5]] : [[-11, 2.4], [15, -1.4], [18, 2.4]]) this.limb(c, [0, 0], [x, y], 2.5, 1.5, col, 1); });
          this.limb(c, an, [fx, fy - 4], 3.1, 2.7, col, 1); this.limb(c, hip, an, 9, 3.2, side > 0 ? grey : slate, 1); this.ball(c, an[0], an[1], 3.7, col, 3);
        };
        if (open > 0.04) wing(true);
        leg(r.bx, r.by, -1, "#5d8791");
        // tail
        const tl = on(-2, -20); for (const i of [2, 0, 1]) feather(this, c, tl[0], tl[1], rear - 0.12 + i * 0.13, 32, 6.4, i % 2 ? slate : "#38507f", burn(i + 1) * 0.7, i * 2 + 7);
        this.at(c, r.hx, r.hy, r.torso, () => {
          this.shape(c, [[-7, 24], [-19, 4, -16, -16], [-13, -38, 2, -41], [16, -40, 18, -20], [18, 4, 4, 22], [-1, 27, -7, 24]], this.cel(-14, 4, 16, -4, slate, pale, 0.46));
          for (const [x, y] of [[10, -26], [13, -12], [9, 0], [5, -12]]) this.line(c, [[x, y], [x + 1, y + 7]], "#8fb0c4", 2.2);
        });
        leg(r.fx, r.fy, 1, "#8fc0c4");
        // the neck: an S with the slack it has left, a spear when it has none
        const back = [H[0] - Math.cos(r.wa) * 6 , H[1] - Math.sin(r.wa) * 6 + 2], dx = back[0] - chest[0], dy = back[1] - chest[1], d = Math.hypot(dx, dy) || 1, amp = Math.sqrt(Math.max(0, B.neck * B.neck - d * d)) * 0.36, nx = -dy / d, ny = dx / d;
        const pts = [], ws = [], N = 10;
        for (let i = 0; i <= N; i++) { const m = i / N, s = Math.sin(m * Math.PI * 2) * amp * (m < 0.5 ? 1 : 1.05), bow = lost ? -Math.sin(m * Math.PI) * 7 * e : 0; pts.push([chest[0] + dx * m + nx * s, Math.min(chest[1] + dy * m + ny * s + bow, -6)]); ws.push(lerp(11, 5.4, Math.pow(m, 0.6))); }
        const A = [], C = []; pts.forEach((p, i) => { const u = pts[Math.max(0, i - 1)], v = pts[Math.min(N, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, x = -(v[1] - u[1]) / l * ws[i], y = (v[0] - u[0]) / l * ws[i]; A.push([p[0] - x, p[1] - y]); C.push([p[0] + x, p[1] + y]); });
        const tube = (Q, R) => { const z = R.slice().reverse(); return [Q[0], ...soft(Q), z[0], ...soft(z)]; }, cap = [chest[0] - (pts[1][0] - chest[0]) * 1.6, chest[1] - (pts[1][1] - chest[1]) * 1.6, ...A[0]];
        this.shape(c, [...tube(A, C), cap], pale); this.flat(c, tube(A, pts.map((p, i) => mid(p, A[i]))), "#9dbacb");
        for (let i = 2; i < N - 1; i++) { const p = mid(pts[i], C[i]), v = mid(pts[i + 1], C[i + 1]); this.line(c, [p, [lerp(p[0], v[0], 0.55), lerp(p[1], v[1], 0.55)]], "#4c6890", 2.2); }
        // breast plumes hang, whatever the body does
        const br = on(9, 27), hang = lerp(1.34, 0.12, e);
        for (const i of [2, 0, 1]) feather(this, c, br[0] - 4 + i * 3, Math.min(br[1] - 2 + i, -8), hang + (i - 1) * 0.22 + wave(this, 2.1, i) * 0.05, 25 + (i % 2) * 7, 4.8, i % 2 ? pale : "#c3dbe2", fire * 0.7, i * 3 + 11, 2.8);
        wing(false);
        this.at(c, H[0], H[1], r.wa, () => {
          const gape = this.state === "win" ? 0.24 + wave(this, 5) * 0.06 : this.state === "hit" ? 0.3 : this.state === "attack" ? 0.1 * busy(this) : lost ? 0.06 : 0;
          // crest plumes
          for (const [a, l, col] of [[2.86, 40, "#38507f"], [3.12, 58, night], [2.98, 50, night]]) this.at(c, -6, -5, a - (lost ? 0.2 * e : 0) + wave(this, 2.4, l) * 0.05, () => { this.shape(c, [[0, -4], [l * 0.5, -7, l, 3], [l * 0.5, 1, 0, 4]], col, 3); this.flat(c, [[l * 0.62, -1.6], [l * 0.8, -1, l - 1, 2.6], [l * 0.8, 1.4, l * 0.62, 1.4]], COLD); });
          this.at(c, 8, 3, gape, () => this.shape(c, [[-2, -1], [20, 0, 37, 0.6], [18, 5.6, -2, 4.6]], "#7d9db0", 3));
          this.shape(c, [[-13, 3], [-14, -9, 0, -10.6], [11, -10, 14, -4], [14, 3], [6, 9, -4, 8.6], [-10, 8, -13, 3]], this.cel(0, -10, 0, 9, pale, "#a5c1cf", 0.6), 3.6);
          this.at(c, 9, 0, -gape * 0.5, () => { this.shape(c, [[0, -5.4], [20, -5, 44, 1.6], [20, 4, 0, 3.4]], this.cel(0, -5, 0, 4, "#e4eeea", "#8ba9b8", 0.6), 3.2); this.line(c, [[4, -1.4], [11, -0.8]], INK, 1.6); });
          this.flat(c, [[-13, 0], [-13, -8, 0, -9], [8, -8, 12, -3], [2, -5, -13, 0]], night);
          if (lost && this.t > 0.35) this.line(c, [[1, -0.6], [4.6, 2, 8.4, -0.6]], INK, 2.4); else {
            const shut = !calm() && (this.clock * 0.31) % 1 > 0.965;
            this.ball(c, 4.6, -1.6, 4.2, shut ? pale : "#ffe14a", 2.4); if (!shut) dot(this, c, 5.6, -1.4, 1.7, INK); else this.line(c, [[1, -1.4], [8, -1.4]], INK, 1.8);
            this.line(c, [[-2, -6.6], [9.6, -3.6]], INK, 2.8);
          }
        });
        // sparks where the beak lands
        if (this.state === "attack" && this.t > 0.21 && this.t < 0.46 && this.mode === "ink" && !calm()) {
          const z = (this.t - 0.21) / 0.25, x = H[0] + Math.cos(r.wa) * 50, y = H[1] + Math.sin(r.wa) * 50;
          for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.3, l0 = 8 + z * 26, l1 = l0 + (1 - z) * (i % 2 ? 26 : 15); this.line(c, [[x + Math.cos(a) * l0, y + Math.sin(a) * l0], [x + Math.cos(a) * l1, y + Math.sin(a) * l1]], i % 2 ? COLD : "#ffffff", 5 * (1 - z) + 0.6); }
        }
      };
      if (lost) world(this, c, S.r, paint); else paint();
    },
  });
}
