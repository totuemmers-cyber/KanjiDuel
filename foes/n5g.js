/* ============================================================
   Kanji Duel — more N5 enemies: Maneki-neko, Kakashi
   ============================================================ */
"use strict";
{
const cross = (f, c, x, y, s, col, w) => { f.line(c, [[x - s, y - s], [x + s, y + s]], col, w); f.line(c, [[x + s, y - s], [x - s, y + s]], col, w); };
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
const oval = (f, c, x, y, w, h, a, col, ink) => { c.beginPath(); c.ellipse(x, y, w, h, a, 0, Math.PI * 2); if (ink) f.shape(c, null, col, ink); else f.flat(c, null, col); };
/* Both are stiff things on a flat foot: hx = where the foot stands, hy = how high it has hopped, torso = how far it leans.
   The outline (hull) is always set down on its lowest point, so it rocks, tips over and comes to lie on the ground. */
const footing = (r, hull, hop = 0) => {
  const s = Math.sin(r.torso), k = Math.cos(r.torso), low = Math.max(...hull.map(([x, y]) => x * s + y * k)), y0 = Math.min(0, r.hy + 2) - low - hop;
  return { y0, world: (x, y) => [r.hx + x * k - y * s, y0 + x * s + y * k] };
};
/* undoes the falling turn of the skeleton: these two fall in their own way */
const ground = (f, c, r) => { c.save(); if (f.state === "defeat") { c.rotate(-r.tilt); c.translate(0, -r.lift); } };
const puffs = (f, c, list, k) => {                         // clouds of dust that shrink away, k = 0 … 1
  if (k <= 0 || k >= 1) return;
  const s = Math.sin(Math.pow(k, 0.32) * Math.PI);
  for (const [x, q] of list) for (const ink of [1, 0]) for (const [dx, dy, m] of [[-1.3, -0.5, 0.7], [0, -0.9, 1], [1.3, -0.4, 0.62]]) {
    const px = x + dx * q * (0.8 + k * 0.7), py = dy * q * s - k * 6, w = m * q * s;
    if (ink) f.ball(c, px, py, w, "#ffeccd", 5); else dot(f, c, px, py, w, "#ffeccd");
  }
};
/* glazed limb: straight, two-tone */
const tube = (f, c, a, b, w0, w1, light, dark) => f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -w0 * 1.06, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, w0 * 1.06, 0, w0); c.closePath();
  f.shape(c, null, f.cel(0, -w0, 0, w0, light, dark, 0.64));
});

/* ===== Maneki-neko: glazed porcelain with one arm that never stops ===== */
const CAT = [[-46, 0], [46, 0], [-69, -20], [58, -26], [-40, -112], [50, -112], [-30, -158], [40, -154]];
/* a small gold coin, turned by k */
const mon = (f, c, x, y, s, a, k) => f.at(c, x, y, a, () => { oval(f, c, 0, 0, s * Math.max(0.24, Math.abs(k)), s * 1.4, 0, "#ffd04a", 2.8); f.line(c, [[0, -s * 0.7], [0, s * 0.7]], "#a8660f", 1.8); });
defineFoe({
  id: "maneki", level: "n5", temper: "steady", name: "招猫", sub: "MANEKI · THE LUCKY CAT", call: "IT", size: 1.06,
  intro: "A hundred years in one shop window, and it never once put that paw down. Its coin says 千. Misread it, and the cat keeps the change.",
  colors: { foe: "#ff5a5f", deep: "#8e1626", glow: "#ffe3c4", slab: "#a01c30", under: "#2a0c14", name: "#fff6e4" },
  palette: { robe: "#f1e8e6", trim: "#ffcb3d", skin: "#f1e8e6", helm: "#2b4a96", crest: "#ffcb3d", cloth: "#dd2c3a" },
  crest: [
    { fill: "#f1e8e6", stroke: "#1a1018", "stroke-width": "2.6", d: "M22 60 18 24Q24 8 15 0-1-8-8 5-9 18 0 27L2 62Z" },
    { fill: "none", stroke: "#1a1018", "stroke-width": "2.4", d: "M12 4 10 13M3 3 3 12" },
    { fill: "#f1e8e6", stroke: "#1a1018", "stroke-width": "3", d: "M8 40 10-10 34 10Q48 6 60 10L84-10 86 40Q90 72 48 74 6 72 8 40Z" },
    { fill: "#b3a0b6", d: "M10 44Q8 71 48 72 86 71 85 44 78 62 48 62 18 62 10 44Z" },
    { fill: "#dd2c3a", d: "M15 16 16 2 29 12ZM79 16 78 2 65 12Z" },
    { fill: "#fffdf4", stroke: "#1a1018", "stroke-width": "3", d: "M30 24Q42 24 42 38 41 50 30 50 19 50 18 38 19 24 30 24ZM64 24Q76 24 76 38 75 50 64 50 53 50 52 38 53 24 64 24Z" },
    { fill: "#1a1018", d: "M31 28Q38 28 38 38 38 47 31 47 24 47 24 38 24 28 31 28ZM63 28Q70 28 70 38 70 47 63 47 56 47 56 38 56 28 63 28Z" },
    { fill: "#fff", d: "M28 31H33V37H28ZM60 31H65V37H60Z" },
    { fill: "#dd2c3a", d: "M42 49H53L47.5 55Z" },
    { fill: "none", stroke: "#1a1018", "stroke-width": "3", d: "M36 57Q43 65 47.5 57 52 65 60 57" },
    { fill: "#dd2c3a", stroke: "#1a1018", "stroke-width": "2.6", d: "M16 68Q48 84 80 68L78 80Q48 94 18 80Z" },
    { fill: "#ffcb3d", stroke: "#1a1018", "stroke-width": "2.8", d: "M48 72A11 11 0 1 0 48 94 11 11 0 1 0 48 72Z" },
    { fill: "#1a1018", d: "M38 82H58V85H50V91H46V85H38Z" },
  ],
  build: { leg: [20, 20], arm: [30, 30], spine: 60, neck: 20, chains: [], gap: 146, size: 1.02, hop: 44, drop: [42, -10, 1.5] },
  // wx: angle of the raised arm in 1/100 rad · wa: bend of its paw · ox: how sly it looks, 0-100 · f, b: only for the shadow
  poses: {
    idle:   pose(-14, 0, 0, 0, -118, 0, 1.5, 38, 0, -66, 0, 0, 0, 0),
    coil:   pose(-24, 0, -0.3, 0, -150, 0, 1.0, 20, 0, -76, 0, 100, 0, 0),
    dash:   pose(-4, 0, -0.1, 0, -150, 0, 0.7, 40, 0, -50, 0, 100, 0, 0),
    strike: pose(10, 0, 0.3, 0, -52, 0, 1.45, 70, 0, -20, 0, 100, 0, 0),
    follow: pose(10, 0, 0.36, 0, -34, 0, 1.6, 70, 0, -20, 0, 100, 0, 0),
    hit:    pose(-26, 0, -0.36, 0, -140, 0, 0.5, 14, 0, -80, 0, 0, 0, 0),
    win:    pose(-12, 0, -0.07, 0, -112, 0, 1.4, 40, 0, -64, 0, 100, 0, 0),
    fall:   pose(8, 0, -1.84, 0, -30, 0, 1.3, 44, 0, -40, 0, 0, 0, 0),
  },
  draw(c, S) {
    const { r, P } = S, holds = this.holds(), hurt = this.state === "hit" || !holds, still = calm(), now = this.clock, glaze = P.robe, dim = "#b3a0b6", red = P.cloth, gold = P.trim, paint = "#231626";
    ground(this, c, r);
    const { y0, world } = footing(r, CAT), after = this.state === "attack" ? this.t - PACE.impact / 1000 : -1;
    // clockwork: swing, stop, swing back, stop; after the fall it slowly runs down
    const run = still ? 0 : this.state === "idle" || this.state === "win" ? 1 : holds ? 0 : clamp(1.6 - this.t, 0, 1) * clamp(this.t * 3 - 1, 0, 1);
    const beck = clamp(Math.sin(now * (this.state === "win" ? 6.4 : 3.6)) * 1.7, -1, 1) * run;
    const look = still || this.state !== "idle" ? 0 : clamp(Math.sin(now * 0.9 - 2.6) * 9 - 7.4, 0, 1), sly = Math.max(clamp(r.ox / 100, 0, 1), look);
    this.at(c, r.hx, y0, r.torso, () => {
      // tail, and a coin that got stuck in the slot
      this.shape(c, [[-44, -4], [-71, -2, -71, -20], [-71, -38, -60, -37], [-52, -34, -62, -24], [-60, -18, -44, -22]], this.cel(0, -38, 0, 0, glaze, dim, 0.5));
      if (holds) mon(this, c, -52, -70, 7.5, -1.1, 1);
      // the raised arm
      this.at(c, 38, -76, r.wx / 100 + beck * 0.13, () => {
        tube(this, c, [-6, 0], [68, 0], 17, 12.5, glaze, dim);
        this.flat(c, [[14, -9], [34, -13, 56, -9], [56, -6], [34, -9, 14, -5]], "#fff");
        this.at(c, 68, 0, r.wa + beck * 0.3, () => {
          this.shape(c, [[-9, -13], [6, -21, 22, -16], [35, -9, 33, 4], [30, 16, 16, 15], [4, 17, -9, 11]], this.cel(0, -16, 0, 16, glaze, dim, 0.62));
          this.flat(c, [[0, -13], [10, -17, 20, -12], [19, -9], [9, -13, 1, -9]], "#fff");
          for (const y of [-5, 4]) this.line(c, [[33 - Math.abs(y) * 0.3, y], [26, y - 1, 21, y + 0.6]], paint, 2.6);
          this.flat(c, [[-1, 15], [4, 8, 11, 14.4], [5, 16]], "#f08a8a");
        });
        this.shape(c, [[50, -14], [57, -13.4], [57, 13.4], [50, 14]], red, 3); this.line(c, [[53.5, -12], [53.5, 12]], gold, 2);
      });
      // body: a pear with a flat foot
      this.shape(c, [[-46, 0], [-66, -4, -63, -32], [-59, -70, -32, -92], [32, -92], [54, -70, 58, -32], [62, -4, 46, 0]], this.cel(-60, -10, 58, -34, dim, glaze, 0.3), 5);
      this.flat(c, [[-49, -2.4], [-40, -8, 0, -7], [38, -8, 49, -2.4]], "#c98d62");
      this.flat(c, [[-50, -34], [-56, -34], [-57, -42], [-51, -42]], "#fff");
      this.flat(c, [[51, -58], [55, -40, 53, -24], [49, -24], [51, -40, 47, -56]], "#fff");
      this.at(c, -51.5, -60, 0.3, () => { oval(this, c, 0, 0, 4.4, 11, 0, gold); oval(this, c, 0.4, 0, 2.6, 8.6, 0, paint); });          // the slot
      // painted plum blossom on the flank
      if (this.mode === "ink") for (let i = 0; i < 5; i++) dot(this, c, -49 + Math.cos(i * 1.257 - 1.57) * 5.4, -16 + Math.sin(i * 1.257 - 1.57) * 5.4, 4, red);
      dot(this, c, -49, -16, 2.6, gold);
      // hind feet
      const toes = (x, w) => { this.shape(c, [[x - w, -1], [x - w - 2, -17, x, -18], [x + w + 2, -17, x + w, -1]], this.cel(0, -18, 0, 0, glaze, dim, 0.6), 3.6); for (const q of [-0.3, 0.3]) this.line(c, [[x + w * q, -2], [x + w * q, -8]], paint, 2.4); this.flat(c, [[x - w * 0.6, -13], [x, -17, x + w * 0.5, -14], [x, -14, x - w * 0.6, -13]], "#fff"); };
      toes(42, 12); toes(-22, 16);
      // bib
      this.shape(c, [[-26, -88], [-28, -60, -10, -58], [2, -46, 14, -50], [28, -46, 34, -60], [46, -66, 40, -88]], this.cel(-26, 0, 42, 0, hexTint(P.helm, -0.4), P.helm, 0.34), 3.6);
      this.line(c, [[-24, -70], [-22, -62, -9, -62], [3, -50, 14, -54], [26, -50, 31, -63], [40, -68, 40, -78]], gold, 2.6);
      if (holds) { this.weapon(c, 8, -37, 0.12); }
      // the arm that holds the coin
      this.shape(c, [[-18, -84], [-38, -92, -44, -62], [-51, -36, -32, -26], [-22, -22, -20, -34], [-24, -46, -34, -44], [-30, -60, -22, -84]], this.cel(-20, -60, -52, -40, glaze, dim, 0.7));
      this.shape(c, [[-33, -44], [-20, -48, -11, -39], [-7, -29, -18, -23], [-30, -20, -35, -31]], this.cel(0, -48, 0, -24, glaze, dim, 0.62), 3.6);
      for (const [x, y] of [[-10, -36], [-11.6, -29]]) this.line(c, [[x, y], [x - 7, y + 0.6]], paint, 2.4);
      this.flat(c, [[-40, -60], [-38, -74, -30, -81], [-32, -72, -35, -58]], "#fff");
      // collar
      this.shape(c, [[-34, -94], [4, -76, 45, -93], [46, -84], [6, -64, -36, -84]], this.cel(-34, 0, 45, 0, hexTint(red, -0.4), red, 0.3), 3.8);
      // head
      const ear = (pts, inner, chip) => { this.shape(c, pts, this.cel(-40, 0, 44, 0, dim, glaze, 0.12)); this.flat(c, inner, this.cel(0, -154, 0, -128, "#ef4350", "#a81c30", 0.6)); if (chip) this.shape(c, chip, "#d9a273", 2.4); };
      ear([[18, -142], [38, -164], [47, -126]], [[27, -142], [37, -155], [41, -134]]);
      ear([[-37, -124], [-34, -158], [-29, -161], [-25, -156], [-21, -158], [-2, -142]], [[-31, -134], [-28, -151], [-12, -142]], [[-34, -157], [-29, -161], [-25, -156], [-21, -158], [-24, -151], [-29, -153], [-33, -150]]);
      this.shape(c, [[-39, -114], [-40, -148, 5, -149], [50, -148, 51, -114], [52, -80, 7, -79], [-40, -79, -39, -114]], this.cel(-20, -140, 6, -78, glaze, dim, 0.78), 4.6);
      this.flat(c, [[-32, -120], [-31, -138, -10, -143], [-9, -138], [-25, -134, -26, -119]], "#fff"); this.flat(c, [[-31, -114], [-26, -114], [-25, -107], [-30, -106]], "#fff");
      this.line(c, [[-17, -147], [-13, -140], [-17, -135], [-11, -129]], "#6d5a74", 2);
      // face, turned a little towards the opponent
      const eye = (x, w, h, side) => {
        const y = -114;
        if (hurt) { cross(this, c, x, y, w * 0.62, paint, 4); return; }
        oval(this, c, x, y, w, h, 0, "#fffdf4", 3.2); if (this.mode !== "ink") return;
        oval(this, c, x + 1 + sly * w * 0.22, y + sly * 2, w * 0.74, h * 0.8, 0, gold); oval(this, c, x + 1.4 + sly * w * 0.24, y + sly * 2, w * (0.6 - sly * 0.34), h * 0.7, 0, paint);
        dot(this, c, x - 1 + sly * 2, y - h * 0.32 * (1 - sly) + sly * 1, w * 0.2, "#fff");
        if (sly > 0.05) {                                         // the lid slides down
          const d = y - h + sly * h * 0.92, e = sly * 3 * side;
          c.save(); c.beginPath(); c.ellipse(x, y, w + 0.4, h + 0.4, 0, 0, Math.PI * 2); c.clip();
          this.flat(c, [[x - w - 3, y - h - 4], [x + w + 3, y - h - 4], [x + w + 3, d - e], [x - w - 3, d + e]], glaze); this.line(c, [[x - w - 3, d + e], [x + w + 3, d - e]], paint, 3.4); c.restore();
        }
        this.line(c, [[x - w * 0.95 * side, y - h * 0.4], [x - (w + 5) * side, y - h * 0.85 + sly * 4]], paint, 3);
      };
      eye(-4, 11.5, 13.5, 1); eye(33, 8.8, 12.5, -1);
      this.line(c, [[-13, -134 + sly * 3], [-5, -139 + sly * 5, 3, -134 + sly * 7]], paint, 3); this.line(c, [[28, -134 + sly * 7], [35, -139 + sly * 5, 40, -133 + sly * 3]], paint, 3);
      dot(this, c, -17, -97, 5.4, "#f7a9a4"); dot(this, c, 43, -98, 3.8, "#f7a9a4");
      for (const y of [0, 6]) { this.line(c, [[-22, -103 + y], [-34, -105 + y * 1.5]], paint, 1.8); }
      this.shape(c, [[13, -104], [18, -106, 23, -104], [18, -98]], red, 2);
      if (hurt) this.shape(c, [[11, -90], [18, -97, 25, -90], [18, -84, 11, -90]], "#7d1020", 2.6);
      else if (sly > 0.5) {
        this.shape(c, [[2, -97], [10, -93, 18, -96], [28, -92, 37, -99], [34, -84, 18, -84], [6, -85, 2, -97]], "#7d1020", 2.8);
        this.flat(c, [[7, -94.6], [14, -94], [10, -88]], "#fff"); this.flat(c, [[25, -94], [32, -95.6], [29, -88.6]], "#fff");
        this.flat(c, [[11, -86.4], [18, -91, 27, -86.6], [18, -84, 11, -86.4]], "#ef6a70");
      } else this.line(c, [[4, -96], [11, -87, 18, -96], [25, -87, 32, -97]], paint, 3);
      // bell
      this.ball(c, 9, -72, 11.5, this.cel(0, -83, 0, -60, gold, "#c47a14", 0.6), 3.6);
      this.line(c, [[-1, -73], [9, -69, 19, -73]], "#8a4e0c", 2.4); dot(this, c, 9, -67, 2.6, paint); this.line(c, [[9, -66], [9, -62]], paint, 2); this.flat(c, [[1, -76], [4, -81, 9, -80.6], [5, -78, 1, -76]], "#fff6cf");
      if (hurt) {                                                 // the glaze gives
        this.line(c, [[-11, -129], [-18, -124], [-14, -118], [-22, -112]], "#6d5a74", 2.2); this.line(c, [[49, -50], [38, -44], [42, -34], [32, -26]], "#6d5a74", 2.4);
        if (!holds) {
          this.shape(c, [[36, -62], [48, -66], [54, -52], [50, -40], [40, -38], [31, -48]], "#d9a273", 3); this.flat(c, [[38, -58], [47, -61], [51, -51], [47, -43], [41, -42], [35, -49]], "#2a1420"); mon(this, c, 45, -50, 6, 0.6, 0.8);
          this.line(c, [[31, -48], [20, -42], [22, -32], [10, -24]], "#6d5a74", 2.4); this.line(c, [[40, -38], [38, -26], [28, -20]], "#6d5a74", 2.2); this.line(c, [[-18, -124], [-28, -122]], "#6d5a74", 2);
        }
      }
    });
    // coins: flying at the blow, dancing out of the slot when it gloats, spilled in the end
    if (after > -0.01 && after < 0.42 && !still) {
      const [px, py] = world(118, -104), k = clamp(after / 0.42, 0, 1);
      puffs(this, c, [[-44, 8], [74, 10]], k * 1.3);
      [[60, -230, 9], [-50, -260, 8], [120, -130, 7], [10, -330, 9], [-110, -150, 7], [90, -300, 6]].forEach(([vx, vy, q], i) => mon(this, c, px + vx * (after + 0.05), py + vy * (after + 0.05) + 620 * after * after, q, i + after * 9, Math.cos(i * 1.3 + after * 22)));
      if (after < 0.1 && this.mode === "ink") for (let i = 0; i < 7; i++) { const a = -2.4 + i * 0.62, q = 24 + after * 160; this.line(c, [[px + Math.cos(a) * q, py + Math.sin(a) * q], [px + Math.cos(a) * (q + 13), py + Math.sin(a) * (q + 13)]], "#fff3c8", 4); }
    }
    if (this.state === "win" && !still) for (const o of [0, 0.5]) {
      const k = (now * 0.9 + o) % 1, [px, py] = world(-58, -72);
      mon(this, c, px - 6 - k * 22, py - Math.sin(Math.min(1, k * 1.15) * Math.PI) * 34 + k * k * 66, 6.4, k * 5, Math.cos(k * 14));
    }
    if (!holds) {
      const k = clamp((this.t - 0.5) / 0.4, 0, 1);
      if (k > 0) for (const [x, q, w] of [[20, 7, 1], [36, 6, -1], [-150, 7, 1], [8, 6, 0.6], [-166, 5.6, -1]]) { const up = Math.sin(k * Math.PI) * 26, x0 = x < -100 ? -120 : -20; this.at(c, x0 + (x - x0) * k, -4.4 - up, 0, () => { oval(this, c, 0, 0, q * 1.5, q * (0.55 + (1 - k)), w * 0.1, "#ffd04a", 2.8); this.line(c, [[-q * 0.7, 0], [q * 0.7, 0]], "#a8660f", 1.8); }); }
      if (!still) puffs(this, c, [[-10, 9], [-150, 10]], (this.t - 0.86) / 0.5);
    }
    c.restore();
  },
  /* the koban; once dropped it lies flat */
  weapon(c, x, y, a) {
    const flat = this.holds() ? 0 : clamp((this.t - 0.42) / 0.2, 0, 1), gold = this.palette.trim;
    this.at(c, x, y, 0, () => {
      c.scale(1, 1 - 0.68 * flat); c.rotate(a);
      oval(this, c, 0, 0, 25, 36, 0, this.cel(-25, -10, 25, 10, "#d08a1c", gold, 0.26), 4.2);
      if (this.mode !== "ink") return;
      c.beginPath(); c.ellipse(0, 0, 20, 30.5, 0, 0, Math.PI * 2); c.strokeStyle = "#b9730f"; c.lineWidth = 2; c.stroke();
      this.flat(c, [[8, -28], [18, -20, 20, -6], [16, -6], [14, -18, 6, -25]], "#fff3bd");
      // 千, written for the reader: the enemy is drawn mirrored
      this.line(c, [[-7, -21], [0, -17, 9, -16]], "#5e300a", 4); this.line(c, [[13, -6], [-14, -8]], "#5e300a", 4.2); this.line(c, [[0, -17], [0.6, 16]], "#5e300a", 4.2);
    });
  },
});

/* ===== Kakashi: straw, a sack and a jacket on one bamboo pole ===== */
const POLE = [[-5, 0], [5, 0], [-29, -52], [31, -52], [-25, -104], [-44, -157], [44, -157], [0, -182]];
const LEN = [1, 0.72, 0.92, 0.8, 1.08, 0.7, 0.96, 0.84, 1.04, 0.76];
/* a burst of straw from one point, in direction a */
const tuft = (f, c, x, y, a, wide, n, len, w = 6, sway = 0) => f.at(c, x, y, a, () => {
  const pts = [[-4, -w]], tips = [];
  for (let i = 0; i < n; i++) {
    const q = (i + 0.5) / n - 0.5, l = len * LEN[(i * 3 + n) % 10], b = q * wide + sway;
    pts.push([l * Math.cos(b), q * 2 * w + l * Math.sin(b)]); tips.push([l * 0.86 * Math.cos(b), q * 2 * w + l * 0.86 * Math.sin(b), q]);
    if (i < n - 1) { const m = ((i + 1) / n - 0.5), e = m * wide + sway; pts.push([len * 0.42 * Math.cos(e), m * 2 * w + len * 0.42 * Math.sin(e)]); }
  }
  pts.push([-4, w]);
  f.shape(c, pts, "#efc14a", 3.2);
  for (const [tx, ty, q] of tips) f.line(c, [[0, q * 1.4 * w], [tx, ty]], q > 0.1 ? "#a8701c" : "#c8902a", 1.7);
});
/* the crow: feet at 0, looks at the opponent */
const crow = (f, c, x, y, o) => f.at(c, x, y, 0, () => {
  c.scale(0.9, 0.9);
  const black = "#2a2440", blue = "#5a5890", fly = o.fly, w = fly ? Math.sin(f.clock * 26) : 0;
  if (fly) f.shape(c, [[2, -20], [-6, -34 - w * 14, -26, -36 - w * 20], [-22, -26 - w * 10], [-30, -24 - w * 12], [-20, -17 - w * 5], [-8, -12]], "#1b1730", 3.2);
  for (const q of [-3, 4]) { f.line(c, [[q, -6], [q + 1, 0]], INK, 4.4); f.line(c, [[q - 3, 0.4], [q + 5, 0.4]], INK, 4); f.line(c, [[q, -6], [q + 1, 0], [q + 4, 0]], "#c98a3a", 1.8); }
  f.shape(c, [[-9, -17], [-32, -9], [-31, -4], [-25, -5], [-26, 0], [-6, -7]], "#1b1730", 3.4);
  f.shape(c, [[-13, -13], [-10, -27, 5, -27], [18, -26, 16, -13], [9, -3, -3, -4], [-12, -5, -13, -13]], black, 3.4);
  if (fly) f.shape(c, [[6, -21], [2, -40 - w * 18, -14, -48 - w * 24], [-13, -38 - w * 16], [-22, -38 - w * 16], [-16, -29 - w * 8], [-21, -26 - w * 7], [-10, -13]], black, 3.2);
  else { f.shape(c, [[7, -21], [-6, -26, -13, -17], [-22, -8], [-12, -7], [2, -6, 7, -21]], "#1b1730", 2.8); f.line(c, [[2, -19], [-7, -19, -14, -11]], blue, 2); }
  f.at(c, 11, -27, o.nod || 0, () => {
    f.shape(c, [[8, -8], [24, -7 - (o.caw ? 5 : 0), 27, 0 - (o.caw ? 5 : 0)], [8, 0]], "#6a667e", 3); f.shape(c, [[7, -2], [22, 2 + (o.caw ? 6 : -1)], [7, 4]], "#4a4660", 2.8);
    f.ball(c, 2, -5, 9.4, black, 3.4);
    f.line(c, [[-4, -10], [0, -12.6, 5, -11.4]], blue, 2.2);
    if (o.shut) f.line(c, [[1, -5], [4, -3.4, 7.4, -5.4]], "#fff", 2); else { dot(f, c, 4.4, -5.6, 3.6, "#fff"); dot(f, c, 5.6, -5.2, 1.8, INK); }
  });
});
/* one kana as a brush stroke */
const HE = [[-1, 0.35], [-0.35, -0.5, -0.2, -0.5], [0, -0.5, 1, 0.45]];
defineFoe({
  id: "kakashi", level: "n5", temper: "quick", name: "案山", sub: "KAKASHI · THE SCARECROW", call: "IT", size: 1.04,
  intro: "Its whole face is written in seven hiragana. It guarded one rice field for forty years, until the crow mentioned that up here there were kanji.",
  colors: { foe: "#e8b93c", deep: "#7a4d0c", glow: "#fff0b8", slab: "#2a3f7c", under: "#141a38", name: "#fff6e4" },
  palette: { robe: "#35549c", trim: "#e8b93c", skin: "#f5ecd6", helm: "#d9a848", crest: "#e8b93c", cloth: "#c8402f" },
  crest: [
    { fill: "#efc14a", stroke: "#1a1018", "stroke-width": "2.4", d: "M30 74 6 70 18 78 2 84 20 88 12 98 50 96 88 98 80 88 98 84 82 78 94 70 70 74Z" },
    { fill: "#35549c", stroke: "#1a1018", "stroke-width": "2.6", d: "M28 82 50 92 72 82 84 100H16Z" },
    { fill: "#f5ecd6", stroke: "#1a1018", "stroke-width": "3", d: "M14 28Q4 84 50 86 96 84 86 28Z" },
    { fill: "#c9b593", d: "M15 26H85L86 38Q50 28 14 38Z" },
    { fill: "#d9a848", stroke: "#1a1018", "stroke-width": "3", d: "M50-14Q58-12 104 24 96 34 50 32 4 34-4 24 42-12 50-14Z" },
    { fill: "#8f5f1e", d: "M-2 24Q50 14 102 24 94 33 50 31 6 33-2 24Z" },
    { fill: "none", stroke: "#8f5f1e", "stroke-width": "2.4", d: "M50-12 22 18M50-12 50 17M50-12 78 18" },
    { fill: "none", stroke: "#1a1018", "stroke-width": "4", "stroke-linecap": "round", d: "M18 43 28 36 44 43M56 43 67 36 83 43" },
    { fill: "none", stroke: "#1a1018", "stroke-width": "3.6", "stroke-linecap": "round", d: "M34 47Q33 57 26 59 19 55 27 48 39 44 41 53 41 59 34 61M71 47Q70 57 63 59 56 55 64 48 76 44 78 53 78 59 71 61" },
    { fill: "none", stroke: "#1a1018", "stroke-width": "3.2", "stroke-linecap": "round", d: "M49 52 47 64Q48 70 54 66M43 57 53 57M43 62 53 62" },
    { fill: "none", stroke: "#1a1018", "stroke-width": "4", "stroke-linecap": "round", d: "M37 79 47 72 63 79M17 44Q16 58 26 68M74 65 76 69M79 62 81 66" },
  ],
  build: { leg: [20, 20], arm: [30, 30], spine: 100, neck: 20, chains: [], gap: 142, size: 1.02, hop: 34, drop: [36, -8, 0.05] },
  // wy: tilt of the cross bar in 1/100 rad · wa: angle of the rake · head: nod · fy, by: how far the front and back arm have snapped, 1/100 rad · ox, oy: the crow, seen from its perch
  poses: {
    idle:   pose(-4, 0, 0.03, 0, 0, 0, -1.0, 16, 0, -16, 0, 0, 0, 0),
    coil:   pose(-20, 0, -0.26, -0.08, 0, 14, -0.5, 0, 0, -30, 0, -4, -20, 0),
    dash:   pose(2, 0, 0.16, 0.05, 0, -6, -0.12, 22, 0, -10, 0, -12, -34, 0),
    strike: pose(10, 0, 0.2, 0.08, 0, -12, 0.02, 30, 0, -4, 0, -14, -36, 0),
    follow: pose(10, 0, 0.1, 0.04, 0, -4, 0.1, 30, 0, -4, 0, -14, -36, 0),
    hit:    pose(-20, 0, -0.34, 0.22, 0, 22, -1.7, -4, 0, -34, 0, -14, -26, 0),
    win:    pose(-4, 0, -0.06, -0.06, 0, -16, -1.0, 16, 0, -16, 0, 0, 0, 0),
    fall:   pose(28, 0, -1.4, 0.05, 0, 0, 0, 30, 78, -34, -124, 0, 0, 0),
  },
  draw(c, S) {
    const { r, P } = S, holds = this.holds(), hurt = this.state === "hit" || !holds, still = calm(), now = this.clock, robe = P.robe, dark = hexTint(robe, -0.42), straw = P.trim, bag = P.skin, state = this.state, I = PACE.impact / 1000;
    ground(this, c, r);
    // hops on the spot
    const beat = (now % 2.8) / 2.8, hop = still ? 0 : state === "win" ? Math.abs(Math.sin(now * 5.4)) * 9 : state === "idle" && beat < 0.13 ? Math.sin(beat / 0.13 * Math.PI) * 8 : 0;
    const { y0, world } = footing(r, POLE, hop);
    // the top: one turn up to the blow, two more while it runs down
    const t = this.t, turns = state !== "attack" || still ? 0 : t < 0.07 ? 0 : t < I ? Math.pow((t - 0.07) / (I - 0.07), 1.3) : 1 + 2 * easeOut(clamp((t - I) / (this.dur - I - 0.06), 0, 1));
    const A = turns * Math.PI * 2 - 0.35, k = Math.cos(A), s = Math.sin(A), F = A + Math.PI / 2, whirl = state === "attack" && !still ? clamp((t - 0.08) / 0.08, 0, 1) * clamp((I + 0.3 - t) / 0.14, 0, 1) : 0;
    const wind = still ? 0 : Math.sin(now * 3.1), gust = wind * 1.6;
    // something fixed to the round body at the angle az: it wanders over the front and disappears behind
    const put = (az, rad, y, draw) => { const q = Math.sin(F + az); if (q > 0.14) this.at(c, rad * Math.cos(F + az), y, 0, () => { c.scale(q, 1); draw(); }); };
    const tilt = r.wy / 100 * (k < 0 ? -1 : 1);
    const arm = (d) => {                                          // d 1 = the one with the rake, -1 = the crow's
      const q = k * d, z = s * d, u = q < 0 ? -1 : 1, X = (v) => v * q, wd = 4 + 9 * Math.abs(z), broken = (d > 0 ? r.fy : r.by) / 100, y = z * 5;
      this.at(c, X(10), -97, broken + tilt, () => {
        this.shape(c, [[X(20), -3.4], [X(62) + u * 2, y - 3.4], [X(62) + u * 2, y + 3.4], [X(20), 3.4]], "#b7a04c", 3.4);
        this.line(c, [[X(58), y - 2.6], [X(58), y + 2.6]], "#6f5f24", 2);
        tuft(this, c, X(38), y + 5, Math.atan2(0.42, q), 1.9, 7, 27, 9, gust * 0.03);
        this.shape(c, [[X(-12), -13], [X(16), -14, X(38) + u * wd, y - 12], [X(42) + u * wd, y + 6, X(40) + u * wd + gust, y + 21], [X(26), y + 25, X(32) - u * wd * 1.5 + gust, y + 22], [X(6), 14, X(-12), 16]], this.cel(0, -14, 0, 24, robe, dark, 0.52), 4);
        if (Math.abs(q) > 0.3) {
          this.line(c, [[X(37) + u * wd - u * 3, y - 9], [X(40) + u * wd - u * 3, y + 6, X(38) + u * wd - u * 3 + gust, y + 19]], "#dfe6f2", 2.2);
          if (d < 0) { this.shape(c, [[X(12), -6], [X(27), -7], [X(28), 7], [X(14), 8]], "#c8402f", 2.4); this.line(c, [[X(11), -2], [X(15), -2]], "#fff0cf", 1.6); this.line(c, [[X(24), 1], [X(29.6), 1]], "#fff0cf", 1.6); this.line(c, [[X(20), 5], [X(20), 10]], "#fff0cf", 1.6); }
          else for (const [vx, vy] of [[10, -5], [20, -4], [15, 3], [26, 4]]) this.line(c, [[X(vx), vy], [X(vx + 5), vy]], "#a9bce6", 1.7);
        }
        if (d > 0 && holds) this.at(c, X(48), y, 0, () => {        // the rake, lashed on
          const w = Math.abs(q) < 0.2 ? 0.2 * u : q * 1.05; c.scale(w, 1); this.weapon(c, 0, 0, r.wa - tilt * u);
        });
        if (d > 0) for (const v of [-2.4, 2.4]) this.line(c, [[X(48) + v - 1, y - 5], [X(48) + v + 1, y + 5]], "#f0e2b8", 2.4);
      });
    };
    /* what the rake leaves in the air: front = the half nearer to us */
    const wake = (front) => {
      if (whirl <= 0 || this.mode !== "ink") return;
      c.globalAlpha = this.alpha * whirl * 0.8;
      for (const [rad, y, w, col] of [[104, -96, 11, "#fff3d6"], [78, -88, 7, straw], [50, -80, 6, "#a9bce6"]]) {
        const up = [], low = [];
        for (let i = 0; i <= 24; i++) {
          const a = A - 0.15 - i * 0.1, z = Math.sin(a), h = w * (1 - i / 24) / 2;
          if (z > 0 === front) { up.push([rad * Math.cos(a), y + rad * 0.17 * z - h]); low.unshift([rad * Math.cos(a), y + rad * 0.17 * z + h]); }
          if ((z > 0 !== front || i === 24) && up.length) { if (up.length > 1) this.flat(c, [...up, ...low], col); up.length = low.length = 0; }
        }
      }
      c.globalAlpha = this.alpha;
    };
    this.at(c, r.hx, y0, r.torso, () => {
      wake(false);
      // the pole
      this.shape(c, [[-4.6, -60], [-5, -5], [0, 0], [5, -4], [4.6, -60]], this.cel(-5, 0, 5, 0, "#6f8434", "#a9bd58", 0.4), 4);
      for (const y of [-12, -30]) { this.line(c, [[-5, y], [5, y]], "#4a5a22", 2.8); this.line(c, [[-3.6, y - 2.6], [3.6, y - 2.6]], "#d8e39a", 1.6); }
      const near = s > 0 ? 1 : -1; arm(-near);
      // straw, jacket, rope
      tuft(this, c, 0, -56, Math.PI / 2, 1.0, 10, 24, 24, -gust * 0.02);
      this.shape(c, [[-17, -112], [17, -112], [29, -96, 26, -76], [31, -60, 32 - gust, -48], [22, -45], [18, -50], [8 - gust, -44], [-4, -49], [-14 - gust, -43], [-21, -49], [-31 - gust, -47], [-29, -62, -25, -76], [-28, -98, -17, -112]], this.cel(-28, 0, 30, 0, dark, robe, 0.34), 4.4);
      put(0, 20, 0, () => {                                       // where it is open, straw looks out
        this.flat(c, [[-11, -112], [10, -112], [2, -78]], "#8a5a16"); for (const [x, y] of [[-7, -108], [-3, -98], [2, -104], [6, -109], [1, -90]]) this.line(c, [[x, y], [x * 0.6 + 1, y + 11]], straw, 2.4);
        this.line(c, [[-13, -113], [2, -78], [2, -72]], "#dfe6f2", 4); this.line(c, [[12, -113], [2, -80]], "#dfe6f2", 4); this.line(c, [[2, -66], [5, -50]], dark, 2.4);
      });
      put(0.75, 24, -58, () => { this.shape(c, [[-8, -7], [8, -8], [9, 6], [-7, 7]], "#d9b27a", 2.4); for (const y of [-3, 2]) this.line(c, [[-6, y], [7, y - 0.6]], "#8f5f2e", 1.6); for (const [x, y] of [[-8, 0], [9, -1], [0, 6.6]]) this.line(c, [[x - 1.6, y - 1.6], [x + 1.6, y + 1.6]], "#fff0cf", 1.6); });
      put(-0.75, 24, -86, () => { this.shape(c, [[-6, -6], [7, -7], [7, 6], [-7, 6]], "#7f9ad8", 2.4); for (const [x, y] of [[-2.4, -2], [2.6, -2.4], [0, 2]]) dot(this, c, x, y, 1.3, "#fff"); });
      this.shape(c, [[-26, -75], [0, -69, 27, -76], [27, -69], [0, -61, -27, -68]], this.cel(-26, 0, 27, 0, "#a8701c", "#efc14a", 0.34), 3.4);
      for (const x of [-20, -12, -4, 4, 12, 20]) this.line(c, [[x - 2, -72 + (20 - Math.abs(x)) * 0.16], [x + 2, -66 + (20 - Math.abs(x)) * 0.18]], "#8a5a16", 1.8);
      put(-0.35, 26, -68, () => { tuft(this, c, -2, 2, 1.9, 0.7, 3, 17, 3); tuft(this, c, 2, 2, 1.2, 0.7, 3, 15, 3); this.ball(c, 0, 0, 4.6, "#efc14a", 2.8); });
      arm(near);
      // head: a sack, tied at the neck
      tuft(this, c, -8, -109, 2.7, 1.2, 5, 19, 5, gust * 0.02); tuft(this, c, 9, -109, 0.4, 1.2, 5, 19, 5, -gust * 0.02);
      this.at(c, 0, -110, r.head + wind * 0.012, () => {
        this.shape(c, [[-9, -4], [-15, 9], [-7, 6], [-1, 11], [6, 6], [14, 9], [9, -4]], hexTint(bag, -0.16), 3.4);
        this.shape(c, [[-9, -2], [-35, -6, -32, -32], [-29, -54, 0, -54], [30, -54, 32, -32], [35, -6, 9, -2]], this.cel(-32, 0, 32, 0, "#b9a58e", bag, 0.24), 4.4);
        this.shape(c, [[-10, -3], [10, -3], [11, 2], [-11, 2]], "#c8402f", 3);
        put(0, 22, 0, () => {
          c.scale(-1, 1);                                         // readable for us: the enemy is drawn mirrored
          const stroke = (list, x, y, w, h, col = INK, lw = 3.2) => this.line(c, list.map((p) => p.map((v, i) => (i % 2 ? y + v * h : x + v * w))), col, lw);
          const mad = state === "attack" ? 1 : 0, glad = state === "win", blink = !still && state === "idle" && (now % 3.7) < 0.13;
          // へへ brows
          this.at(c, -13, -37, mad * 0.4 - (hurt ? 0.3 : 0), () => stroke(HE, 0, 0, 8.4, 6, INK, 3.6)); this.at(c, 12.5, -37, -mad * 0.3 + (hurt ? 0.3 : 0), () => stroke(HE, 0, 0, 9, 6, INK, 3.6));
          // のの eyes
          for (const [x, w] of [[-12.5, 6.4], [13, 7.4]]) {
            if (hurt) cross(this, c, x, -25, w * 0.75, INK, 3.2);
            else if (glad || blink) stroke(HE, x, -24.6, w * 1.05, glad ? 8 : 3, INK, 3.2);
            else stroke([[0.25, -0.75], [0.2, 0.55, -0.45, 0.7], [-1.15, 0.45, -0.85, -0.35], [-0.4, -1.15, 0.45, -0.8], [1.25, -0.4, 0.95, 0.4], [0.75, 0.85, 0.2, 0.95]], x, -25, w, 6.6, INK, 2.8);
          }
          // も nose, へ mouth
          stroke([[0.1, -1], [-0.3, 0.2, -0.1, 0.7], [0.3, 1.3, 1, 0.5]], 0.6, -18.8, 4.4, 5.2, INK, 2.6); stroke([[-0.9, -0.35], [0.6, -0.35]], 0.6, -18.8, 4.4, 5.2, INK, 2.2); stroke([[-0.9, 0.3], [0.6, 0.3]], 0.6, -18.8, 4.4, 5.2, INK, 2.2);
          if (glad || mad) { this.shape(c, [[-10, -7.4], [-4, -13.4, -1, -13.4], [2, -13.4, 11, -7], [1, -2.6, -10, -7.4]], "#7d1020", 2.6); } else stroke(HE, 0, -9, 10, 5.4, INK, 3.4);
          // じ: cheek and chin
          this.line(c, [[-25, -36], [-28, -8, -13, -4]], INK, 2.8); this.line(c, [[18.4, -13.6], [20.4, -10.2]], INK, 2.4); this.line(c, [[22.6, -15.4], [24.2, -12.4]], INK, 2.4);
        });
        // sedge hat
        this.at(c, 0, -50, 0.05, () => {
          this.shape(c, [[-46, 2], [-30, -5, 0, -5], [30, -5, 46, 2], [30, 5, 0, 5], [-30, 5, -46, 2]], "#7a4d18", 3.6);
          this.shape(c, [[-47, 1], [-26, -20, -4, -34], [0, -37, 4, -34], [26, -20, 47, 1], [28, -5.4, 0, -5.6], [-28, -5.4, -47, 1]], this.cel(-40, -10, 40, -14, "#a8742c", P.helm, 0.38), 4.4);
          for (const x of [-32, -17, 0, 17, 32]) this.line(c, [[x * 0.1, -33], [x * 0.6, -18, x, -5.4 + Math.abs(x) * 0.05]], "#8a5a1e", 1.9);
          this.line(c, [[-22, -15], [0, -20, 22, -15]], "#8a5a1e", 1.8); this.line(c, [[8, -28], [22, -16, 34, -8]], "#ffe39a", 2.4);
          put(-0.55, 32, -7, () => tuft(this, c, 0, 0, 0.6, 1.0, 3, 12, 3));
        });
      });
      wake(true);
    });
    if (!holds) for (const [x, a, n, l] of [[16, -0.35, 5, 30], [-20, -2.7, 4, 26], [-150, -0.5, 5, 26], [-172, -2.8, 6, 34]]) { const q = clamp((t - 0.72) / 0.2, 0, 1); if (q > 0) tuft(this, c, x, -2, a, 0.9, n, l * q, 5 * q); }
    // the crow has seen worse
    if (holds) {
      const e = world(-10 - 48 * 0.94 * Math.cos(r.wy / 100), -100.5 + 48 * Math.sin(r.wy / 100)), up = r.oy < -4;
      crow(this, c, e[0] + (up ? r.ox : 0), e[1] + (up ? r.oy : 0), { fly: up, caw: state === "win" && (still || Math.sin(now * 7) > -0.2), shut: !still && (now + 1) % 4.3 < 0.14, nod: still || state !== "idle" ? 0 : clamp(Math.sin(now * 1.1) * 6 - 4.6, 0, 1) * 0.5 });
    } else {
      const q = clamp((t - 0.05) / 0.86, 0, 1), up = q < 1 && q > 0;
      crow(this, c, -62 + 2 * q - Math.sin(q * Math.PI) * 44, -100 + 53 * q - Math.sin(q * Math.PI) * 74, { fly: up && !still, shut: q >= 1 && !still && now % 3.1 < 0.14, nod: q >= 1 ? 0.3 : 0 });
    }
    if (!still && state === "attack" && t > I - 0.03 && t < I + 0.36) {           // chaff
      const g = t - I + 0.03, [px, py] = world(112, -96);
      [[70, -190, 1], [-60, -230, 2], [130, -70, 3], [10, -280, 4], [-120, -90, 5], [80, 60, 6], [-30, 80, 7]].forEach(([vx, vy, i]) => { this.at(c, px + vx * g, py + vy * g + 380 * g * g, i + g * 14, () => { this.line(c, [[-8, 0], [8, 1.4]], INK, 5.4); this.line(c, [[-8, 0], [8, 1.4]], straw, 2.6); }); });
    }
    if (!holds) {
      const q = clamp((t - 0.45) / 0.45, 0, 1), h = Math.sin(q * Math.PI) * 30;
      if (q > 0) for (const [x, a, l] of [[24, 0.1, 10], [10, -0.4, 8], [-30, 0.3, 9], [-128, -0.2, 9], [-182, 0.2, 10], [46, -0.1, 8], [-196, -0.5, 7]]) this.at(c, -66 + (x + 66) * q, -3 - h, a + (1 - q) * 5, () => { this.line(c, [[-l, 0], [l, 0]], INK, 6); this.line(c, [[-l, 0], [l, 0]], straw, 3); });
      if (!still) puffs(this, c, [[-10, 7], [-170, 9]], (t - 0.88) / 0.5);
    }
    c.restore();
  },
  /* bamboo rake, gripped at 0 */
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-30, -3], [50, -3], [50, 3], [-30, 3]], this.cel(0, -3, 0, 3, "#d9b95a", "#8f7228", 0.5), 3.6);
      for (const v of [-18, 24]) this.line(c, [[v, -3], [v, 3]], "#6f5520", 2);
      for (const q of [-2, -1, 0, 1, 2]) {
        const e = [[44, q], [58, q * 7, 72 - Math.abs(q) * 1.5, q * 9.5], [79 - Math.abs(q) * 1.5, q * 10.4, 77 - Math.abs(q) * 2, q * 10 + 9]];
        this.path(c, e, true); c.strokeStyle = this.mode === "ink" ? INK : this.mode === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = 7; c.stroke(); this.line(c, e, "#e6c768", 3.2);
      }
      this.shape(c, [[57, -13], [61, -13], [62, 0, 61, 13], [57, 13], [58, 0, 57, -13]], "#8a5a1e", 2.8);
      this.shape(c, [[41, -5], [49, -5], [49, 5], [41, 5]], "#c8402f", 2.8);
    });
  },
});
}
