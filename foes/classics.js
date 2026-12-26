/* ============================================================
   Kanji Duel — the three first enemies: Oni (N5), Rōnin (N4), Dragon Lord (N1)
   draw and weapon are called with the Fighter as `this`; its brushes are in fighter.js.
   ============================================================ */
"use strict";

/* ===== Oni ===== */
defineFoe({
  id: "oni", level: "n5", temper: "heavy", name: "鬼", sub: "ONI · THE OGRE", call: "HIM", size: 0.98,
  intro: "A red-skinned ogre blocks the mountain pass, swinging a studded iron club. He hits hard, and he does not forgive hesitation.",
  colors: { foe: "#ea4a33", deep: "#961b1b", glow: "#ffb37a", slab: "#8f1920", under: "#120c12", name: "#fff6e4" },
  palette: { robe: "#5a3a1a", trim: "#d6a838", skin: "#c0392b", helm: "#160d08", crest: "#d9b25a" },
  crest: [
    { fill: "#160d08", d: "M50 14 36 20 24 18 24 30 12 36 20 46 10 58 22 62 20 74 80 74 78 62 90 58 80 46 88 36 76 30 76 18 64 20Z" },
    { fill: "#fff3d6", d: "M34 32Q14 16 20-12 26 8 46 24ZM66 32Q86 16 80-12 74 8 54 24Z" },
    { fill: "#d8402c", d: "M26 44Q30 26 50 26 70 26 74 44L72 66Q64 86 50 88 36 86 28 66Z" },
    { fill: "#a32318", d: "M50 26Q70 26 74 44L72 66Q64 86 50 88Z", opacity: ".55" },
    { fill: "#160d08", d: "M28 40 48 50 47 56 28 48ZM72 40 52 50 53 56 72 48Z" },
    { fill: "#ffd94a", d: "M32 50 46 56 42 60 33 57ZM68 50 54 56 58 60 67 57Z" },
    { fill: "#2a0807", d: "M34 68Q50 62 66 68 62 80 50 80 38 80 34 68Z" },
    { fill: "#fff3d6", d: "M36 72 39 58 44 70ZM64 72 61 58 56 70Z" },
  ],
  build: { leg: [27, 29], arm: [33, 34], spine: 54, neck: 7, chains: [[1.1, -16, 6, 9, 0.6]], gap: 112, size: 1.17, hop: 26, drop: [30, -11, 0.02] },
  poses: {
    idle:   pose(-8, -48, 0.36, -0.1, 27, -72, -2.42, 30, 0, -36, 0, 40, -46),
    coil:   pose(-20, -40, 0, 0, -6, -132, -2.7, 28, 0, -42, 0, 38, -92),
    dash:   pose(10, -54, 0.3, 0, 8, -146, -2.6, 38, -16, -40, -22, 50, -80),
    strike: pose(10, -36, 0.72, -0.4, 60, -50, 0.36, 48, 0, -48, 0, 46, -28),
    follow: pose(11, -34, 0.92, -0.45, 58, -42, 0.27, 48, 0, -48, 0, 44, -22),
    hit:    pose(-16, -46, -0.3, -0.35, 10, -112, -2.6, 30, -7, -38, 0, 36, -108),
    win:    pose(-4, -52, 0, -0.2, 16, -146, -1.6, 26, 0, -28, 0, 44, -118),
    fall:   pose(0, -52, 0, -0.2, 22, -70, 0, 14, -4, -2, 0, 26, -122),
  },
  draw(c, S) {
    const { r, P, B } = S, dim = hexTint(P.skin, -0.32), gold = P.trim;
    const leg = (fx, fy, col, side) => {
      const hip = [r.hx + side * 9, r.hy], kn = joint(hip[0], hip[1], fx, fy - 8, B.leg[0], B.leg[1], -1);
      this.limb(c, kn, [fx, fy - 8], 11, 8, col, 1.25); this.limb(c, hip, kn, 16, 12, col);
      this.shape(c, [[fx - 10, fy - 9], [fx - 11, fy], [fx + 16, fy], [fx + 16, fy - 8, fx + 6, fy - 12]], col);
      for (const x of [6, 11, 16]) this.flat(c, [[fx + x - 2, fy - 4], [fx + x + 3, fy + 0.5], [fx + x - 3, fy + 0.5]], "#f3e6c8");
      this.shape(c, [[fx - 9.5, fy - 17], [fx + 9.5, fy - 17], [fx + 9, fy - 11], [fx - 9.5, fy - 11]], gold, 3.2);
    };
    const fist = (h, col) => { this.ball(c, h[0], h[1], 10, col); };
    const far = this.arm(c, S, -14, [r.ox, r.oy], 14, 10.5, dim, dim);
    fist(far.h, dim);
    leg(r.bx, r.by, dim, -1); leg(r.fx, r.fy, P.skin, 1);
    this.ribbon(c, S, 0, 30, 9, "#2a1830", "#170c1e", true);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // tiger skin
      this.shape(c, [[-20, -8], [20, -8], [25, 14], [14, 11], [9, 25], [0, 13], [-9, 23], [-14, 11], [-24, 14]], this.cel(-22, 0, 24, 0, tint(gold, -0.35), gold, 0.4));
      for (const x of [-15, -6, 4, 14]) this.flat(c, [[x - 2.4, -5], [x + 3, -5], [x + 1 + x * 0.12, 9]], INK);
      // trunk
      this.shape(c, [[-20, -4], [-33, -28, -27, -54], [-10, -68, 14, -60], [36, -48, 25, -22], [23, -8, 20, -4], [0, 2, -20, -4]], this.cel(-28, -20, 30, -34, dim, P.skin, 0.42));
      this.flat(c, [[27, -51], [32, -40, 24, -22], [21, -8, 18, -5], [13, -5], [22, -30, 19, -55]], tint(P.skin, 0.25));
      const cut = tint(P.skin, -0.55);
      this.line(c, [[-4, -36], [8, -27, 24, -35]], cut, 2.6); this.line(c, [[8, -31], [10, -10]], cut, 2.2);
      this.line(c, [[0, -23], [10, -20, 20, -23]], cut, 2); this.line(c, [[1, -14], [10, -11, 19, -14]], cut, 2);
      // rope belt with paper strips
      this.shape(c, [[-21, -10], [0, -3, 21, -10], [22, -2], [0, 5, -22, -2]], "#e9dcb8", 3.6);
      for (let x = -15; x < 18; x += 8) this.line(c, [[x, -6], [x + 4, 0]], "#9c8659", 1.8);
      for (const x of [-8, 9]) this.shape(c, [[x - 3, 2], [x + 4, 2], [x + 1, 9], [x + 6, 9], [x + 2, 19], [x - 2, 11], [x - 5, 11]], "#fffaf0", 2.6);
    });
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 15, [r.wx, r.wy], 16.5, 12, P.skin, P.skin);
    fist(near.h, P.skin);
    this.limb(c, [near.h[0] + (near.el[0] - near.h[0]) * 0.32, near.h[1] + (near.el[1] - near.h[1]) * 0.32], [near.h[0] + (near.el[0] - near.h[0]) * 0.5, near.h[1] + (near.el[1] - near.h[1]) * 0.5], 11, 11.6, gold, 1);
    this.at(c, S.head[0] + 17, S.head[1] - 1, r.torso * 0.3 + r.head, () => {
      const hair = "#2a1830";
      this.shape(c, [[-18, 8], [-29, 2], [-21, -4], [-28, -15], [-15, -14], [-14, -27], [-4, -19], [5, -28], [9, -17], [16, -12], [0, 0]], hair);
      const horn = (pts) => this.shape(c, pts, this.cel(0, -46, 0, -14, "#fff6dc", "#d8a24a", 0.55), 3.6);
      horn([[-10, -15], [-16, -30, -4, -46], [2, -30, 1, -16]]);
      this.shape(c, [[-14, -10], [2, -22, 17, -11], [21, -4], [19, 8], [12, 17, 0, 16], [-11, 13, -14, -10]], this.cel(-14, 0, 20, -4, dim, P.skin, 0.4));
      this.shape(c, [[-14, -5], [-25, -9], [-15, 5]], dim, 3.2);
      horn([[4, -15], [6, -30, 9, -44], [19, -32, 15, -16]]);
      this.flat(c, [[-3, -9], [6, -3], [5, 1], [-3, -3]], INK); this.flat(c, [[20, -9], [10, -3], [11, 1], [20, -4]], INK);   // brows
      if (this.state === "hit" || !this.holds()) for (const [x, y, s] of [[1.5, 0.5, 3.6], [15.5, 0.5, 3]]) { this.line(c, [[x - s, y - s], [x + s, y + s]], "#ffe14d", 2.6); this.line(c, [[x + s, y - s], [x - s, y + s]], "#ffe14d", 2.6); }
      else { this.flat(c, [[-2, -2], [6, 1.5], [0, 3]], "#ffe14d"); this.flat(c, [[19, -2.5], [11, 1.5], [17, 2.6]], "#ffe14d"); }
      this.flat(c, [[-3, 7], [8, 4, 19, 6], [17, 13, 8, 13.5], [0, 13, -3, 7]], "#3a0d16");
      this.flat(c, [[-1, 12.5], [1, 3], [4, 12]], "#fff6dc"); this.flat(c, [[13, 12], [15.6, 3], [17.6, 11]], "#fff6dc");
      this.flat(c, [[5, 6], [12, 6], [10, 8.4], [7, 8.4]], "#fff6dc");
    });
  },
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-20, -4], [14, -5], [14, 5], [-20, 4]], "#7a4a2a", 3.6);
      this.shape(c, [[-25, -6], [-19, -6], [-19, 6], [-25, 6]], this.palette.trim, 3.2);
      this.shape(c, [[13, -8], [60, -14, 88, -16], [98, 0, 88, 16], [60, 14, 13, 8]], this.cel(0, -14, 0, 14, "#5b5f7d", "#2c2b44", 0.42, "#9aa0c4"));
      for (const bx of [20, 82]) this.line(c, [[bx, -8 - bx * 0.08], [bx, 8 + bx * 0.08]], this.palette.trim, 4);
      if (this.mode === "ink") for (let i = 0; i < 4; i++) for (const k of [-1, 0, 1]) { c.beginPath(); c.arc(30 + i * 13 + (k ? 0 : 6), k * (7 + i), 2.7, 0, Math.PI * 2); c.fillStyle = this.palette.crest; c.fill(); }
    });
  },
});

/* ===== Rōnin: straw hat, torn cape, the sword still in its sheath ===== */
defineFoe({
  id: "ronin", level: "n4", temper: "steady", name: "牢人", sub: "RŌNIN · THE WANDERER", call: "HIM", size: 1.06,
  intro: "A masterless swordsman bars the bridge, face hidden beneath a tattered straw hat. Calm and precise, he waits for the one answer you are not sure of.",
  colors: { foe: "#6fa3e6", deep: "#2a5596", glow: "#dcebff", slab: "#1f3a63", under: "#0d1220", name: "#fff6e4" },
  palette: { robe: "#27406b", trim: "#cdbb93", skin: "#e8c39a", helm: "#16233f", crest: "#cfd6e0" },
  crest: [
    { fill: "#1c2f52", d: "M8 100 26 74H74L92 100Z" },
    { fill: "#cdbb93", d: "M34 74 50 92 66 74Z" },
    { fill: "#c99d74", d: "M32 46H68V64Q64 80 50 82 36 80 32 64Z" },
    { fill: "#1a1410", d: "M30 44H70V61H30Z" },
    { fill: "#ff5a45", d: "M34 53 46 56 45 59 35 57Z" },
    { fill: "#5b3a26", d: "M36 68Q50 62 64 68 60 82 50 83 40 82 36 68Z" },
    { fill: "#e2cf9f", d: "M50-10 108 50Q50 62-8 50Z" },
    { fill: "#a98f5c", d: "M50-10 108 50Q80 56 50 56Z" },
    { fill: "none", stroke: "#6d5630", "stroke-width": "2", d: "M50-10 14 52M50-10 34 55M50-10V56M50-10 67 55M50-10 87 52" },
  ],
  build: { leg: [35, 35], arm: [25, 26], spine: 47, neck: 12, chains: [[0.98, -9, 8, 13.5, 0.42]], gap: 100, size: 1, drop: [48, -81, 1.72] },
  poses: {
    idle:   pose(-8, -54, 0.34, 0.1, 25, -68, 2.86, 34, 0, -42, 0, 6, -62, 0),
    coil:   pose(-16, -44, 0.55, 0.05, 20, -58, 2.8, 36, 0, -50, 0, 0, -52, 0),
    dash:   pose(16, -46, 0.95, -0.4, 38, -54, 2.7, 54, -10, -58, -14, 20, -48, 0),
    strike: pose(10, -46, 0.4, -0.15, 56, -92, -0.3, 56, 0, -58, 0, -20, -66),
    follow: pose(8, -48, 0.2, -0.1, 40, -120, -1.05, 55, 0, -56, 0, -24, -70),
    hit:    pose(-16, -52, -0.45, -0.25, 26, -78, 2.2, 34, -5, -44, 0, -30, -96, 1),
    win:    pose(-2, -66, 0.04, 0.1, 25, -78, 2.86, 18, 0, -20, 0, 6, -70, 0),
    fall:   pose(0, -62, 0.02, -0.1, 20, -84, 0, 12, -4, 2, 0, 24, -128),
  },
  draw(c, S) {
    const { r, P } = S, robe = hexTint(P.robe, 0.13), dark = hexTint(robe, -0.34), drawn = r.out && this.holds();
    this.ribbon(c, S, 0, 26, 50, hexTint(P.robe, -0.12), tint(P.robe, -0.55), true);
    const far = this.arm(c, S, -9, [r.ox, r.oy], 8.5, 6, dark, tint(P.skin, -0.3));
    this.hakama(c, S, r.bx, r.by, hexTint("#4a4f66", -0.3), -1);
    this.hakama(c, S, r.fx, r.fy, "#4a4f66", 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-13, 6], [-18, -30, -17, -44], [0, -52, 15, -43], [20, -24, 13, 8], [0, 12, -13, 6]], this.cel(-17, 0, 19, 0, dark, robe, 0.45));
      this.flat(c, [[13, -45], [2, -24], [-3, -7], [3, -7], [9, -24, 17, -38]], P.trim);
      this.flat(c, [[14, -44], [9, -28], [16, -35]], P.skin);
      this.shape(c, [[-14, -9], [14, -9], [14, 0], [-14, 0]], "#b5472f", 3.4);
    });
    this.at(c, r.hx, r.hy, clamp(-r.tilt / 1.4, 0, 1) * 1.35, () => { c.translate(-r.hx, -r.hy); this.sheath(c, S, "#3a1620", P.crest); });      // in the fall it turns until it lies flat
    if (!drawn && this.holds()) this.at(c, r.wx, r.wy, r.wa + Math.PI, () => {     // only the grip shows
      this.shape(c, [[-13, -3.2], [13, -3.2], [13, 3.2], [-13, 3.2]], "#e9dcb8", 3.4);
      if (this.mode === "ink") for (let i = -9; i < 11; i += 5) this.line(c, [[i, -2.6], [i + 3, 2.6]], "#3a1620", 1.8);
      this.shape(c, [[-15, -6], [-11, -6], [-11, 6], [-15, 6]], P.crest, 3);
    });
    this.handOn(c, far.h, tint(P.skin, -0.2));
    // head under the hat
    this.at(c, S.head[0], S.head[1], r.torso * 0.4 + r.head, () => {
      this.shape(c, [[-7, -6], [10, -6], [12, 3], [9, 11], [0, 15, -7, 8]], this.cel(0, -6, 0, 12, tint(P.skin, -0.5), P.skin, 0.62));
      this.flat(c, [[-6, 7], [2, 10, 11, 5], [9, 11], [0, 15, -6, 8]], "#4b3a45");
      this.shape(c, [[-33, 5], [-20, -10, 0, -27], [6, -29, 9, -25], [24, -10, 34, 3], [0, 12, -33, 5]], this.cel(-26, -10, 26, 4, tint("#d9b066", -0.35), "#e0ba70", 0.42), 4);
      for (const x of [-22, -11, 0, 12, 23]) this.line(c, [[3, -25], [x * 0.7, -8, x * 1.12, 5 - Math.abs(x) * 0.02]], "#8a6230", 1.4);
      this.line(c, [[-29, 3], [0, 9, 30, 1]], "#8a6230", 1.8);
    });
    if (drawn) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 7, [r.wx, r.wy], 10.5, 6.4, robe, P.skin);
    this.handOn(c, near.h, P.skin);
  },
  weapon(c, x, y, a) {
    this.katana(c, x, y, a, 86, { guard: this.palette.crest, edge: this.state === "attack" ? -1 : 1 });
  },
});

/* ===== Dragon Lord: black and gold armour, great horns, cape ===== */
defineFoe({
  id: "dragon", level: "n1", temper: "heavy", name: "龍王", sub: "RYŪ-Ō · THE DRAGON LORD", call: "HIM", size: 1.2,
  intro: "At the summit waits the Dragon Lord, clad in black-and-gold armour beneath a dragon-horned helm. No kanji has ever slipped past his glowing blade. Strike true, or fall.",
  colors: { foe: "#f0b93e", deep: "#a0660f", glow: "#fff3c4", slab: "#0f0b14", under: "#c79a3c", name: "#f0c872" },
  palette: { robe: "#241a33", trim: "#d9b25a", skin: "#cf9a6a", helm: "#0d0a16", crest: "#e0a93a" },
  crest: [
    { fill: "#241a33", d: "M8 100 24 74H76L92 100Z" },
    { fill: "#0f0a1a", d: "M20 54Q18 20 50 18 82 20 80 54L88 72 74 74 50 66 26 74 12 72Z" },
    { fill: "#f3cf6a", d: "M44 30Q10 22-6-16 20 6 48 16ZM56 30Q90 22 106-16 80 6 52 16Z" },
    { fill: "#c98a1e", d: "M46 26 36 2 50 14 64 2 54 26 50 36Z" },
    { fill: "#fff0b0", d: "M28 46 47 53 44 58 30 54ZM72 46 53 53 56 58 70 54Z" },
    { fill: "#e0a93a", d: "M24 58 50 64 76 58Q74 80 50 92 26 80 24 58Z" },
    { fill: "#1a1322", d: "M34 72H66L60 80 56 74 50 82 44 74 40 80Z" },
  ],
  build: { leg: [36, 36], arm: [27, 28], spine: 49, neck: 18, chains: [[0.98, -12, 9, 14, 0.3]], gap: 106, size: 1, drop: [48, -99, 1.72] },
  poses: {
    idle:   pose(-3, -64, 0.03, 0.05, 45, -86, -0.98, 25, 0, -30, 0, -34, -62),
    coil:   pose(-14, -54, -0.1, 0.15, -14, -104, -3.0, 30, 0, -42, 0, 34, -96),
    dash:   pose(14, -56, 0.6, -0.25, -8, -92, -3.2, 50, -8, -56, -12, 38, -92),
    strike: pose(10, -50, 0.4, -0.15, 60, -80, 0.12, 54, 0, -54, 0, -30, -80),
    follow: pose(10, -48, 0.5, -0.15, 44, -54, 0.75, 55, 0, -56, 0, -36, -86),
    hit:    pose(-14, -60, -0.4, -0.25, 24, -94, -1.9, 30, -5, -36, 0, -26, -108),
    win:    pose(-2, -67, -0.05, -0.05, 26, -122, -1.4, 19, 0, -22, 0, -30, -70),
    fall:   pose(0, -64, 0.02, -0.1, 20, -84, 0, 12, -4, 2, 0, 24, -130),
  },
  draw(c, S) {
    const { r, P } = S, gold = "#f0b23c", plate = "#3d2f60", deep = "#251a40";
    this.ribbon(c, S, 0, 30, 66, "#8c1d3a", "#4c0f2c", true);
    const far = this.arm(c, S, -12, [r.ox, r.oy], 10, 7.5, deep, deep);
    this.handOn(c, far.h, gold, 6);
    this.plate(c, far, deep, tint(gold, -0.3), tint(gold, -0.45), 1.05);
    this.hakama(c, S, r.bx, r.by, deep, -1); this.hakama(c, S, r.fx, r.fy, plate, 1);
    this.at(c, r.hx, r.hy, r.torso, () => {
      for (const [x, k] of [[-17, -0.34], [16, 0.32], [0, 0]]) this.at(c, x, -6, -k, () => {
        this.shape(c, [[-10, 0], [10, 0], [14, 25], [0, 30, -14, 25]], this.cel(-12, 0, 13, 0, deep, plate, 0.42));
        for (const y of [7, 14, 21]) this.line(c, [[-10.5 - y * 0.1, y], [0, y + 4, 10.5 + y * 0.1, y]], gold, 2);
      });
      this.shape(c, [[-15, -3], [-22, -32, -20, -46], [0, -55, 18, -45], [26, -24, 15, -3]], this.cel(-20, 0, 23, 0, deep, plate, 0.42));
      this.flat(c, [[17, -44], [24, -25, 14, -5], [10, -5], [18, -25, 12, -46]], tint(plate, 0.3));
      this.shape(c, [[2, -46], [12, -31], [3, -13], [-7, -30]], this.cel(-7, 0, 12, 0, "#b5701e", gold, 0.45), 3);
      this.flat(c, [[2, -37], [7, -30], [3, -22], [-2, -30]], "#c4203c");
      this.shape(c, [[-17, -8], [17, -8], [17, 0], [-17, 0]], gold, 3.4);
    });
    this.at(c, S.head[0], S.head[1], r.torso * 0.4 + r.head, () => {
      const horn = (pts) => this.shape(c, pts, this.cel(0, -58, 0, -10, "#ffe394", gold, 0.5), 3.8);
      horn([[-10, -14], [-30, -20, -36, -50], [-22, -34, -2, -22]]);
      this.shape(c, [[2, -8], [-15, -9], [-22, 3, -30, 12], [-16, 17, -6, 10], [-3, 0, 2, -8]], this.cel(0, -8, 0, 14, plate, deep, 0.5));
      this.line(c, [[-17, -2], [-9, 2, -3, 0]], gold, 2); this.line(c, [[-23, 7], [-13, 11, -5, 6]], gold, 2.2);
      this.shape(c, [[-8, -6], [13, -6], [15, 2], [11, 14], [3, 19, -7, 10]], INK);
      this.shape(c, [[-4, 3], [4, 6, 15, 2], [17, 6], [11, 14], [3, 19, -6, 10]], this.cel(-6, 0, 16, 0, "#b5701e", gold, 0.42), 3);
      this.flat(c, [[4, 10], [6.4, 15], [8, 9.6]], "#fff6dc"); this.flat(c, [[10.6, 9.4], [12, 13.6], [13.6, 8.6]], "#fff6dc");
      this.line(c, [[2, 9.6], [14, 8]], INK, 1.8);
      if (!this.holds() && this.t > 0.38) { this.line(c, [[-1, -2.4], [3, 0.4], [6, -0.6]], "#ff5a3c", 2); this.line(c, [[14, -2.6], [11.4, 0.2], [8.6, -0.6]], "#ff5a3c", 2); }      // the glow goes out
      else {
        this.flat(c, [[-1, -4], [6, -0.8], [0, 1.4]], "#ff5a3c"); this.flat(c, [[14, -4.4], [8.6, -0.8], [13.6, 0.8]], "#ff5a3c");
        this.flat(c, [[0.6, -2.8], [5, -0.8], [1.4, 0.3]], "#fff0c2"); this.flat(c, [[13, -3], [9.6, -0.9], [12.8, 0]], "#fff0c2");
      }
      this.shape(c, [[-16, -7], [-17, -26, 0, -26], [16, -25, 16, -8], [0, -3, -16, -7]], this.cel(-9, -24, 5, -2, plate, deep, 0.62, tint(plate, 0.45)));
      this.shape(c, [[-4, -9], [14, -13, 21, -5], [12, -3, -4, -4]], gold, 3.2);
      horn([[4, -17], [30, -20, 42, -56], [42, -24, 14, -10]]);
      horn([[-1, -17], [0, -30, 9, -40], [10, -26, 10, -15]]);
    });
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 9, [r.wx, r.wy], 11, 8, plate, plate);
    this.handOn(c, near.h, gold, 6.4);
    this.plate(c, near, plate, gold, gold, 1);
  },
  weapon(c, x, y, a) {
    this.katana(c, x, y, a, 104, { wide: 1.35, glow: "#ffb52e", steel: "#fff0c2", spine: "#e8962a", guard: this.palette.crest });
  },
});
