/* ============================================================
   Kanji Duel — more N2 enemies: Kabuto the beetle lord, Itsumade the crying bird
   Poses carry extra numbers of their own, explained above each pose table.
   ============================================================ */
"use strict";
{
  const more = (p, extra) => Object.assign(p, extra);
  const lerp = (a, b, e) => a + (b - a) * e;
  const mid = (p, q, e = 0.5) => [lerp(p[0], q[0], e), lerp(p[1], q[1], e)];
  const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
  /* the ground's own frame, whatever way the body is turned */
  const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
  /* a sliver of light or shadow between two arcs */
  const sliver = (f, c, a, b, k0, k1, col) => f.flat(c, [a, [k0[0], k0[1], b[0], b[1]], [k1[0], k1[1], a[0], a[1]]], col);

  /* ===== Kabuto: a rhinoceros beetle who became lord of a castle; the armour is his own skin =====
     head turns the horn · wing: 0 = cases shut, 1 = burst open · la: lower arms, 0 = on the hips, 1 = reaching out (the near one stays there until he falls) */
  defineFoe({
    id: "kabuto", level: "n2", temper: "heavy", name: "兜虫", sub: "KABUTO · THE BEETLE LORD", call: "HIM", size: 1.02,
    intro: "Children keep his cousins in a box and feed them melon. He is here to discuss that. 兜 means helmet, and no, he will not take it off.",
    colors: { foe: "#e58a2b", deep: "#6b2f12", glow: "#ffdca0", slab: "#4a2016", under: "#170c12", name: "#ffe6b8" },
    palette: { robe: "#7a351f", trim: "#f2a03a", skin: "#a4532b", helm: "#3a1a1e", crest: "#e58a2b", cloth: "#2fb58c" },
    crest: [
      { fill: "none", stroke: "#170c12", "stroke-width": "7", d: "M26 62Q8 60 0 46M74 62Q92 60 100 46" },
      { fill: "none", stroke: "#f2a03a", "stroke-width": "3.4", d: "M26 62Q8 60 0 46M74 62Q92 60 100 46" },
      { fill: "#f2a03a", stroke: "#170c12", "stroke-width": "2", d: "M0 48Q-10 44-8 34 2 36 3 46ZM100 48Q110 44 108 34 98 36 97 46Z" },
      { fill: "#3a1a1e", stroke: "#170c12", "stroke-width": "3", d: "M18 46 6 76 26 84H74L94 76 82 46Z" },
      { fill: "none", stroke: "#2fb58c", "stroke-width": "4", d: "M16 60 12 72M84 60 88 72" },
      { fill: "#8a4628", stroke: "#170c12", "stroke-width": "3", d: "M24 50H76L74 72 62 88H38L26 72Z" },
      { fill: "#170c12", d: "M25 52H75L73 66 56 68 50 64 44 68 27 66Z" },
      { fill: "#ffb52e", d: "M29 54Q40 54 46 63 34 68 29 54ZM71 54Q60 54 54 63 66 68 71 54Z" },
      { fill: "#fff3c8", d: "M34 57 39 58 38 61ZM66 57 61 58 62 61Z" },
      { fill: "#f2a03a", stroke: "#170c12", "stroke-width": "2.6", d: "M50 70Q32 66 20 88L30 85 30 96 40 88 44 97 50 86 56 97 60 88 70 96 70 85 80 88Q68 66 50 70Z" },
      { fill: "#7a351f", stroke: "#170c12", "stroke-width": "3", d: "M16 50Q16 20 50 18 84 20 84 50 50 42 16 50Z" },
      { fill: "#3a1a1e", d: "M58 19Q82 22 82 48L70 45Q72 28 58 19Z" },
      { fill: "#7a351f", stroke: "#170c12", "stroke-width": "3", d: "M40 40Q46 20 43 6 38 0 28 2 18 0 12-10 20-8 26-10 26-18 32-25 36-12 46-8H54Q64-12 68-25 74-18 74-10 80-8 88-10 82 0 72 2 62 0 57 6 54 20 60 40Z" },
      { fill: "#ffc695", d: "M45 34Q50 18 47 5L50 4Q53 20 49 34ZM30-16 34-9 31-8Z" },
      { fill: "#f2a03a", stroke: "#170c12", "stroke-width": "2.6", d: "M12 48Q50 34 88 48L87 56Q50 43 13 56Z" },
      { fill: "#2fb58c", stroke: "#170c12", "stroke-width": "2.4", d: "M50 35 57 43 50 52 43 43Z" },
    ],
    build: { leg: [31, 33], arm: [27, 28], spine: 47, neck: 17, chains: [], gap: 142, size: 1, hop: 20, drop: [62, -8, 3.14] },
    poses: {
      idle:   more(pose(-6, -58, 0.05, 0, 54, -84, -1.02, 30, 0, -34, 0, -58, -104), { wing: 0, la: 0 }),
      coil:   more(pose(-20, -48, 0.42, 0.4, 36, -62, 0.35, 26, 0, -52, 0, -62, -96), { wing: 0.35, la: 0.3 }),
      dash:   more(pose(4, -50, 0.72, 0.66, 36, -66, 0.3, 34, -14, -46, -10, -56, -110), { wing: 1, la: 0.8 }),
      strike: more(pose(12, -40, 0.74, 0.78, 60, -36, 0.2, 50, 0, -54, 0, -52, -112), { wing: 1, la: 1 }),
      follow: more(pose(12, -52, 0.2, -0.32, 56, -70, 0.3, 46, 0, -48, 0, -60, -120), { wing: 0.9, la: 1 }),
      hit:    more(pose(-14, -54, -0.26, -0.32, 46, -78, -0.45, 32, -5, -40, 0, -62, -78), { wing: 0.3, la: 0.9 }),
      win:    more(pose(-4, -60, -0.06, -0.14, 58, -116, -1.12, 26, 0, -28, 0, -60, -92), { wing: 0.12, la: 0 }),
      fall:   more(pose(37, -58, 0, -1.17, 92, -108, 0, 11, -46, 1, -18, 76, -128), { wing: 0.06, la: 1 }),
    },
    draw(c, S) {
      const { r, P, B, spine } = S, lie = clamp(-r.tilt / 1.45, 0, 1), atk = this.state === "attack" ? this.t : 0, dead = this.state === "defeat" && this.t > 0.42;
      const shell = P.robe, night = P.helm, limb = P.skin, amber = P.trim, jade = P.cloth, jadeDark = "#1a7560", gloss = "#ffc695", warm = "#b3582c";
      const kick = dead && !calm() ? Math.sin(this.clock * 9) * 3 * Math.max(0, Math.sin(this.clock * 1.7)) : 0;      // a beetle on its back keeps trying
      const wing = clamp(r.wing + (this.state === "idle" ? Math.max(0, wave(this, 1.1) - 0.8) * 0.5 : 0), 0, 1), buzz = wing > 0.4 && !calm() ? Math.sin(this.clock * 70) * 0.07 : 0;

      c.save(); c.rotate(-r.tilt); c.translate(0, -Math.sin(lie * Math.PI) * 15); c.rotate(r.tilt);                        // rolls over his round back

      /* back: wing cases, and the glassy wings folded beneath them */
      const wingCase = (a, near) => this.at(c, -7, -45, a, () => { c.scale(0.95, 0.95);
        this.shape(c, [[-9, -5], [24, -18, 62, -13], [86, -8, 93, 5], [84, 27, 46, 34], [6, 38, -10, 15]], near ? this.cel(0, -14, 0, 36, shell, night, 0.62) : night, 4.2);
        if (!near) { this.line(c, [[4, 27], [44, 32, 80, 14]], "#6a3020", 3); return; }
        sliver(this, c, [6, 23], [72, 16], [42, 30], [40, 20], gloss); dot(this, c, 80, 9, 2.6, gloss);
        this.line(c, [[-5, -3], [26, -13, 62, -9], [80, -5, 87, 4]], amber, 2.4);
        for (const [y, k] of [[1, 0], [9, 3]]) this.line(c, [[8 + k, y], [36, y - 5 + k, 74 - k * 3, y + 1]], night, 1.8);
      });
      const pane = (a, k) => this.at(c, -7, -44, a + buzz, () => {
        c.scale(k, k);
        this.path(c, [[0, -4], [40, -28, 88, -24], [116, -16, 110, 2], [84, 22, 34, 14], [0, 6]]);
        if (this.mode !== "ink") { this.shape(c, null, "#ffd98a", 3.4); return; }
        c.fillStyle = "#ffe07a"; c.globalAlpha = this.alpha * 0.78; c.fill(); c.globalAlpha = this.alpha; c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        this.line(c, [[4, -2], [46, -18, 100, -15]], "#a85a1c", 2.4); this.line(c, [[4, 0], [40, -4, 104, -4]], "#a85a1c", 1.8); this.line(c, [[6, 2], [40, 6, 88, 9]], "#a85a1c", 1.8); this.line(c, [[52, -14], [58, 6]], "#a85a1c", 1.6); this.line(c, [[78, -15], [82, 8]], "#a85a1c", 1.6);
        this.flat(c, [[34, -17], [60, -22, 90, -20], [60, -17, 34, -17]], "#fff6d4");
      });
      this.at(c, r.hx, r.hy, r.torso * 0.85, () => {
        wingCase(1.72 + wing * 2.5, false);
        if (wing > 0.1) { pane(1.9 + wing * 1.78, 0.4 + wing * 0.95); pane(1.9 + wing * 1.12, 0.4 + wing * 0.8); }
        wingCase(1.8 + wing * 1.55, true);
      });

      /* limbs: jointed, with thorns */
      const claw = (h, a, col, k = 1) => this.at(c, h[0], h[1], a, () => { c.scale(k, k);
        for (const s of [1, -1]) this.shape(c, [[0, s * 1], [6, s * 9, 15, s * 5], [18, s * 2, 17, -s * 1], [10, s * 3, 4, -s * 2]], amber, 3);
        this.ball(c, 0, 0, 5.6, col, 3.4); });
      const thorn = (a, b, m, side, L, col) => { const p = mid(a, b, m), d = Math.atan2(b[1] - a[1], b[0] - a[0]); this.at(c, p[0], p[1], d, () => this.shape(c, [[-4, 0], [5, side * L], [6, 0]], col, 3)); };
      const arm = (sh, to, dim, way, k = 1) => { const [l1, l2] = [B.arm[0] * k, B.arm[1] * k], d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), q = Math.min(1, (l1 + l2 - 0.5) / d), h = mid(sh, to, q), el = joint(sh[0], sh[1], h[0], h[1], l1, l2, way);
        const col = dim ? "#6e3422" : limb;
        thorn(el, h, 0.35, 1, 10 * k, col); thorn(el, h, 0.7, 1, 9 * k, col);
        this.limb(c, el, h, 7 * k, 5.4 * k, col); this.limb(c, sh, el, 8.4 * k, 6.6 * k, dim ? night : shell); this.ball(c, el[0], el[1], 5.2 * k, dim ? "#96601f" : amber, 3); return { sh, el, h, a: Math.atan2(h[1] - el[1], h[0] - el[0]) }; };
      const low = (side, dim) => {
        const sh = spine(side * 15, 25), e0 = spine(side * 37, 17), h0 = spine(side * 17, 3), e1 = spine(side > 0 ? 34 : 14, side > 0 ? 12 : 8), h1 = spine(side > 0 ? 58 : 44, side > 0 ? 26 + kick : 0 - kick), k = side > 0 ? r.la * lie : r.la, el = mid(e0, e1, k), h = mid(h0, h1, k), col = dim ? "#6e3422" : limb;
        this.limb(c, sh, el, 6.6, 5.4, dim ? night : shell); thorn(el, h, 0.4, side > 0 ? 1 : -1, 7, col); this.limb(c, el, h, 5.6, 4.6, col); claw(h, lerp(side > 0 ? 2.6 : 0.6, Math.atan2(h1[1] - e1[1], h1[0] - e1[0]), k), col, 0.8);
      };
      const leg = (side, fx, fy) => {
        const near = side > 0, hip = spine(side * 9, 0), air = clamp(-fy / 14, 0, 1), an = [fx - 2, fy - 9], kn = joint(hip[0], hip[1], an[0], an[1], B.leg[0], B.leg[1], -1), dir = Math.atan2(an[1] - kn[1], an[0] - kn[0]), col = near ? limb : "#6e3422";
        for (const m of [0.36, 0.68]) thorn(kn, an, m, 1, 13, near ? amber : "#96601f");
        this.at(c, an[0], an[1], air * (dir - 1.35), () => {
          this.shape(c, [[-6, 0], [-15, 2, -17, 9], [-6, 9], [0, 7]], near ? amber : "#96601f", 3.2);
          this.shape(c, [[-7, -5], [6, -6], [15, -2, 24, 0], [27, 5, 24, 9], [15, 6], [16, 9], [-7, 9]], near ? limb : "#6e3422", 3.6);
          this.shape(c, [[12, -3], [24, -3, 27, 9], [18, 5], [11, 4]], near ? amber : "#96601f", 2.8);
        });
        this.limb(c, kn, an, 9, 7, col, 1.15);
        this.limb(c, hip, kn, 14, 10.5, near ? shell : night, 1.2);
        this.at(c, kn[0], kn[1], dir, () => {                                                                             // knee and shin plate
          this.shape(c, [[-8, -8], [2, -13, 10, -10], [25, -9], [22, 1], [6, 3], [-7, 5]], near ? this.cel(0, -12, 0, 5, shell, night, 0.6) : night, 3.4);
          this.line(c, [[7, -9.4], [6, 2]], near ? jade : jadeDark, 2.6); this.line(c, [[14, -9], [13, 1]], near ? jade : jadeDark, 2.6);
          if (near) this.line(c, [[-3, -7], [2, -9.5]], gloss, 2.4);
        });
      };
      const far = arm(spine(-17, 37), [r.ox, r.oy + kick], true, lie > 0.3 ? 1 : -1);
      claw(far.h, far.a, "#6e3422", 1.1);
      low(-1, true);
      leg(-1, r.bx + lie * 79, r.by - kick);                                     // the feet stand in the air: the shadow stays below him
      leg(1, r.fx + lie * 79, r.fy + kick);

      /* a row of plates: lacquer, jade lacing, amber edge */
      const lace = (x0, x1, y, h, bow, col) => { for (let i = 0, n = Math.round((x1 - x0) / 5.4); i <= n; i++) { const x = lerp(x0, x1, i / n), q = y + bow * (1 - Math.pow((i / n) * 2 - 1, 2)); this.line(c, [[x, q], [x, q + h]], col, 2.6); } };
      this.at(c, r.hx, r.hy, r.torso * 0.8, () => {
        for (const [x, k, w, l] of [[-17, -0.34, 10, 25], [18, 0.36, 10, 23], [0, 0, 12, 27]]) this.at(c, x, -5, -k, () => {
          this.shape(c, [[-w + 1, 0], [w - 1, 0], [w + 4, l - 3], [0, l + 4, -w - 4, l - 3]], x < 0 ? night : this.cel(-w, 0, w + 4, 0, night, shell, 0.36), 3.8);
          for (const y of [4, 13]) { lace(-w - y * 0.1, w + y * 0.1, y, 5, 2, x < 0 ? jadeDark : jade); this.line(c, [[-w - 1 - y * 0.12, y + 7], [0, y + 11, w + 1 + y * 0.12, y + 7]], "#1d0c14", 1.8); }
          this.line(c, [[-w - 2.6, l - 3.4], [0, l + 2.4, w + 2.6, l - 3.4]], amber, 2.6);
        });
      });
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-15, 0], [-25, -24, -22, -42], [0, -56, 23, -42], [29, -22, 16, 0]], this.cel(-22, 0, 25, 0, night, shell, 0.4), 4);
        for (const y of [-9, -19]) { lace(-17, 19, y - 4.6, 5.4, 3, jade); this.line(c, [[-20, y + 3], [2, y + 9, 22, y + 3]], "#1d0c14", 2); }
        this.shape(c, [[-22, -42], [0, -56, 23, -42], [25, -33, 24, -28], [2, -20, -23, -28]], this.cel(0, -50, 0, -22, warm, shell, 0.45), 3.2);     // breast plate
        this.line(c, [[-22, -29.4], [2, -21.4, 23, -29.4]], amber, 2.6);
        sliver(this, c, [6, -46], [20, -33], [20, -44], [14, -40], gloss);
        this.shape(c, [[-17, -7], [1, -3, 18, -7], [18, 1], [1, 6, -17, 1]], amber, 3.4);                                   // belt with its knot
        this.shape(c, [[-3, -1], [-13, 6], [-9, 14], [0, 4], [6, 16], [11, 11], [6, -1]], jade, 3); this.ball(c, 1.5, 0, 4.6, jade, 3);
        // the shield of the neck, and from it the second horn
        this.shape(c, [[-20, -56], [-34, -78, -22, -96], [-22, -101, -29, -106], [-20, -108, -14, -101], [-9, -109, -1, -109], [-7, -101, -13, -93], [-19, -76, -5, -62]], this.cel(-26, 0, 0, 0, night, shell, 0.42), 3.8);
        this.line(c, [[-15, -68], [-21, -80, -16, -93]], gloss, 2.2);
        this.shape(c, [[-34, -30], [-41, -58, -18, -65], [4, -70, 22, -58], [31, -50, 27, -40], [4, -50, -16, -36], [-26, -28, -34, -30]], this.cel(-20, -64, -8, -30, warm, night, 0.55), 4);
        sliver(this, c, [-31, -46], [-10, -61], [-26, -60], [-24, -52], gloss);
        this.line(c, [[-32, -33], [-22, -36, -12, -43], [6, -52, 26, -43]], amber, 2.4);
      });

      /* head: the helmet he was born with */
      this.at(c, S.head[0] + 2, S.head[1] - 1, r.torso * 0.4 + r.head, () => {
        c.scale(1.12, 1.12);
        const twitch = this.state === "idle" ? Math.max(0, wave(this, 5) * wave(this, 0.9)) * 0.3 : 0;
        const feeler = (x, y, a, k) => this.at(c, x, y, a, () => { c.scale(k, k); this.line(c, [[0, 0], [9, -7, 18, -3]], INK, 5.4); this.line(c, [[0, 0], [9, -7, 18, -3]], amber, 2.4); for (const q of [-0.5, 0, 0.5]) this.at(c, 17, -3, q, () => this.shape(c, [[0, -1.6], [6, -3.4, 11, 0], [6, 3.4, 0, 1.6]], amber, 2.4)); });
        feeler(16, 2, -0.1 - twitch, 0.85);
        this.shape(c, [[0, -9], [-16, -8], [-23, 3, -27, 13], [-16, 19, -4, 14], [-1, 0, 0, -9]], this.cel(0, -9, 0, 17, shell, night, 0.5), 3.6);      // neck guard
        this.line(c, [[-19, -1], [-10, 3, -3, 1]], jade, 2.8); this.line(c, [[-23, 6], [-13, 11, -4, 8]], jade, 2.8); this.line(c, [[-25.4, 12], [-15, 17, -5, 13]], amber, 2.2);
        this.shape(c, [[-7, -6], [18, -6], [21, 5], [18, 16, 9, 18], [-2, 18, -7, 8]], this.cel(-7, 0, 20, 0, night, "#8a4628", 0.36), 3.4);              // face
        this.flat(c, [[-5, -5], [19, -5], [20.4, 5], [11, 7], [10, 5], [7, 8], [-5, 6]], INK);
        const eye = (x, y, w, h) => { if (this.mode !== "ink") return; if (dead) { this.line(c, [[x - w, y - h * 0.6], [x + w, y + h * 0.6]], amber, 2); this.line(c, [[x + w, y - h * 0.6], [x - w, y + h * 0.6]], amber, 2); return; }
          if (this.state === "hit") { this.line(c, [[x - w, y - h], [x + w * 0.7, y], [x - w, y + h]], amber, 2.2); return; }
          this.at(c, x, y, 0.16, () => { this.flat(c, [[-w, -h * 0.5], [0, -h * 0.9, w, h * 0.1], [w * 0.7, h * 1.2, -w * 0.2, h], [-w, h * 0.8, -w, -h * 0.5]], "#ffb52e"); this.flat(c, [[-w, h * 0.2], [0, h * 0.5, w, h * 0.3], [w * 0.6, h * 1.2, -w * 0.2, h], [-w, h * 0.8, -w, h * 0.2]], "#e2571c"); });
          dot(this, c, x - w * 0.3, y - h * 0.1, w * 0.3, "#fff8dc"); };
        eye(2.8, 2.6, 6, 4.8); eye(15.6, 2.8, 3.8, 4.2);
        this.shape(c, [[11, 9], [19, 8, 25, 17], [20, 16], [20, 21], [15, 18], [13, 21], [10, 14]], "#d9791f", 2.6);                                             // the brush every beetle has for a mouth
        this.shape(c, [[13, 9], [0, 6, -8, 20], [-2, 18], [-3, 26], [4, 20], [6, 27], [9, 19], [13, 23], [15, 12]], amber, 2.8);
        this.line(c, [[10, 12], [3, 13, -1, 18]], "#a85418", 1.6); this.line(c, [[12, 13], [8, 15, 7, 21]], "#a85418", 1.6);
        this.shape(c, [[-17, -5], [-19, -24, 0, -26], [18, -26, 21, -7], [3, -1, -17, -5]], this.cel(-8, -26, 4, -2, warm, shell, 0.5), 3.8);                  // dome
        this.flat(c, [[-15.4, -6], [-17, -22, -3, -24.4], [-12, -16, -8, -4.4]], night);
        // the great horn, forked twice
        c.save(); c.translate(0, -2); c.scale(0.86, 0.84);
        this.shape(c, [[-1, -23], [22, -24, 31, -47], [27, -55, 19, -56], [11, -56, 7, -64], [16, -62, 20, -64], [16, -70, 19, -77], [25, -65, 36, -58], [43, -66, 42, -80], [49, -74, 49, -67], [54, -68, 60, -75], [61, -62, 45, -50], [42, -20, 17, -8]], this.cel(8, -40, 40, -26, shell, night, 0.52), 4);
        this.line(c, [[9, -21], [27, -26, 35, -50]], gloss, 2.8); this.line(c, [[22, -61], [25, -58]], gloss, 2); this.line(c, [[46, -72], [45, -66]], gloss, 2); c.restore();
        this.shape(c, [[-18, -8], [2, -4, 22, -10], [25, -5], [3, 2, -18, -2]], amber, 3);
        this.ball(c, 10, -12, 4.4, jade, 2.8); dot(this, c, 9, -13.4, 1.4, "#d8fff0");
        feeler(-4, 5, 2.6 + twitch, 0.95);
      });

      /* fan arm in front of everything */
      low(1, false);
      if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
      const near = arm(spine(20, 35), [r.wx, r.wy + kick], false, 1);
      if (this.holds()) this.handOn(c, near.h, limb, 6.4); else claw(near.h, near.a, limb, 1.1);
      this.plate(c, near, shell, amber, jade, 0.94);
      c.restore();
      if (atk > 0.16 && atk < 0.5 && !calm() && this.mode === "ink") {
        const e = clamp((atk - 0.2) / 0.12, 0, 1), z = clamp((atk - 0.32) / 0.14, 0, 1);
        if (e > 0 && z < 1) { const at = (k, R) => { const a = lerp(0.62, -1.15, k); return [52 + Math.cos(a) * R, -84 + Math.sin(a) * R]; }, out = [], inn = [];                       // the lever: up from below
          for (let i = 0; i <= 8; i++) { const k = lerp(z, e, i / 8); out.push(at(k, 104)); inn.unshift(at(k, 104 - 20 * (1 - z) * i / 8)); }
          this.flat(c, [...out, ...inn], amber); this.flat(c, [...out, ...inn.map((p, i) => mid(p, out[8 - i], 0.45))], "#fff0c4"); }
        const d = clamp((atk - 0.16) / 0.34, 0, 1);
        for (const [x, y, q] of [[-64, -6, 9], [-82, -14, 7], [-96, -5, 6], [70, -5, 6]]) dot(this, c, x - Math.sign(-x) * d * 30, y - d * 14, q * (1 - d), "#e9c49a");                 // dust from the braced feet
      }
    },
    /* gunbai: the fan that sends armies forward. 甲 reads the same from both sides */
    weapon(c, x, y, a) {
      this.at(c, x, y, a, () => {
        const P = this.palette;
        if (this.state === "defeat") c.scale(1, lerp(1, 0.34, clamp((this.t - 0.4) / 0.22, 0, 1)));      // ends flat on the ground
        this.shape(c, [[-17, -3], [20, -3], [20, 3], [-17, 3]], P.helm, 3.4);
        for (let i = -13; i < 8; i += 6) this.line(c, [[i, -2.4], [i + 3, 2.4]], P.trim, 1.6);
        this.shape(c, [[14, -4], [14, -25, 34, -23], [42, -22, 45, -17], [51, -24, 64, -18], [73, -11, 74, 0], [73, 11, 64, 18], [51, 24, 45, 17], [42, 22, 34, 23], [14, 25, 14, 4]], P.trim, 4);
        this.flat(c, [[18, -4], [19, -20, 34, -19], [41, -18, 45, -12], [52, -19, 62, -14], [69, -9, 70, 0], [69, 9, 62, 14], [52, 19, 45, 12], [41, 18, 34, 19], [19, 20, 18, 4]], "#1f6e5a");
        this.flat(c, [[18, 1], [70, 1], [69, 9, 62, 14], [52, 19, 45, 12], [41, 18, 34, 19], [19, 20, 18, 4]], "#175244");
        for (const w of [[[62, -9], [62, 9]], [[62, -9], [44, -9]], [[62, 9], [44, 9]], [[53, -9], [53, 9]], [[44, -9], [44, 9]], [[62, 0], [24, 0]]]) this.line(c, w, "#ffe3a0", 3.2);
        this.line(c, [[-17, 0], [-24, 2, -26, 9]], P.cloth, 3);
      });
    },
  });

  /* smooth tube through points [x, y, half width]; returns its two sides, L = back, R = belly */
  const tube = (f, c, pts, fill, ink) => {
    const L = [], R = [], M = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      for (let k = 0; k < (i === n - 2 ? 4 : 3); k++) { const t = k / 3, q = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); M.push([q(0), q(1), lerp(p1[2], p2[2], t)]); }
    }
    M.forEach((m, j) => { const a = M[Math.max(0, j - 1)], b = M[Math.min(M.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / d * m[2], y = (b[0] - a[0]) / d * m[2]; L.push([m[0] + x, m[1] + y]); R.push([m[0] - x, m[1] - y]); });
    f.shape(c, [...L, ...R.slice().reverse()], fill, ink);
    return { L, R, M };
  };

  /* ===== Itsumade: the bird that circled over the palace in the plague year and asked how long =====
     w = the head · ua, fa / ub, fb: upper and fore wing, near / far · sa, sb: which way their feathers fan · sp: how far
     tx, ty: tip of the tail, am: how much it winds · ta: where the talons point · jaw */
  defineFoe({
    id: "itsumade", level: "n2", temper: "quick", name: "以津", sub: "ITSUMADE · THE CRYING BIRD", call: "IT", size: 1.04,
    intro: "“Until when?” it cries above the burning roofs, night after night. It means the unburied dead. It could also mean your revision. Answer quickly.",
    colors: { foe: "#d4e04a", deep: "#5d6614", glow: "#f6ffb0", slab: "#3a3d2c", under: "#14160f", name: "#f4ffb8" },
    palette: { robe: "#8b8d84", trim: "#d4e04a", skin: "#d8cfb4", helm: "#4b4d50", crest: "#ff5533", cloth: "#d8402c" },
    crest: [
      { fill: "#2c2a34", stroke: "#14160f", "stroke-width": "3", d: "M24 60 4 66 14 50-6 44 12 34-2 14 18 18 14-8 32 4 38-20 50-4 62-20 68 4 86-8 82 18 102 14 88 34 106 44 86 50 96 66 76 60Z" },
      { fill: "#ff5533", d: "M38-20 50-4 62-20 60-4 50 6 40-4ZM14-8 25-1 21 6ZM86-8 75-1 79 6Z" },
      { fill: "#d8cfb4", stroke: "#14160f", "stroke-width": "3", d: "M22 36Q24 10 50 10 76 10 78 36L74 60 62 80H38L26 60Z" },
      { fill: "#a89c80", d: "M50 10Q76 10 78 36L74 60 62 80H54L64 50Z" },
      { fill: "none", stroke: "#7d7058", "stroke-width": "2.6", d: "M36 20Q50 15 64 20M38 27Q50 22 62 27M28 58Q32 66 38 70M72 58Q68 66 62 70" },
      { fill: "#2a1c22", d: "M26 44 45 32 47 48 38 56 28 54ZM74 44 55 32 53 48 62 56 72 54Z" },
      { fill: "#e6f04e", d: "M30 47 44 40Q45 50 38 52 32 52 30 47ZM70 47 56 40Q55 50 62 52 68 52 70 47Z" },
      { fill: "#d8402c", d: "M39 43A3.4 3.4 0 1 0 39 50 3.4 3.4 0 1 0 39 43ZM61 43A3.4 3.4 0 1 0 61 50 3.4 3.4 0 1 0 61 43Z" },
      { fill: "#d4e04a", d: "M33 54 37 55 36 74 33 70ZM67 54 63 55 64 74 67 70Z" },
      { fill: "#d4e04a", stroke: "#14160f", "stroke-width": "3", d: "M50 40Q62 46 66 62L62 60 61 69 57 64 56 75 53 71 50 98 47 71 44 75 43 64 39 69 38 60 34 62Q38 46 50 40Z" },
      { fill: "#8f9a24", d: "M50 40Q62 46 66 62L62 60 61 69 57 64 56 75 53 71 50 98Z" },
      { fill: "#14160f", d: "M44 53 47 57 45 59ZM56 53 53 57 55 59Z" },
    ],
    build: { leg: [27, 39], arm: [36, 42], spine: 40, neck: 10, chains: [], gap: 117, size: 1, hop: 34, drop: [96, -5, 3.1] },
    poses: {
      idle:   more(pose(-18, -96, 0, 0.05, 40, -142, 0, 14, -47, -12, -41, 0, 0), { ua: -2.55, fa: -3.05, sa: -1, ub: -1.95, fb: -2.7, sb: -1, sp: 1, tx: -96, ty: -20, am: 15, ta: 1.3, jaw: 0.12 }),
      coil:   more(pose(-26, -106, 0, -0.3, 24, -152, 0, 6, -58, -16, -52, 0, 0), { ua: -2.2, fa: -2.5, sa: -1, ub: -1.85, fb: -2.45, sb: -1, sp: 0.85, tx: -100, ty: -26, am: 19, ta: 1.1, jaw: 1 }),
      dash:   more(pose(-6, -114, 0, 0.1, 42, -148, 0, 44, -90, 28, -74, 0, 0), { ua: -2.75, fa: -2.95, sa: -1, ub: -2.1, fb: -2.5, sb: -1, sp: 0.6, tx: -112, ty: -84, am: 8, ta: 0.4, jaw: 0.7 }),
      strike: more(pose(0, -100, 0, 0.3, 50, -134, 0, 72, -88, 62, -58, 0, 0), { ua: -2.35, fa: -2.8, sa: -1, ub: -1.85, fb: -2.5, sb: -1, sp: 1, tx: -104, ty: -58, am: 13, ta: 0.05, jaw: 0.9 }),
      follow: more(pose(4, -94, 0, 0.42, 54, -124, 0, 74, -74, 64, -44, 0, 0), { ua: -2.6, fa: -3.15, sa: -1, ub: -2, fb: -2.7, sb: -1, sp: 1, tx: -100, ty: -40, am: 16, ta: 0.35, jaw: 0.5 }),
      hit:    more(pose(-18, -94, 0, -0.45, 14, -140, 0, 30, -56, 12, -38, 0, 0), { ua: -2.9, fa: -3.6, sa: -1, ub: -2.2, fb: -2.9, sb: -1, sp: 1, tx: -86, ty: -10, am: 18, ta: 0.9, jaw: 0.8 }),
      win:    more(pose(-12, -98, 0, -0.42, 34, -144, 0, 20, -44, -6, -36, 0, 0), { ua: -2.4, fa: -2.75, sa: -1, ub: -1.9, fb: -2.4, sb: -1, sp: 1.05, tx: -92, ty: -16, am: 17, ta: 1.2, jaw: 1 }),
      fall:   more(pose(-66, -16, 0, -0.06, -6, -31, 0, 8, -16, -8, -15, 0, 0), { ua: -0.72, fa: 0.2, sa: 1, ub: -2.75, fb: -3.2, sb: -1, sp: 0.8, tx: -158, ty: -4, am: 5, ta: 3, jaw: 0 }),
    },
    draw(c, S) {
      const { r, P, B } = S, lie = clamp(-r.tilt / 1.45, 0, 1), now = calm() ? 0 : this.clock, atk = this.state === "attack" ? this.t : 0, idle = this.state === "idle" || this.state === "win", dead = this.state === "defeat" && this.t > 0.5;
      const ash = P.robe, dark = P.helm, soot = "#2c2a34", acid = P.trim, acidDark = "#8f9a24", ember = P.crest, skin = P.skin, skinDark = "#a89c80";
      c.save(); c.rotate(-r.tilt); if (this.state === "defeat") c.translate(0, -r.lift);                                 // it falls its own way: always drawn in the ground's frame
      if (idle) c.translate(0, wave(this, 1.7) * 4);
      const flap = idle ? 1 : 0, f1 = wave(this, 3.4) * 0.16 * flap, f2 = wave(this, 3.4, -0.9) * 0.26 * flap;

      /* a long ragged feather, split and singed; it never goes through the ground */
      const feather = (x, y, a, L, w, col, lit, k) => {
        if (y + Math.sin(a) * L > -3) { const m = Math.asin(clamp((-3 - y) / L, -1, 1)); a = Math.cos(a) < 0 ? Math.PI - m : m; }
        this.at(c, x, y, a, () => {
          this.shape(c, [[0, -w * 0.5], [L * 0.3, -w, L * 0.56, -w * 0.9], [L * 0.61, -w * 0.45], [L * 0.66, -w * 0.9], [L * 0.86, -w * 0.6], [L, k % 2 ? w * 0.3 : -w * 0.2], [L * 0.84, w * 0.5], [L * 0.76, w * 0.95], [L * 0.7, w * 0.45], [L * 0.64, w], [L * 0.3, w * 0.9, 0, w * 0.5]], col, 3);
          this.flat(c, [[L * 0.04, -w * 0.3], [L * 0.3, -w * 0.75, L * 0.54, -w * 0.64], [L * 0.56, 0], [L * 0.04, 0]], lit);
          this.flat(c, [[L * 0.67, -w * 0.62], [L * 0.86, -w * 0.4], [L - 1, k % 2 ? w * 0.28 : -w * 0.18], [L * 0.84, w * 0.3], [L * 0.76, w * 0.66], [L * 0.71, 0]], k % 3 ? soot : ember);
          if (L > 50) this.line(c, [[2, 0], [L * 0.52, 0]], k % 3 ? soot : acidDark, 1.4);
        });
      };
      const wingOf = (root, a, b, side, near) => {
        const el = [root[0] + Math.cos(a) * B.arm[0], root[1] + Math.sin(a) * B.arm[0]], wr = [el[0] + Math.cos(b) * B.arm[1], el[1] + Math.sin(b) * B.arm[1]], col = near ? ash : "#5f6163", lit = near ? "#b4b5a8" : "#75777a", col2 = near ? "#6b6d6a" : dark;
        [[0.05, 30, 1.8], [0.34, 40, 1.68], [0.64, 46, 1.5]].forEach(([m, L, d], i) => { const p = mid(el, wr, m); feather(p[0], p[1], b + side * d * lerp(0.7, 1, r.sp), L, 5, col2, near ? "#85877f" : "#55575c", i); });
        [[46, 1.2], [62, 0.88], [72, 0.56], [76, 0.24], [60, -0.06]].forEach(([L, d], i) => feather(wr[0], wr[1], b + side * d * lerp(0.4, 1.1, r.sp), L, 5.2, col, lit, i + 1));
        this.limb(c, el, wr, 4.8, 3.6, near ? ash : dark, 1.05); this.limb(c, root, el, 8, 4.6, near ? ash : dark, 1.1);                          // skin over bone
        this.at(c, wr[0], wr[1], b, () => { this.shape(c, [[-3, -3 * side], [5, -12 * side, 15, -12 * side], [9, -6 * side, 5, 1 * side]], near ? acid : acidDark, 2.8); });      // thumb claw
        if (near) for (const [m, w] of [[0.3, 4], [0.5, 3.4], [0.7, 3]]) { const p = mid(root, el, m); this.at(c, p[0], p[1], a, () => this.line(c, [[-3, -w], [1, 0], [-3, w]], soot, 1.6)); }
      };
      const chest = [r.hx, r.hy], head = [r.wx, r.wy];
      const nearWing = () => { wingOf([chest[0] - 5, chest[1] - 5], r.ua + f1, r.fa + f2, r.sa, true);
        this.at(c, chest[0] - 5, chest[1] - 5, 0, () => { this.shape(c, [[-9, -7], [1, -12, 9, -4], [15, 7], [7, 4], [6, 16], [-1, 6], [-7, 14], [-7, 4], [-15, 4]], "#6b6d6a", 3); this.flat(c, [[-7, -6], [1, -9.6, 7, -3], [2, 0], [-4, -1]], "#a9aa9e"); }); };
      wingOf([chest[0] + 4, chest[1] - 8], r.ub - f1, r.fb - f2, r.sb, false);

      /* the snake it is made of */
      const hip = [chest[0] - lerp(9, 30, lie), chest[1] + lerp(25, 5, lie)], tip = [r.tx, r.ty], long = Math.hypot(tip[0] - hip[0], tip[1] - hip[1]) || 1, out = [(tip[1] - hip[1]) / long, (hip[0] - tip[0]) / long];
      const bend = (p, q, k, d) => [lerp(p[0], q[0], k) + (q[1] - p[1]) / 60 * d, lerp(p[1], q[1], k) - (q[0] - p[0]) / 60 * d];
      const wind = [[0.18, 7.6], [0.36, 6.8], [0.54, 5.8], [0.7, 4.7], [0.86, 3.2], [1, 1.5]].map(([k, w]) => { const q = -Math.sin(k * 6.6 - now * 2.2 * (1 - lie)) * r.am * Math.min(1, k * 3) * (1.1 - k * 0.5), y = lerp(hip[1], tip[1], k) + out[1] * q; return [lerp(hip[0], tip[0], k) + out[0] * q, Math.min(y, -w - 1), w]; });
      const n1 = bend(head, chest, 0.34, 8), n2 = bend(head, chest, 0.7, -7);
      const body = tube(this, c, [[head[0] - 5, head[1] + 7, 6], [...n1, 6.4], [...n2, 8], [chest[0] + 3, chest[1] - lerp(6, 2, lie), 13], [chest[0] - lerp(1, 12, lie), chest[1] + lerp(9, 1, lie), 11.5], [...hip, 8], ...wind], ash, 4);
      const n = body.M.length, cut = (j, k) => [lerp(body.L[j][0], body.R[j][0], k), lerp(body.L[j][1], body.R[j][1], k)], strip = (k0, k1, col) => { const a = [], b = []; for (let j = 1; j < n; j++) { a.push(cut(j, k0)); b.unshift(cut(j, k1)); } this.flat(c, [...a, ...b], col); };
      strip(0.08, 0.34, "#a9aa9e"); strip(0.62, 0.8, acid); strip(0.8, 0.95, acidDark);
      for (let j = 2; j < n - 2; j++) { this.line(c, [cut(j, 0.62), cut(j, 0.95)], "#4d5414", 1.6); if (j % 2 && (j < 8 || j > 14)) this.line(c, [cut(j, 0.14), cut(j + 1, 0.3), cut(j, 0.46)], dark, 2); }
      for (const j of [9, 11, 13]) this.line(c, [cut(j, 0.24), cut(j + 1, 0.6)], soot, 2.6);                              // you can count its ribs
      const end = body.M[n - 1], ea = Math.atan2(end[1] - body.M[n - 3][1], end[0] - body.M[n - 3][0]);
      [[-0.45, 24], [0.4, 22], [0, 32]].forEach(([a, L], i) => feather(end[0], end[1], ea + a, L, 4.6, i ? ash : dark, i ? "#b4b5a8" : "#75777a", i + 1));

      /* legs like dry twigs, talons like daggers */
      const leg = (hx, hy, fx, fy, near) => {
        const kn = joint(hx, hy, fx, fy, B.leg[0], B.leg[1], lie > 0.5 ? 1 : 0.9), col = near ? acid : acidDark, a = r.ta;
        this.at(c, fx, fy, a, () => { for (const [q, L] of [[2.75, 5], [-0.62, 9], [0.62, 9], [0, 11]]) this.at(c, 0, 0, q * lerp(1, 0.6, lie), () => {
          const s = q > 0.1 ? 1 : -1; this.shape(c, [[L - 3, -4], [L + 11, -6.5 * 1, L + 23, 3 * s], [L + 10, 1.4, L - 3, 4]], near ? "#fbf3d2" : "#b9b294", 2.8); this.limb(c, [0, 0], [L, 0], 4.4, 4, col, 1.05); }); });
        this.limb(c, kn, [fx, fy], 4.8, 4.2, col, 1);
        for (const m of [0.3, 0.5, 0.7]) { const p = mid(kn, [fx, fy], m), d = Math.atan2(fy - kn[1], fx - kn[0]); this.line(c, [[p[0] - Math.sin(d) * 3.6, p[1] + Math.cos(d) * 3.6], [p[0] + Math.sin(d) * 3.6, p[1] - Math.cos(d) * 3.6]], "#4d5414", 1.6); }
        const d = Math.atan2(kn[1] - hy, kn[0] - hx);
        for (const [q, m] of [[0.5, 0.25], [-0.42, 0.3], [0.1, 0.7]]) this.at(c, lerp(hx, kn[0], m), lerp(hy, kn[1], m), d + q, () => this.shape(c, [[-4, -4], [8, -5], [20, 0], [7, 4], [-4, 4]], near ? ash : dark, 3));
        this.limb(c, [hx, hy], mid([hx, hy], kn, 0.7), 8, 5, near ? ash : dark, 1.1);
        for (const m of [0.05, 0.3, 0.55]) { const p = mid([hx, hy], kn, m); this.at(c, p[0], p[1], d, () => this.line(c, [[-2, -4], [2.4, 0], [-2, 4]], near ? "#c4c5b6" : "#75777a", 1.8)); }
      };
      leg(chest[0] - lerp(9, 24, lie), chest[1] + lerp(18, 3, lie), r.bx - lie * 118, r.by, false);
      leg(chest[0] - lerp(1, 10, lie), chest[1] + lerp(17, 4, lie), r.fx - lie * 112, r.fy, true);

      /* head: an old man's face with a saw for a mouth */
      const face = () => this.at(c, head[0], head[1], r.head, () => {
        c.scale(1.22, 1.22);
        const jaw = clamp(r.jaw + (this.state === "idle" ? Math.max(0, wave(this, 1.3) - 0.6) * 1.2 : 0), 0, 1), blow = wave(this, 3.1), fold = "#7d7058";
        // hair: long thin locks, torn back by the hot wind
        const lock = (x, y, a, L, w, q, hot) => this.at(c, x, y, lerp(a, 3.25, lie * 0.6) + blow * 0.05, () => { this.shape(c, [[0, -w], [L * 0.55, -w * 1.3 - q, L, q * 1.3], [L * 0.5, w * 0.7 - q * 0.3, 0, w]], soot, 3); this.flat(c, [[2, -w * 0.5], [L * 0.5, -w * 0.9 - q, L * 0.8, q * 0.5 - 1], [L * 0.45, -q * 0.6, 2, w * 0.2]], hot ? ember : "#565563"); });
        for (const l of [[-9, 7, 2.3, 22, 3.2, 4], [-12, 2, 2.62, 34, 4.2, 6], [6, -26, 4.05, 22, 3, 7], [-13, -4, 2.8, 38, 4.4, 7, 1], [1, -25, 3.95, 32, 4, 9], [-13, -11, 3.1, 50, 5, 9], [-4, -23, 3.72, 38, 4.4, 8, 1], [-10, -18, 3.42, 46, 5, 9]]) lock(...l);
        // throat, lower beak with its saw teeth
        if (jaw > 0.1) this.shape(c, [[8, 0], [27, 2], [25, 6 + jaw * 13], [8, 13]], "#7c1420", 3);
        this.at(c, 6, 9, jaw * 0.6, () => { this.shape(c, [[-3, -5], [5, -3.6], [7, -7.4], [10, -3], [12.6, -7], [15, -2.4], [17.8, -6], [20, -1.6], [28, 1], [17, 4.6, 5, 5], [-4, 5]], acidDark, 3); });
        this.shape(c, [[-14, -8], [-15, -26, 0, -28], [14, -28, 17, -14], [16.6, -6], [18.6, -1], [13, 5], [11, 15], [6, 25], [-1, 24], [-5, 15], [-12, 8], [-13.4, 0]], this.cel(-16, 0, 20, 0, skinDark, skin, 0.34), 3.6);
        this.flat(c, [[-9, 3], [-2, 4.6], [2, 12], [0, 20], [-4, 14]], "#8a7d64");                                               // hollow cheek
        this.shape(c, [[-12, -9], [-21, -13, -19.6, -2], [-17, 6, -11, 4]], skin, 2.8); this.line(c, [[-13, -6], [-17.4, -7, -15.4, 1]], fold, 1.6);     // ear
        for (const w of [[[-6, -23], [3, -26, 12, -23]], [[-5, -19.4], [3, -22, 10, -20]], [[-11, -4], [-8, -2.6]], [[-11, -0.6], [-8, 0.4]], [[-1, 20], [3, 18.6, 6, 20]], [[1, 16.6], [5, 15, 8, 16.4]]]) this.line(c, w, fold, 1.6);
        // upper beak: a nose that never stopped growing
        this.shape(c, [[8, -9], [18, -13, 28, -6], [41, 2, 39, 17], [38, 23, 34, 28], [34, 14, 27.4, 6], [25, 9.6], [22.6, 4.4], [19.6, 9], [17, 4], [14, 8.6], [11.6, 3.6], [8.4, 7], [5, 1]], this.cel(12, -10, 22, 10, acid, acidDark, 0.52), 3.4);
        this.flat(c, [[37.4, 8], [39, 14, 36, 23], [34, 14, 31, 9]], soot);
        this.line(c, [[13, -8.4], [25, -8.4, 33, 1.4]], "#f8ffb4", 2); this.line(c, [[15.6, -2], [20, -3.2]], "#3b4010", 2.2);
        // eyes: near and far, red with weeping
        const eye = (x, y, w, h) => {
          this.flat(c, [[x - w * 1.5, y - h * 0.1], [x - w * 0.8, y - h * 1.7, x + w * 0.9, y - h * 1.8], [x + w * 1.4, y - h * 0.2], [x + w * 0.9, y + h * 1.7, x - w * 0.4, y + h * 1.6], [x - w * 1.3, y + h * 0.9, x - w * 1.5, y - h * 0.1]], "#3a2029");
          if (dead) { this.line(c, [[x - w, y - 0.6], [x, y + h * 0.9, x + w, y - 0.6]], skin, 2); return; }
          if (this.state === "hit") { this.line(c, [[x - w, y - h * 0.8], [x + w * 0.7, y], [x - w, y + h * 0.8]], acid, 2.2); return; }
          if (this.state === "idle" && !calm() && (this.clock * 0.37) % 1 < 0.04) { this.line(c, [[x - w, y], [x, y + h * 0.7, x + w, y]], skin, 2); return; }
          this.flat(c, [[x - w, y + h * 0.55], [x - w * 0.2, y - h * 0.9, x + w, y - h * 0.9], [x + w * 1.1, y + h * 0.7, x + w * 0.1, y + h], [x - w * 0.6, y + h * 1.1, x - w, y + h * 0.55]], "#f2fb78"); dot(this, c, x + w * 0.36, y + h * 0.1, w * 0.4, "#d8301e"); dot(this, c, x + w * 0.36, y + h * 0.1, w * 0.17, INK);
          this.line(c, [[x - w * 0.9, y + h * 1.5], [x + w * 0.2, y + h * 2, x + w, y + h * 1.4]], fold, 1.4); };
        eye(0.4, -8, 4.6, 3.9); eye(14.2, -14.4, 2, 2.8);
        this.flat(c, [[-1.6, -1.4], [1.4, -1.6], [1.8, 6, 0.4, 14], [-1.4, 8, -1.6, -1.4]], acid);                                          // the tears have left a track
        this.shape(c, [[-9.4, -10], [-4, -17, 6, -22], [6, -18.6], [-1, -15.4, -8, -8]], soot, 1.2); this.shape(c, [[10.4, -23], [15.4, -22.6, 18, -17], [15.6, -18.6, 10.8, -20.6]], soot, 1.2);
        // the cry, cut out of paper
        const loud = atk ? clamp(Math.min((atk - 0.03) / 0.04, (0.21 - atk) / 0.04), 0, 1) : this.state === "win" ? clamp(this.t / 0.2, 0, 1) : 0;
        if (loud > 0 && !calm() && this.mode === "ink") for (let i = 0; i < 3; i++) { const run = (this.clock * 2.2 + i / 3) % 1, R = 14 + run * 50, w = 8 * Math.sin(run * Math.PI) * loud;
          if (w > 1) { const arc = (q) => Array.from({ length: 11 }, (_, j) => { const u = j / 5 - 1, v = u * 0.72 + 0.12, z = R + q * w * (1 - u * u); return [22 + Math.cos(v) * z, 6 + Math.sin(v) * z]; }); this.path(c, [...arc(1), ...arc(0).reverse()]); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = i === 1 ? ember : "#f2fb86"; c.fill(); } }
      });
      // ragged collar where the snake becomes a bird
      if (lie < 0.5) nearWing();
      face();
      if (lie >= 0.5) nearWing();

      if (this.mode === "ink" && !calm() && atk > 0.2 && atk < 0.42) { const e = clamp((atk - 0.2) / 0.05, 0, 1), z = clamp((atk - 0.29) / 0.13, 0, 1);      // four cuts of the talons
        [[92, -128, 118, -70], [102, -114, 130, -54], [96, -92, 122, -36]].forEach(([x0, y0, x1, y1], i) => { const a = [lerp(x0, x1, z), lerp(y0, y1, z)], b = [lerp(x0, x1, e), lerp(y0, y1, e)], m = mid(a, b), w = 11 * (1 - z);
          this.flat(c, [a, [m[0] + 12 + w, m[1] - 4, b[0], b[1]], [m[0] + 12 - w, m[1] + 4, a[0], a[1]]], i === 1 ? ember : acidDark); this.flat(c, [a, [m[0] + 12 + w * 0.5, m[1] - 2, b[0], b[1]], [m[0] + 12 - w * 0.5, m[1] + 2, a[0], a[1]]], "#fbffd0"); }); }
      c.restore();
    },
    /* the last feather comes down after it */
    weapon(c, x, y, a) { if (this.state === "defeat") this.at(c, x, y, a, () => { this.shape(c, [[-6, -1], [12, -8, 34, -4], [48, 1], [34, 4], [10, 6, -6, 1]], this.palette.robe, 3); this.flat(c, [[34, -3], [46, 1], [34, 3]], this.palette.crest); this.line(c, [[-10, 0], [34, 0]], INK, 1.8); }); },
  });
}
