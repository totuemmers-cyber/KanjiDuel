/* ============================================================
   Kanji Duel — more N1 enemies: Gashadokuro, the giant bones, and Benzaiten, the lady of music
   Their poses carry extra numbers of their own; the engine blends them like the usual ones.
   ============================================================ */
"use strict";
{
const lerp = (a, b, e) => a + (b - a) * e;
const lerp2 = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
const more = (p, extra) => Object.assign(p, extra);
const num = (v, d) => (v === undefined || v !== v ? d : v);          // an extra number is missing while blending from another enemy
const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
const turn = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };

/* ===== Gashadokuro: too big for the summit. Skull, ribs and arms are all that fits above the edge =====
   A pose means here: hx = where the chest leaves the ground, hy = height of the neck, torso = lean of the chest; s = skull seen from the neck, j = jaw;
   n = wrist of the leading hand (x, y, angle, curl), u = the same for the hand behind. */
const giant = (hx, hy, lean, s, n, u, fx, bx) => more(pose(hx, hy, lean, 0, n[0], n[1], 0, fx, 0, bx, 0, 0, 0),
  { sx: s[0], sy: s[1], sa: s[2], j: s[3], nx: n[0], ny: n[1], na: n[2], nc: n[3], ux: u[0], uy: u[1], ua: u[2], uc: u[3] });
const IVORY = "#f6e9c8", OLD = "#c9bfb4", DUSKY = "#7f82ad", NIGHT = "#5a5f92", DEEP = "#161a44";
/* a bone with two knuckles at each end */
const bone = (f, c, a, b, w, col, dark, k = 1, ink = 3.4) => f.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = w * 1.75 * k, v = Math.min(w * 2.6, L * 0.4);
  f.shape(c, [[-w * 0.5, 0], [-w * 1.7, -q, w * 0.9, -q], [w * 1.7, -q, v, -w * 0.85], [L - v, -w * 0.85], [L - w * 1.7, -q, L - w * 0.9, -q], [L + w * 1.7, -q, L + w * 0.5, 0], [L + w * 1.7, q, L - w * 0.9, q], [L - w * 1.7, q, L - v, w * 0.85], [v, w * 0.85], [w * 1.7, q, w * 0.9, q], [-w * 1.7, q, -w * 0.5, 0]],
    f.cel(0, -q, 0, q, col, dark, 0.56), ink);
});
/* the enormous hand: wrist, direction, curl 0 = spread, 1 = claw; s = 1 or -1 gives the side of the palm. No finger goes below the floor. */
const FAN = [[[26, -17], [72, -34], [52, 24]], [[31, -6], [82, -12], [63, 33]], [[30, 5], [80, 11], [60, 40]], [[25, 15], [66, 30], [48, 42]]];
const boneHand = (f, c, x, y, a, curl, s, col, dark, drum, floor = -3.5) => {
  const on = (u, v) => { const p = turn([u, v * s], a); return [x + p[0], Math.min(y + p[1], floor)]; };
  const finger = (k, tip, l1, l2, w) => {
    const m = joint(k[0], k[1], tip[0], tip[1], l1, l2, -s), n = lerp2(m, tip, 0.5);
    if (f.mode === "rim") { f.path(c, [k, m, tip], true); c.strokeStyle = "#ffd48a"; c.lineWidth = w * 3; c.stroke(); return; }          // the glow behind needs no knuckles
    bone(f, c, k, m, w, col, dark, 0.92, 3); bone(f, c, m, n, w * 0.92, col, dark, 0.92, 3);
    f.at(c, n[0], n[1], Math.atan2(tip[1] - n[1], tip[0] - n[0]), () => { const L = Math.hypot(tip[0] - n[0], tip[1] - n[1]); f.shape(c, [[-2, -w * 1.2], [L * 0.5, -w * 1.1, L + 3, 0], [L * 0.5, w * 1.1, -2, w * 1.2], [-4.4, 0, -2, -w * 1.2]], col, 3); });
  };
  const thumb = on(9, 16); finger(thumb, on(lerp(36, 32, curl), lerp(47, 50, curl)), 18, 23, 4.1);
  FAN.forEach(([k, open, claw], i) => { const t = lerp2(open, claw, curl), p = on(t[0], t[1]); finger(on(k[0], k[1]), [p[0], p[1] - (drum ? drum(i) : 0)], 26, 30, 4.4); });
  if (f.mode !== "rim") for (const [k] of FAN) bone(f, c, on(2, k[1] * 0.45), on(k[0], k[1]), 4.2, col, dark, 1, 3);
  const w = on(1, 0); f.at(c, w[0], w[1], a, () => { f.shape(c, [[-9, -10], [2, -15, 10, -10], [14, 0, 10, 10], [1, 15, -9, 10], [-13, 0, -9, -10]], f.cel(0, -11, 0, 11, s > 0 ? col : dark, s > 0 ? dark : col, 0.55), 3.2); f.line(c, [[-8, -1], [1, 2, 9, -2]], NIGHT, 2); f.line(c, [[0, -10], [1, 10]], NIGHT, 2); });
};
/* the skull, seen from three quarters; its middle is the middle of the head. lit = the ember, 0-1 */
const greatSkull = (f, c, o) => {
  const { lit, beat, hurt, jaw, fall } = o, shade = f.cel(26, -46, -30, 30, IVORY, DUSKY, 0.63);
  // jaw: hinge behind the cheek
  f.at(c, -17 + fall[0], 17 + fall[1], jaw * 0.62 + fall[2], () => {
    f.shape(c, [[-9, -3], [-4, -10, 3, -4], [5, 6, 12, 13], [54, 12], [57, 22, 51, 31], [46, 41, 33, 41], [17, 41, 5, 31], [-7, 20, -9, -3]], f.cel(40, 4, 0, 36, IVORY, DUSKY, 0.6), 4.4);
    f.flat(c, [[14, 14], [52, 13], [52, 20], [34, 24, 17, 21]], DEEP);
    for (const [x, w] of [[16, 7], [24, 8], [33, 8], [42, 6.4], [49, 4.4]]) f.shape(c, [[x, 22], [x + 0.6, 11], [x + w * 0.5, 9.4, x + w - 0.6, 11], [x + w, 22]], x > 30 ? "#fffaea" : "#e6d9bd", 2);
    f.line(c, [[17, 23], [34, 27, 52, 22]], INK, 2); f.line(c, [[33, 40], [36, 35]], NIGHT, 2); f.line(c, [[2, 10], [7, 22, 16, 28]], NIGHT, 2);
  });
  // cranium, cheek and upper jaw in one line
  f.shape(c, [[-35, 15], [-53, 4, -50, -22], [-46, -58, -2, -59], [36, -59, 43, -31], [45, -25, 48, -20], [50, -14, 46, -9], [45, -4, 49, 2], [50, 10, 41, 15], [38, 20, 39, 29], [20, 34, -1, 30], [-3, 22, -9, 19], [-18, 24, -25, 19], [-30, 21, -35, 15]], shade, 4.8);
  f.flat(c, [[-47, -20], [-42, -53, -4, -56], [-34, -44, -36, -16], [-36, 2, -27, 14], [-34, 13], [-49, 3, -47, -20]], NIGHT);        // the night on the back of the head
  f.flat(c, [[6, -55], [31, -53, 38, -34], [22, -46, 6, -55]], "#fffbea");
  f.flat(c, [[-24, -14], [-29, -2, -20, 10], [-12, 8, -14, -2], [-17, -10, -24, -14]], DUSKY);                                        // temple
  // cheekbone
  f.flat(c, [[-17, 9], [2, 13, 12, 11], [6, 18, 1, 26], [-3, 18, -17, 15]], DUSKY); f.line(c, [[-20, 8], [-4, 12, 14, 9]], "#fffbea", 3);
  // sockets
  const near = [[-19, -13], [-13, -29, 3, -23], [16, -18, 20, -6], [19, 6, 10, 10], [-8, 14, -16, 5], [-21, -4, -19, -13]], far = [[28, -6], [32, -17, 41, -22], [47, -23, 47, -13], [48, 0, 43, 6], [34, 10, 30, 5], [27, 0, 28, -6]];
  f.flat(c, near, INK); f.flat(c, far, INK); f.flat(c, [[-15, 0], [-12, 12, 6, 8], [15, 6, 17, -2], [12, 4, 0, 4], [-10, 5, -15, 0]], "#2c3576"); f.flat(c, [[31, 0], [33, 7, 40, 4], [44, 2, 45, -6], [41, 1, 31, 0]], "#2c3576");
  // brow: old, and cross about it
  f.shape(c, [[-26, -19], [-14, -36, 4, -29], [20, -22, 25, -3], [15, -12, 2, -16], [-12, -20, -26, -19]], f.cel(0, -31, 0, -6, "#fffbea", IVORY, 0.45), 3);
  f.shape(c, [[25, -3], [29, -19, 41, -27], [49, -30, 51, -20], [43, -19, 37, -14], [31, -10, 25, -3]], "#fffbea", 3);
  f.line(c, [[19, -21], [22, -15]], NIGHT, 2); f.line(c, [[25, -23], [25, -16]], NIGHT, 2);
  // nose
  f.flat(c, [[23, -1], [27, 5, 31, 13], [27, 16, 24, 12.5], [20, 16, 15, 13], [18, 4, 23, -1]], INK); f.line(c, [[23.6, 2], [24, 12]], DUSKY, 2);
  // upper teeth
  f.flat(c, [[0, 21], [20, 26, 39, 20], [39, 29], [20, 34, -1, 30]], "#d8cbb0");
  for (const [x, w, y] of [[-1, 7, 21], [6.4, 7.6, 22.4], [14.4, 8, 23], [22.8, 7.4, 22.6], [30.6, 5.2, 21.6], [36, 3.6, 20.6]]) f.shape(c, [[x, y], [x + w * 0.5, y - 3, x + w, y], [x + w - 0.4, y + 11], [x + w * 0.5, y + 13, x + 0.4, y + 11]], x > 12 ? "#fffaea" : "#e6d9bd", 2);
  // a hole in the dome, and cracks
  f.shape(c, [[-24, -59], [-26, -50], [-20, -45], [-15, -48], [-9, -42], [-3, -47], [4, -46], [6, -60], [-8, -64]], "#1a1f52", 2.8); f.flat(c, [[-24, -52], [-20, -46], [-15, -49], [-9, -43], [-3, -48], [3, -47], [3, -49.6], [-4, -51], [-9, -46.6], [-15, -52], [-19, -49]], "#fffbea");
  f.line(c, [[-9, -42], [-4, -36], [-9, -31]], INK, 2.4); f.line(c, [[4, -46], [12, -40]], INK, 2); f.line(c, [[37, -42], [32, -36], [36, -30]], INK, 2);
  if (f.mode !== "ink") return;
  if (hurt) { for (const [x, y, k] of [[2, -6, 6], [38, -7, 4.4]]) { f.line(c, [[x - k, y - k], [x + k, y + k]], "#a9a6c4", 3.2); f.line(c, [[x + k, y - k], [x - k, y + k]], "#a9a6c4", 3.2); } return; }
  if (lit < 0.05) return;
  for (const [x, y, k] of [[4, -5, 1], [38.4, -6, 0.74]]) {
    const q = k * lit;
    c.globalAlpha = f.alpha * 0.3; dot(f, c, x, y, Math.max(0, 10 * q + beat), "#ff5a2c"); c.globalAlpha = f.alpha;
    dot(f, c, x, y, 7.4 * q, "#e8451f"); dot(f, c, x + 0.6, y, Math.max(0, 5.2 * q + beat * 0.3), "#ff9a4e"); dot(f, c, x + 1.2, y - 0.4, 2.6 * q, "#fff2c4");
  }
};
/* a tiny crow: the only one who likes it up here. fly 0-1, look = -1 or 1 */
const tinyCrow = (f, c, x, y, k, look, fly) => f.at(c, x, y, 0, () => {
  c.scale(k, k); const flap = fly && !calm() ? Math.sin(f.clock * 26) : 0;
  f.line(c, [[-1, -3], [-1, 1]], "#e8952a", 1.8); f.line(c, [[3, -3], [3, 1]], "#e8952a", 1.8);
  f.shape(c, [[8, -13], [6, -4, -4, -3], [-14, -2, -19, 3], [-15, -7, -7, -12], [0, -17, 8, -13]], "#2b2a5c", 3);
  f.at(c, 5, -15, 0, () => { c.scale(look, 1); f.shape(c, [[-5, 0], [-5, -7, 1, -7], [6, -7, 6, -3], [13, -1], [6, 2], [2, 6, -5, 0]], "#2b2a5c", 3); f.flat(c, [[5, -3.4], [13, -1], [5, 1.4]], "#e8a13a"); dot(f, c, 2, -2.6, 1.5, "#ffe9b0"); });
  if (fly) f.shape(c, [[-3, -11], [-8, -20 - flap * 14, -18, -22 - flap * 18], [-16, -14 - flap * 8], [-10, -8, 2, -8]], "#5257a4", 3); else f.flat(c, [[4, -12], [0, -6, -12, -2], [-9, -9, 4, -12]], "#5257a4");
});

defineFoe({
  id: "dokuro", level: "n1", temper: "heavy", name: "髑髏", sub: "GASHA-DOKURO · THE GIANT BONES", call: "IT", size: 1.18,
  intro: "All who ever starved lent it a bone. The kanji of its name take forty-four strokes. That clacking is its teeth, counting along.",
  colors: { foe: "#ff7f50", deep: "#8a3216", glow: "#ffe3c4", slab: "#20265c", under: "#0f1130", name: "#ffe9cf" },
  palette: { robe: "#f6e9c8", trim: "#9a8f4e", skin: "#f6e9c8", helm: "#1f2558", crest: "#ff7f50", cloth: "#8a2a40" },
  crest: [
    { fill: "#f6e9c8", stroke: "#140d1c", "stroke-width": "2.6", d: "M79.2 39.3Q74.6 34 69.4 39.4Q68.6 47.7 63.4 54L29.1 56.7Q27.4 65.1 33.1 71.9Q38 79.7 48.6 78.6Q61.6 77.3 70.6 68.1Q79.5 58.2 79.2 39.3Z" },
    { fill: "#7f82ad", d: "M77.6 39.4Q71.2 49.1 62.5 61.5Q49.9 66.9 42.3 73.5Q46 77.7 49.3 77.4Q61.5 75.7 69.7 67.4Q77.9 58.3 77.6 39.4Z" },
    { fill: "#161a44", d: "M62.2 50L28.7 53.4L30.4 61.5Q46.4 64.8 60.7 60.1Z" },
    { fill: "#fffaea", stroke: "#140d1c", "stroke-width": "1.8", d: "M60.9 61.7L59.5 52.8L53.9 53.3L54.4 62.4ZM53.5 62.4L52.2 53.5L45.8 54.1L46.2 63.2ZM45.4 63.3L44 54.3L37.6 55L38 64ZM37.2 64.1L35.8 55.1L31.5 55.6L31.9 64.6Z" },
    { fill: "#f6e9c8", stroke: "#140d1c", "stroke-width": "2.6", d: "M86.9 40.8Q101.7 31.8 99.2 10.5Q95.9 -19.1 59.8 -19.9Q28.7 -19.9 22.9 3.1Q21.3 8 18.8 12.1Q17.2 17 20.5 21.1Q21.3 25.2 18 30.1Q17.2 36.7 24.6 40.8Q27 44.9 26.2 52.3Q41.8 56.4 59 53.1Q60.7 46.5 65.6 44.1Q73 48.2 78.7 44.1Q82.8 45.7 86.9 40.8Z" },
    { fill: "#7f82ad", d: "M96.7 12.1Q92.6 -15 61.5 -17.4Q82.8 -7.6 82 13.7Q79.5 28.5 71.3 35.1Q56.6 39.2 48.4 37.5Q54.9 43.3 57.4 51.5Q60.7 44.9 65.6 42.4Q73 46.5 86.1 39.2Q98.4 31 96.7 12.1Z" },
    { fill: "#1a1f52", stroke: "#140d1c", "stroke-width": "2", d: "M74.6 -18.2L77.9 -9.2L72.1 -3.5L68.9 -8.4L63.9 1.4L59.8 -6.8L51.6 -5.1L54.1 -12.5L49.2 -19.9L61.5 -21.1Z" },
    { fill: "#140d1c", d: "M73.8 17.8Q68.9 4.7 55.7 9.6Q45.1 13.7 41.8 23.6Q42.6 33.4 50 36.7Q64.8 40 71.3 32.6Q75.4 25.2 73.8 17.8ZM36.1 23.6Q32 14.6 24.6 10.5Q19.7 9.6 19.7 17.8Q18.8 28.5 22.9 33.4Q30.3 36.7 33.6 32.6Q36.9 28.5 36.1 23.6ZM39.3 27.7Q35.2 32.6 32 40Q36.1 41.6 38.5 38.8Q41.8 41.6 46.7 40Q43.4 31.8 39.3 27.7Z" },
    { fill: "#e8451f", d: "M54.9 16.2A9 9 0 1 1 54.9 34.2 9 9 0 1 1 54.9 16.2ZM27 18.3A6.1 6.1 0 1 1 27 30.6 6.1 6.1 0 1 1 27 18.3Z" },
    { fill: "#ffc27a", d: "M54.4 20.1A5.1 5.1 0 1 1 54.4 30.3 5.1 5.1 0 1 1 54.4 20.1ZM26.7 20.8A3.6 3.6 0 1 1 26.7 28 3.6 3.6 0 1 1 26.7 20.8Z" },
    { fill: "#fffbea", stroke: "#140d1c", "stroke-width": "2", d: "M79.5 12.9Q69.7 -1 54.9 4.7Q41.8 10.5 37.7 26Q45.9 18.7 56.6 15.4Q68 12.1 79.5 12.9ZM37.7 26Q34.4 12.9 24.6 6.4Q18 3.9 16.4 12.1Q22.9 12.9 27.9 17Q32.8 20.3 37.7 26Z" },
    { fill: "#fffaea", stroke: "#140d1c", "stroke-width": "1.8", d: "M59 44.9L51.6 44.9L52 53.9L58.7 53.9ZM51.6 46.5L43.4 46.5L43.8 55.6L51.3 55.6ZM43.4 46.5L35.2 46.5L35.6 55.6L43.1 55.6ZM35.2 44.9L26.6 44.9L27 53.9L34.9 53.9Z" },
  ],
  build: { leg: [30, 30], arm: [52, 58], spine: 60, neck: 20, chains: [], gap: 172, size: 1, hop: 4 },
  poses: {
    //             chest x, y, lean   skull x, y, tilt, jaw      leading hand x, y, a, curl    hand behind
    idle:   giant(-18, -84, 0.12, [22, -34, 0.07, 0.1],  [84, -31, 0.3, 0.55],   [-92, -30, 2.75, 0.5], 60, -66),
    coil:   giant(-32, -90, -0.1, [16, -36, -0.14, 0.45], [58, -152, -1.25, 0.15], [-104, -28, 2.8, 0.5], 40, -76),
    dash:   giant(-14, -88, 0.2, [26, -34, 0.02, 0.8],    [98, -164, -0.8, 0.1],   [-84, -30, 2.75, 0.5], 60, -66),
    strike: giant(-6, -82, 0.34, [30, -28, 0.14, 1],      [124, -124, 0.4, 0.75],  [-78, -30, 2.7, 0.5], 66, -62),
    follow: giant(-4, -78, 0.38, [30, -28, 0.18, 0.5],    [126, -88, 0.55, 0.95],  [-78, -29, 2.7, 0.5], 66, -62),
    hit:    giant(-30, -84, -0.16, [8, -36, -0.36, 0.9],  [70, -112, -0.9, 0.2],  [-104, -30, 2.8, 0.7], 40, -76),
    win:    giant(-24, -90, 0.02, [20, -36, -0.16, 0.5],  [86, -46, -2.2, 0.95],    [-96, -30, 2.75, 0.5], 52, -70),
    fall:   giant(-20, -42, 0, [16, -13, -0.24, 0],       [96, -12, 0.1, 0.2],    [-112, -12, 3.05, 0.2], 86, -30),
  },
  draw(c, S) {
    const { r } = S, K = POSES.dokuro, v = (k) => num(r[k], K.idle[k]), over = this.state === "defeat", t = this.t, atk = this.state === "attack", idle = this.state === "idle", quiet = calm();
    const e = (at, len) => (over ? clamp((t - at) / len, 0, 1) : 0), sink = e(0.36, 0.55), down = sink * sink, now = quiet ? 0 : this.clock;
    c.save(); if (over) c.rotate(-r.tilt); c.translate(0, -r.lift);                          // it does not topple or hop: it caves in
    const hx = r.hx, H = -r.hy, lean = r.torso, tall = H / 86, on = (x, y) => { return [hx + x - y * tall * lean, y * tall]; };
    const N = on(-2, -88), A = on(-60, -88), B = on(49, -83), away = [v("ux"), v("uy")], lead = [v("nx"), v("ny")];
    // once in a while the teeth clack and the fingers drum
    const beat = now % 3.2, clack = idle && !quiet && beat < 0.72 ? Math.abs(Math.sin(beat * Math.PI / 0.24)) * 0.42 : this.state === "win" && !quiet ? Math.abs(Math.sin(now * 13)) * 0.4 - 0.2 : 0;
    const drum = idle && !quiet && beat > 1.2 && beat < 2.5 ? (i) => Math.max(0, Math.sin((beat - 1.2) * Math.PI / 0.325 - (3 - i) * 0.75)) * 9 : null;
    const arm = (sh, h, bend, col, dark) => {
      const el = joint(sh[0], sh[1], h[0], h[1], 52, 58, bend), a = Math.atan2(h[1] - el[1], h[0] - el[0]), n = [-Math.sin(a) * 5, Math.cos(a) * 5];
      const far = (p, s, k = 1) => [p[0] + n[0] * s * k, p[1] + n[1] * s * k];
      bone(this, c, far(el, 1, 0.8), far(h, 1, 0.8), 3.8, dark, NIGHT, 1); bone(this, c, far(el, -1, 0.8), far(h, -1, 0.8), 4.4, col, dark, 1);
      bone(this, c, sh, el, 6.4, col, dark, 1.05, 4); return el;
    };
    /* what is left of a bamboo blind, dragged along from some palace */
    const sway = wave(this, 1.2) * 4 - (atk ? 10 : 0);
    const q0 = on(-14, -94), q1 = [A[0] - 22, A[1] - 16 + down * 8], q2 = [lerp(q1[0] - 40 + sway, -136, down), lerp(-26, -5, down)], q3 = [hx - 36 + sway * 0.4, lerp(-10, -4, down)];
    const net = (u, w) => lerp2(lerp2(q0, q1, u), lerp2(q3, q2, u), w), rag = [0.94, 1.08, 0.86, 1.02, 0.78, 0.98, 0.84, 1.1];
    this.shape(c, [net(0, 0), [...net(0.6, -0.12), ...net(1, 0)], [...net(1.12, 0.5), ...net(1, rag[7])], ...rag.slice(0, 7).reverse().flatMap((w, i) => [net(1 - (i + 0.5) / 7.5, w - 0.12), net(1 - (i + 1) / 7.5, w)]), net(0, 0.9)], this.cel(0, -110, 0, 0, "#a39c4c", "#6d6f3a", 0.5), 4);
    if (this.mode === "ink") {
      for (let w = 0.1; w < 0.86; w += 0.095) this.line(c, [net(0.02, w), [...net(0.55, w - 0.05), ...net(1.03, w)]], "#555a30", 2);
      for (const u of [0.96, 0.62, 0.28]) this.line(c, [net(u, 0), net(u + 0.03, 0.45), net(u, 0.84)], "#8a2a40", 5);
    }
    /* chest: night behind the ribs */
    const spine = on(-3, -20);
    this.at(c, hx, 0, 0, () => {
      c.transform(1, 0, -lean * tall, tall, 0, 0);
      this.shape(c, [[-40, 0], [-56, -26, -50, -62], [-38, -90, -4, -90], [34, -90, 43, -64], [52, -30, 36, 0]], DEEP, 4);
      for (const y of [-66, -52, -38, -24]) this.line(c, [[-46, y + 4], [-4, y - 14, 42, y + 4]], "#313a7e", 5);
      for (let y = -36; y < -6; y += 9) this.shape(c, [[-9, y], [-1, y - 3, 8, y], [7, y + 6], [-1, y + 4, -8, y + 6]], OLD, 2.6);
      const rib = (s, y, w, l, col, dark) => { // from the breastbone out, round the side and in again
        const x0 = 5 + s * 4, X = (u) => x0 + s * u;
        this.shape(c, [[X(0), y - 2.6], [X(l * 0.55), y - 13, X(l * 0.86), y - 5], [X(l * 1.1), y + 1, X(l * 1.02), y + 12], [X(l * 0.96), y + 19, X(l * 0.84), y + 18], [X(l * 0.96), y + 8, X(l * 0.8), y + 2.6], [X(l * 0.5), y - 5, X(0), y + w]], this.cel(0, y - 12, 0, y + 14, col, dark, 0.5), 3);
      };
      for (const [y, a, b] of [[-28, 48, 36], [-41, 55, 40], [-54, 57, 40], [-67, 54, 37]]) { rib(-1, y, 5, a, IVORY, DUSKY); rib(1, y, 5, b, IVORY, DUSKY); }
      this.shape(c, [[-3, -80], [6, -84, 14, -79], [12, -62], [11, -40], [6, -26], [1, -40], [0, -62]], this.cel(0, 0, 14, 0, DUSKY, IVORY, 0.4), 3.2);
      for (const y of [-68, -55, -42]) this.line(c, [[1, y], [11, y]], NIGHT, 2);
    });
    // spears of those who once tried
    const spear = (x, y, a, l, i) => { const p = on(x, y); this.at(c, p[0], lerp(p[1], -5, down), lerp(a, a > 1 ? 3.1 : a < -1 ? -3.0 : -0.06, down), () => {
      this.shape(c, [[0, -1.7], [l, -1.7], [l + 5, 0.2], [l - 1, 1.7], [0, 1.7]], "#a5683a", 2.8);
      if (i) this.shape(c, [[l - 6, -2], [l + 1, -6], [l + 10, -5], [l + 6, 0], [l + 10, 5], [l + 1, 6], [l - 6, 2]], "#e6e2d6", 2.6); else { this.line(c, [[l - 14, -1], [l - 14, 1.6]], "#d8c9a0", 4); this.line(c, [[l - 14, 1], [l - 17, 9]], "#c8344a", 3); }
    }); };
    spear(-34, -44, 2.75, 38, 0); spear(-28, -20, -2.75, 30, 1); spear(30, -28, 0.36, 26, 1);
    // rear arm with shoulder blade, collar bones
    const pileA = lerp2(A, [hx - 52, -14], down), pileB = lerp2(B, [hx + 46, -14], down);
    boneHand(this, c, away[0], away[1], v("ua"), v("uc"), -1, OLD, NIGHT, null);
    arm(pileA, away, atk || idle || over ? 1 : 1, OLD, NIGHT);
    bone(this, c, on(2, -83), pileA, 4.6, IVORY, DUSKY, 1.1, 3.8); bone(this, c, on(10, -82), pileB, 4.6, IVORY, DUSKY, 1.1, 3.8);
    /* the edge it broke through */
    const crumb = (x, y, w, h, col, lit) => { this.shape(c, [[x - w, y], [x - w * 0.8, y - h * 0.7], [x - w * 0.2, y - h], [x + w * 0.6, y - h * 0.8], [x + w, y]], col, 3.6); this.flat(c, [[x - w * 0.72, y - h * 0.62], [x - w * 0.2, y - h + 1.4], [x + w * 0.52, y - h * 0.76], [x + w * 0.1, y - h * 0.5]], lit); };
    for (const [x, w, h] of [[-52, 17, 15], [38, 18, 14], [-18, 24, 11], [14, 18, 9], [-70, 9, 7], [60, 10, 7]]) crumb(hx + x, 1, w, h * (1 - down * 0.35), "#4b3f63", "#8b7698");
    // grave tablets, no taller than one of its fingers
    for (const [x, a, k] of [[74, 0.16, 1], [88, -0.1, 0.8]]) this.at(c, hx + x, 0, a, () => { c.scale(k, k); this.shape(c, [[-4, 1], [-4, -25], [-2.4, -27], [-4, -29], [0, -34], [4, -29], [2.4, -27], [4, -25], [4, 1]], "#cda56c", 3); for (const y of [-23, -17, -11]) this.line(c, [[-1.6, y], [1.8, y + 1], [-0.6, y + 4]], INK, 1.5); });
    // neck and skull
    const drop = e(0.42, 0.42), fly = drop * drop, bump = drop >= 1 ? Math.abs(Math.sin(clamp((t - 0.84) / 0.11, 0, 1) * Math.PI)) * 3 : 0;
    const sk = [N[0] + v("sx") + lean * 10, N[1] + v("sy") - bump + (idle ? wave(this, 1.3, 1) * 0.8 : 0)];
    if (down < 0.6) for (const k of [0.1, 0.36, 0.62]) { const p = lerp2(N, [sk[0] - 14, sk[1] + 24], k); this.at(c, p[0], p[1], lean + 0.5, () => this.shape(c, [[-10, -3], [0, -7, 10, -3], [13, 0], [9, 5], [0, 2, -9, 5], [-13, 0]], OLD, 3)); }
    const up = atk ? Math.sin(clamp(t / 0.8, 0, 1) * Math.PI) : this.state === "hit" ? Math.sin(clamp(t / 0.5, 0, 1) * Math.PI) * 0.7 : over ? Math.sin(clamp(t / 0.95, 0, 1) * Math.PI) * 0.8 : 0;
    const nest = turn([-9, -52], v("sa")), look = idle && now % 5 > 3.4 ? -1 : 1, bird = () => tinyCrow(this, c, sk[0] + nest[0] - up * 26, sk[1] + nest[1] - up * 22 - 3, 1, look, up > 0.05 ? 1 : 0);
    arm(pileB, lead, -1, IVORY, DUSKY);
    boneHand(this, c, lead[0], lead[1], v("na"), v("nc"), 1, IVORY, DUSKY, drum);
    const lit = over ? clamp(1 - (t - 0.2) / 0.3, 0, 1) : this.state === "hit" ? 0.6 : 1;
    this.at(c, sk[0], sk[1], v("sa") + clack * -0.06, () => greatSkull(this, c, { lit, beat: quiet ? 0 : Math.sin(now * 9) * 0.8 + Math.sin(now * 5.3) * 0.7 + (atk ? 2 : 0), hurt: over && t > 0.5, jaw: over ? lerp(v("j"), 0, fly) : clamp(v("j") + clack, 0, 1.1), fall: [lerp(0, 34, fly), lerp(0, 6, fly), lerp(0, 0.2, fly)] }));
    bird();
    if (this.state === "win") { const p = turn([37, 20], v("sa")), y = wave(this, 5) * 2.4; this.at(c, sk[0] + p[0], sk[1] + p[1] + y, 0.16 + y * 0.02, () => { this.shape(c, [[-9, 0], [0, -3.4], [3, -1.6], [42, -1.8], [42, 1.8], [3, 1.6], [0, 3.4]], "#a5683a", 2.8); this.flat(c, [[-9, 0], [0, -3], [3, 0], [0, 3]], "#eef0ea"); this.line(c, [[7, -1.4], [7, 1.4]], "#d8c9a0", 4); }); }      // a lancer's spear makes a fine toothpick
    // dust where it ploughs along, the shock of the blow
    if (this.mode === "ink" && !quiet) {
      const puff = (x, y, q, k, col) => { if (q <= 0 || q >= 1) return; c.globalAlpha = this.alpha * (1 - q) * 0.9; for (const [a, b, w] of [[-10, 0, 7], [0, -5, 9], [10, 0, 7]]) dot(this, c, x + a * k * (0.6 + q), y + b * k - q * 10 * k, w * k * (0.6 + q * 0.6), col); c.globalAlpha = this.alpha; };
      if (atk) for (const [x, d] of [[-86, 0.08], [-112, 0.14], [70, 0.15], [-98, 0.2], [96, 0.22]]) puff(hx + x, -6, (t - d) / 0.26, 1.5, "#d9c3b4");
      if (over) for (const [x, d] of [[-92, 0.7], [66, 0.74], [110, 0.78], [-140, 0.78]]) puff(x, -6, (t - d) / 0.45, 1.7, "#d9c3b4");
      const q = (t - 0.2) / 0.2; if (atk && q > 0 && q < 1) for (let i = 0; i < 9; i++) { const a = -2.5 + i * 0.42, u = 50 + easeOut(q) * 34, o = 50 + easeOut(Math.min(1, q * 1.6)) * 58, w = 0.075 * (1 - q), m = [lead[0] + 44, lead[1] + 14]; this.flat(c, [[m[0] + Math.cos(a - w) * u, m[1] + Math.sin(a - w) * u], [m[0] + Math.cos(a) * o, m[1] + Math.sin(a) * o], [m[0] + Math.cos(a + w) * u, m[1] + Math.sin(a + w) * u]], i % 2 ? "#ffb27a" : "#fff6dc"); }
    }
    c.restore();
  },
});

/* ===== Benzaiten: goddess of everything that flows. The lute is the figure; the goddess is what it wears =====
   lx, ly, la = middle and angle of the lute (neck along +x); w = the hand with the plectrum. */
const JADE = "#35c98f", MOSS = "#14806a", PINK = "#ffc9d6", ROSE = "#e8809f", GOLD = "#ffd05c", PLUM = "#4d1c3c", MILK = "#fbfaff", LILAC = "#b7bfe8";
/* smooth line through points [x, y, half width], as many samples; and the cloth, water or snake along it */
const spline = (pts, m = 5) => {
  const M = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    for (let k = 0; k < (i === n - 2 ? m + 1 : m); k++) { const t = k / m, q = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); M.push([q(0), q(1), lerp(p1[2], p2[2], t)]); } }
  return M;
};
const sides = (M) => (k) => M.map((m, j) => { const a = M[Math.max(0, j - 1)], b = M[Math.min(M.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [m[0] - (b[1] - a[1]) / d * m[2] * k, m[1] + (b[0] - a[0]) / d * m[2] * k]; });
const soft = (l) => l.map((p, j) => (j === 0 || j === l.length - 1 ? p : [p[0], p[1], (p[0] + l[j + 1][0]) / 2, (p[1] + l[j + 1][1]) / 2]));
const strand = (f, c, M, col, bands, ink = 3.4) => { const s = sides(M); f.shape(c, [...soft(s(-1)), ...soft(s(1).reverse())], col, ink); if (f.mode === "ink") for (const [a, b, q] of bands) f.flat(c, [...soft(s(a)), ...soft(s(b).reverse())], q); };
/* heavenly scarf: at every narrow place it turns over */
const tenne = (f, c, pts) => {
  const M = spline(pts, 4), n = M.length; strand(f, c, M, PINK, []); if (f.mode !== "ink") return;
  for (let i = 0, j = 0; j < n - 1; i++, j += 8) { const s = sides(M.slice(j, Math.min(n, j + 9))), b = (x, y, q) => f.flat(c, [...soft(s(x)), ...soft(s(y).reverse())], q); if (i % 2) b(-0.86, 0.86, ROSE); else b(0.2, 0.88, "#ffa9bf"); b(-0.72, -0.44, i % 2 ? "#ffb3c6" : "#fff3f2"); }
};
/* head of the white snake, facing +x */
const snakeHead = (f, c, x, y, a, k, jaw, out) => f.at(c, x, y, a, () => {
  c.scale(k, k);
  if (!out) { const z = wave(f, 7); f.line(c, [[13, 3], [21, 3 + z], [26, -1 + z]], "#e2304e", 2); f.line(c, [[21, 3 + z], [26, 6 + z]], "#e2304e", 2); }
  if (jaw > 0.05) f.at(c, 0, 3, jaw * 0.8, () => { f.shape(c, [[-5, -3], [15, -2], [17, 1], [8, 6, -4, 5]], LILAC, 2.8); f.flat(c, [[-2, -2], [14, -1.4], [12, 1], [0, 1.6]], "#d8304e"); });
  f.shape(c, [[-9, 5], [-11, -4, -3, -8], [6, -11, 13, -5], [19, -2, 17, 2], [14, 5, 6, 5.4], [-2, 8, -9, 5]], MILK, 3);
  f.flat(c, [[-8, 4], [2, 3, 16, 1.6], [13, 4.4, 6, 4.4], [-2, 6.6, -8, 4]], LILAC);
  if (jaw > 0.3) { f.shape(c, [[13, 3], [12, 10], [9.6, 4]], "#ffffff", 1.6); }
  f.flat(c, [[-5, -7], [1, -9.4, 6, -7.4], [2, -5.4, -5, -7]], GOLD);
  if (out) { f.line(c, [[1, -5], [7, 0]], INK, 2.2); f.line(c, [[7, -5], [1, 0]], INK, 2.2); } else { dot(f, c, 4.6, -2.6, 3.3, INK); dot(f, c, 5, -2.8, 2.3, "#e2304e"); dot(f, c, 5.8, -3.6, 0.9, "#fff"); f.line(c, [[0, -6], [9, -4.6]], INK, 2); }
  dot(f, c, 14, -1.6, 0.9, INK);
});
const scales = [[0.3, 1, LILAC], [-0.62, -0.3, "#ffd9e2"]];
/* the lute: rosewood, mother of pearl, gold. ring = how far the strings swing, snapped = two of them have gone */
const greatLute = (f, c, ring, snapped) => {
  const wood = "#c9552f", dark = "#7c2424", pearl = "#e9fff4";
  const peg = (x, s) => { f.shape(c, [[x - 1.6, 0], [x + 1.6, 0], [x + 2, s * 10], [x - 2, s * 10]], PLUM, 2.8); f.shape(c, [[x - 4, s * 9], [x + 4, s * 9], [x + 3, s * 17], [x, s * 19], [x - 3, s * 17]], "#5fe0ae", 2.8); };
  f.at(c, 82, 0, -1.02, () => {                                                    // pegbox, bent back, with its jewel
    peg(11, 1); peg(22, 1); peg(7, -1); peg(18, -1);
    f.shape(c, [[-6, -6], [28, -4.4], [36, -9, 38, -1], [38, 7, 28, 5], [-4, 6]], f.cel(0, -6, 0, 6, "#a23a2c", dark, 0.5), 3.4); f.ball(c, 35, -0.6, 5.4, GOLD, 3); dot(f, c, 34, -2, 1.8, "#fff6d0");
  });
  f.shape(c, [[-42, 5], [-38, 33, -8, 34], [22, 32, 38, 9], [82, 7], [82, 0], [-40, 0]], dark, 4);                    // the round back
  f.shape(c, [[-42, 0], [-41, -31, -9, -31], [19, -30, 36, -6.4], [50, -4.6, 86, -4.6], [86, 4.6], [50, 4.6, 36, 6.4], [19, 29, -9, 29], [-41, 29, -42, 0]], f.cel(0, -31, 0, 30, "#e27a3c", wood, 0.42), 4);
  f.flat(c, [[-37, -9], [-32, -27, -9, -27], [14, -26, 29, -9], [12, -21, -9, -22], [-28, -22, -37, -9]], "#ffab62");
  f.line(c, [[33, -5], [16, -26, -9, -27.4], [-38, -27, -38, 0], [-38, 25, -9, 25.4], [16, 25, 33, 5]], GOLD, 2);
  f.flat(c, [[36, -4.6], [84, -3], [84, 3], [36, 4.6]], PLUM); for (const x of [40, 52, 63, 73]) f.line(c, [[x, -4], [x, 4]], GOLD, 2.6);
  if (f.mode === "rim") return;
  // leather band where the plectrum strikes: moon, waves
  f.shape(c, [[-15, -28.6], [-4, -29, 2, -27.6], [6, 0, 2, 25.6], [-4, 27.4, -15, 26.6], [-11, 0, -15, -28.6]], MOSS, 2.6);
  dot(f, c, -5, -15, 5, "#ffe9a8"); dot(f, c, -3, -16.4, 4, MOSS); for (const y of [9, 16]) f.line(c, [[-11, y + 2], [-8, y - 5, -4.6, y], [-2, y - 5, 2, y]], pearl, 2);
  // sound holes like two half moons, pearl blossoms
  for (const s of [-1, 1]) f.flat(c, [[12, s * 9], [22, s * 13, 14, s * 21], [12, s * 15, 12, s * 9]], INK);
  for (const [x, y] of [[-27, -17], [-28, 15]]) { for (let i = 0; i < 5; i++) dot(f, c, x + Math.cos(i * 1.257) * 3.4, y + Math.sin(i * 1.257) * 3.4, 2.3, pearl); dot(f, c, x, y, 1.6, GOLD); }
  f.shape(c, [[-31, -10], [-26, -11], [-25, 10], [-31, 9]], PLUM, 2.6);
  for (let i = 0; i < 4; i++) { const v = -7 + i * 4.6, w = ring && !calm() ? Math.sin(f.clock * 52 + i * 1.9) * ring : 0; if (snapped && i < 2) continue; f.line(c, [[-28, v], [24, v * 0.7 + w * 2, 84, -2.4 + i * 1.6]], "#fff8df", 1.7); }
  if (snapped) for (const [p, w] of [[[[-28, -7], [-22, -16, -20, -25], [-17, -35, -10, -29], [-6, -22, -13, -21]], 0], [[[84, -2], [66, -16, 58, -30], [50, -42, 44, -32]], 1]]) { f.line(c, p, INK, 4.4); f.line(c, p, "#fff8df", 2); }
};
const petal = (f, c, x, y, a, l, w, col, tip) => f.at(c, x, y, a, () => { f.shape(c, [[-w * 0.4, 0], [-w * 1.3, -l * 0.55, 0, -l], [w * 1.3, -l * 0.55, w * 0.4, 0]], col, 3.2); f.flat(c, [[-w * 0.5, -l * 0.6], [-w * 0.45, -l * 0.8, 0, -l + 2], [w * 0.7, -l * 0.7, w * 0.62, -l * 0.42], [w * 0.1, -l * 0.7, -w * 0.5, -l * 0.6]], tip); });
const benten = (o, ...n) => more(pose(...n), { lx: o[0], ly: o[1], la: o[2] });
const goddess = (f, c, S, slow) => f.at(c, S.head[0] + 2, S.head[1], S.r.torso * 0.35 + S.r.head, () => {
  c.scale(1.12, 1.12);
  const gleam = "#96496f", hair = PLUM, st = f.state, glad = st === "win", blink = st === "idle" && !calm() && (f.clock * 0.29) % 1 < 0.035, asleep = st === "defeat" && f.t > 0.4, s = slow(2, 1.4);
  // two loops of hair that hang like the handles of a vase
  const flat = 1 - 0.36 * clamp(-S.r.tilt / 1.45, 0, 1), loop = (p) => strand(f, c, spline(p.map(([x, y, w]) => [x * flat, y, w * flat]), 3), hair, [[-0.5, -0.05, gleam]]);
  loop([[14, -14, 4.6], [27, -21, 5], [36, -10 + s, 5], [31, 4 + s, 4.8], [15, 0, 4]]);
  loop([[-10, -15, 5.4], [-28, -23, 6.4], [-41, -8 + s, 6.6], [-35, 13 + s, 6.2], [-15, 8, 5]]);
  // bun, and the shrine gate on it
  f.at(c, 1, -42, 0, () => { f.shape(c, [[-9, 5], [-7.6, -13], [-3.6, -13], [-4.4, 5]], "#e8402f", 2.8); f.shape(c, [[4.4, 5], [3.6, -13], [7.6, -13], [9, 5]], "#e8402f", 2.8); f.shape(c, [[-11, -9], [11, -9], [11, -5.4], [-11, -5.4]], "#e8402f", 2.8); f.shape(c, [[-16, -20], [0, -16, 16, -20], [14, -13], [0, -10.6, -14, -13]], "#ff5a3c", 3); f.line(c, [[-14.6, -18.4], [0, -14.8, 14.6, -18.4]], PLUM, 2.6); });
  f.shape(c, [[-13, -19], [-18, -40, 1, -41], [19, -40, 14, -19]], f.cel(-14, 0, 14, 0, "#2b1026", hair, 0.36), 3.4); f.line(c, [[-6, -36], [4, -40, 10, -32]], gleam, 2.8);
  for (const y of [1, 7]) f.ball(c, 19, y, 2.2, y > 1 ? "#3fe0a0" : "#fff4e8", 1.8);
  f.shape(c, [[-6, 17], [-19, 14, -19, -5], [-17, -25, 3, -24], [19, -22, 17, -4], [14, 8, 6, 15]], f.cel(-20, 0, 14, 0, "#2b1026", hair, 0.4));
  f.shape(c, [[-7, -9], [3, -16, 13, -10], [16.5, -3], [15.6, 5], [12.4, 12.6, 7.4, 15], [-1, 13.5, -6, 6]], f.cel(-7, 0, 16, 0, "#e9b3a6", f.palette.skin, 0.3), 3.2);
  f.flat(c, [[-4, 5], [0, 3, 3.5, 5.4], [0, 8, -4, 5]], "#ffb0b0"); f.flat(c, [[12.5, 5.4], [14, 3.6, 15.6, 4.9], [14, 7.4, 12.5, 5.4]], "#ffb0b0");
  f.line(c, [[-4, -9], [0, -13.4, 6, -11.6]], "#6d2f52", 2); f.line(c, [[11, -11.4], [14, -12.6, 16.4, -9]], "#6d2f52", 1.8);
  if (glad || blink || asleep || st === "hit") { const d = glad ? -4.6 : st === "hit" ? 0 : 3.6; if (st === "hit") { f.line(c, [[-2.6, -4.4], [4.6, -1.4], [-2, 1.4]], INK, 2.4); f.line(c, [[16, -4.4], [10.6, -1.4], [16, 1]], INK, 2.2); } else { f.line(c, [[-4, -1], [1.6, -1 + d, 6.6, -1]], INK, 2.6); f.line(c, [[10.6, -1], [13, -1 + d, 16, -1.6]], INK, 2.3); } if (d > 0) { f.line(c, [[-3.4, -0.6], [-5.4, 1]], INK, 1.7); } }
  else {
    // half closed: amused, and not in a hurry
    f.flat(c, [[-4.4, -1.4], [0, -6, 3, -5], [6.6, -4, 7, -0.6], [5, 3.2, 1.4, 3.2], [-2.4, 2.8, -4.4, -1.4]], "#ffffff"); f.flat(c, [[10.4, -0.8], [11, -4.6, 13.4, -4.8], [15.6, -4.4, 16.2, -1.2], [15.6, 2.2, 13.2, 2.6], [11, 2.4, 10.4, -0.8]], "#ffffff");
    dot(f, c, 2.6, -0.8, 3.2, "#1f9d74"); dot(f, c, 13.6, -0.8, 2.4, "#1f9d74"); dot(f, c, 2.8, -0.8, 1.6, INK); dot(f, c, 13.8, -0.8, 1.3, INK); dot(f, c, 3.9, -1.7, 1, "#fff"); dot(f, c, 14.4, -1.6, 0.8, "#fff");
    f.flat(c, [[-5, -1.6], [-1, -8.6, 3, -7.6], [7.4, -6.6, 7.6, -0.8], [5, -3.2, 1.8, -3.2], [-2, -3.2, -5, -1.6]], "#f0a3b2"); f.flat(c, [[10, -1], [10.6, -7, 13.6, -7], [16.4, -6.4, 16.8, -1.8], [15, -3.2, 13, -3.2], [11, -3.2, 10, -1]], "#f0a3b2");
    f.line(c, [[-7.4, -3.2], [-5, -1.6], [-2, -3.4, 1.8, -3.2], [5.4, -3, 7.6, -0.6]], INK, 2.3); f.line(c, [[10, -0.8], [11, -3.2, 13.2, -3.2], [15.4, -3.2, 17.6, -2.8]], INK, 2.1);
  }
  f.line(c, [[9.4, 2.6], [10.8, 5.6], [8.8, 6.1]], "#d99a88", 1.5); 
  if (st === "hit") f.ball(c, 8.6, 10.6, 2, "#a3203c", 1.4); else if (glad) { f.flat(c, [[3.6, 8.2], [8.6, 9.6, 13.6, 7.4], [12, 13.6, 8.4, 13.4], [5, 13, 3.6, 8.2]], "#b3203f"); f.flat(c, [[5.2, 8.8], [8.6, 9.9, 12.4, 8.3], [11.4, 10.4, 8.5, 10.7], [6.2, 10.7, 5.2, 8.8]], "#fff"); } else if (asleep) f.line(c, [[5, 10.6], [8.6, 11.6, 12, 10.2]], "#cf2f50", 2.4);
  else { f.flat(c, [[4, 8.8], [7.6, 8.4, 9.2, 9.2], [11, 8.2, 14, 7.4], [12.2, 12.8, 9, 12.8], [6, 12.6, 4, 8.8]], "#d63a58"); f.line(c, [[3, 7.8], [5, 10, 9, 10.5], [13, 10, 14.8, 6.4]], "#8c1838", 1.5); }
  // fringe swept to one side, a long lock before the ear
  f.shape(c, [[9, -16], [15.5, -13.5, 17.6, 0], [21, -13, 13, -21], [-4, -26, -12, -11], [-13, 4, -11, 12], [-13 + s, 22, -8 + s, 29], [-4, 22, -4, 12], [-6, 4, -4, -5], [1, -10, 9, -16]], f.cel(-12, 0, 12, 0, "#2b1026", hair, 0.36), 3); f.line(c, [[-10, -13], [-3, -22, 7, -20]], gleam, 2.6);
  if (f.mode === "ink") for (let i = 0; i < 3; i++) f.at(c, 8, -9.6, i * 2.09, () => f.flat(c, [[0, 0], [-2, -2.4, 0, -4.4], [2, -2.4, 0, 0]], "#1fae7f"));
  // diadem: lotus leaves of gold, a jade in the middle
  f.shape(c, [[-15, -14], [-19, -24], [-10, -22], [-8, -30], [-1, -25], [6, -34], [11, -25], [18, -28], [16, -21], [22, -20], [18, -12], [4, -21, -15, -14]], f.cel(0, -33, 0, -13, "#fff0b8", "#f0ae3a", 0.55), 3.2);
  f.shape(c, [[5.6, -29], [9.6, -23], [5.6, -17.6], [1.6, -23]], "#3fe0a0", 2.6); f.flat(c, [[5.6, -27], [5.6, -19.6], [3.2, -23]], "#c4ffe2"); for (const [x, y] of [[-9, -19.6], [15, -20]]) dot(f, c, x, y, 2, "#e8402f");
  for (const [x, n] of [[-13, 4]]) for (let k = 1; k <= n; k++) { const X = x + s * k * 0.4, Y = -11 + k * 5.4; dot(f, c, X, Y, 2.9, INK); dot(f, c, X, Y, 2, k === n ? "#3fe0a0" : "#fff4e8"); }
});

defineFoe({
  id: "benten", level: "n1", temper: "steady", name: "弁天", sub: "BENZAITEN · THE LADY OF MUSIC", call: "HER", size: 1.14,
  intro: "Water, words and music all flow from her. Yours merely drip. She will gladly play while you think, but the snake turns the pages.",
  colors: { foe: "#4be3a0", deep: "#12694f", glow: "#ffe3ea", slab: "#14594b", under: "#2b1026", name: "#e2ffee" },
  palette: { robe: "#35c98f", trim: "#ffd05c", skin: "#fde8d8", helm: "#4d1c3c", crest: "#ff9fb8", cloth: "#ffc9d6" },
  crest: [
    { fill: "none", stroke: "#ff9fb8", "stroke-width": "7", d: "M4 48Q-8-12 50-16 108-12 96 48" },
    { fill: "#c22f24", stroke: "#140d1c", "stroke-width": "2.2", d: "M35 14 38-14H45L43 14ZM65 14 62-14H55L57 14Z" },
    { fill: "#e8402f", stroke: "#140d1c", "stroke-width": "2.2", d: "M30-9H70V-2H30Z" },
    { fill: "#ff5a3c", stroke: "#140d1c", "stroke-width": "2.4", d: "M20-24Q50-18 80-24L77-14Q50-9 23-14Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "15", d: "M28 20Q4 6-1 24-2 44 20 42M72 20Q96 6 101 24 102 44 80 42" },
    { fill: "none", stroke: "#7a3560", "stroke-width": "10", d: "M28 20Q4 6-1 24-2 44 20 42M72 20Q96 6 101 24 102 44 80 42" },
    { fill: "#4d1c3c", stroke: "#140d1c", "stroke-width": "2.4", d: "M50 0Q70 0 70 14 86 24 84 50L79 82 50 98 21 82 16 50Q14 24 30 14 30 0 50 0Z" },
    { fill: "#fde8d8", d: "M50 26Q75 26 76 48 74 70 50 88 26 70 24 48 25 26 50 26Z" },
    { fill: "#f3bdae", d: "M24 48Q25 34 34 30 29 46 34 60 40 76 50 88 26 70 24 48Z" },
    { fill: "#4d1c3c", d: "M64 20Q44 40 23 60 13 38 28 22 44 12 64 20ZM62 20Q76 32 78 56 87 38 76 24 68 16 62 20Z" },
    { fill: "#1fae7f", d: "M54 40Q50 35 54 30 58 35 54 40 60 38 63 42 58 45 54 40 50 45 45 42 48 38 54 40Z" },
    { fill: "#ffffff", d: "M29 53Q32 45 39 45.5 47 47 47 54 43 60 38 60 32 60 29 53ZM71 53Q68 45 61 45.5 53 47 53 54 57 60 62 60 68 60 71 53Z" },
    { fill: "#1f9d74", d: "M39 47.5A5.2 5.2 0 1 0 39 58 5.2 5.2 0 1 0 39 47.5ZM61 47.5A5.2 5.2 0 1 0 61 58 5.2 5.2 0 1 0 61 47.5Z" },
    { fill: "#140d1c", d: "M39 50A2.7 2.7 0 1 0 39 55.4 2.7 2.7 0 1 0 39 50ZM61 50A2.7 2.7 0 1 0 61 55.4 2.7 2.7 0 1 0 61 50Z" },
    { fill: "#f0a3b2", d: "M27 51Q32 41 40 42 48 43 49 53 44 49 38 49 32 48 27 51ZM73 51Q68 41 60 42 52 43 51 53 56 49 62 49 68 48 73 51Z" },
    { fill: "none", stroke: "#140d1c", "stroke-width": "2.8", d: "M23 48 27.5 51.5Q32 48 38 48.5 45 49 49 53.5M77 48 72.5 51.5Q68 48 62 48.5 55 49 51 53.5" },
    { fill: "#ffa9b0", d: "M27 62Q32 58 37 62 33 67 27 62ZM73 62Q68 58 63 62 67 67 73 62Z" },
    { fill: "#d63a58", stroke: "#8c1838", "stroke-width": "1.6", d: "M37 68Q44 71 50 72 56 71 63 68 58 80 50 80 42 80 37 68Z" },
    { fill: "#ffd05c", stroke: "#140d1c", "stroke-width": "2.4", d: "M22 31 17 11 33 18 38 4 50 13 62 4 67 18 83 11 78 31Q50 19 22 31Z" },
    { fill: "#3fe0a0", stroke: "#140d1c", "stroke-width": "2", d: "M50 5 58 17 50 29 42 17Z" },
  ],
  build: { leg: [30, 30], arm: [28, 29], spine: 42, neck: 14, chains: [], gap: 212, size: 1, hop: 10, drop: [104, -5, 0.04] },
  poses: {
    idle:   benten([22, -70, -0.74],  -10, -74, -0.03, 0.05, 2, -48, -1.0, 24, 0, -40, 0, 0, 0),
    coil:   benten([10, -78, -1.12],  -20, -70, -0.16, 0.14, -50, -122, -2.3, 24, 0, -48, 0, 0, 0),
    dash:   benten([18, -80, -0.62],  0, -74, 0.14, 0, -34, -142, -1.7, 32, 0, -44, 0, 0, 0),
    strike: benten([22, -82, -0.1],   4, -70, 0.14, -0.04, 34, -40, 1.0, 38, 0, -46, 0, 0, 0),
    follow: benten([24, -80, -0.05],  6, -69, 0.17, -0.06, 42, -34, 0.7, 38, 0, -46, 0, 0, 0),
    hit:    benten([4, -82, -1.0],    -20, -72, -0.32, -0.2, -76, -124, -2.6, 24, 0, -48, 0, 0, 0),
    win:    benten([20, -70, -0.72],  -10, -76, -0.06, -0.08, 22, -101, -1.5, 24, 0, -40, 0, 0, 0),
    fall:   benten([20, -78, -1.16],  8, -66, 0, -0.08, 24, -70, -1.2, 30, 0, 4, 0, 0, 0),
  },
  draw(c, S) {
    const { r, P, B, spine } = S, K = POSES.benten, v = (k) => num(r[k], K.idle[k]), now = calm() ? 0 : this.clock, over = this.state === "defeat", atk = this.state === "attack" ? this.t : 0, lie = clamp(-r.tilt / 1.45, 0, 1), skin = P.skin;
    const go = atk ? clamp(Math.min((atk - 0.08) / 0.12, (0.72 - atk) / 0.2), 0, 1) : 0, slow = (k, a) => (calm() ? 0 : Math.sin(now * 0.95 + k) * a);
    const L = [v("lx"), v("ly") + slow(1, 1.2) * (1 - lie), v("la")], lute = (u, w) => { const p = turn([u, w], L[2]); return [L[0] + p[0], L[1] + p[1]]; };
    /* the ground's own frame: scarf, lotus and snake do not turn with her when she falls */
    const upright = (draw) => this.at(c, 0, 0, -r.tilt, draw), floor = -r.lift, up = (p) => turn(p, r.tilt);
    const drape = (list) => list.map(([p, q, w], i) => { const u = up(p); return [lerp(u[0], q[0], lie) + slow(i * 0.9, 3) * (1 - lie), lerp(u[1], q[1] + floor, lie) + slow(i * 1.1 + 2, 3.4) * (1 - lie), w]; });
    const nk = spine(0, B.spine), lag = -go * 22 - r.torso * 24;
    // the great loop of her scarf
    upright(() => tenne(this, c, drape([[[r.hx + 60, r.hy + 34], [-6, -8], 1], [[r.hx + 56, r.hy + 4], [-30, -14], 6], [[nk[0] + 60, nk[1] - 8], [-70, -52], 2.4], [[nk[0] + 48 + lag * 0.5, nk[1] - 58], [-112, -58], 7.6], [[nk[0] + 2 + lag, nk[1] - 84], [-146, -42], 2.4], [[nk[0] - 50 + lag, nk[1] - 64], [-172, -10], 8], [[nk[0] - 66 + lag * 0.8, nk[1] - 14], [-186, -6], 2.4], [[nk[0] - 50, nk[1] + 26], [-198, -6], 6], [[nk[0] - 24, nk[1] + 30], [-206, -5], 2]])));
    // lotus, the petals behind
    const bx = lerp((r.fx + r.bx) / 2, 26, lie), base = (draw) => upright(() => this.at(c, bx, floor, 0, draw)), op = slow(3, 0.04) + lie * 0.22;
    base(() => { this.shape(c, [[-62, -3], [-50, -12, 0, -12], [50, -12, 62, -3], [50, 2, 0, 2], [-50, 2, -62, -3]], this.cel(-60, 0, 60, 0, MOSS, JADE, 0.5), 3.6); for (const [x, a] of [[-30, -0.86], [30, 0.86], [-20, -0.42], [20, 0.42], [0, 0]]) petal(this, c, x, -4, a * (1 + op), 36, 14, ROSE, "#ffa9bf"); });
    // far arm goes to the neck of the lute
    const frets = this.holds() || lie < 1 ? lute(56 + slow(5, 3), 3) : lute(56, 3);
    const far = this.arm(c, S, 11, frets, 8, 4.4, MOSS, skin, 1);
    const g = [Math.sin(r.tilt), Math.cos(r.tilt)], hang = (p, d, s) => [p[0] + g[0] * d + g[1] * s, p[1] + g[1] * d - g[0] * s];
    { const w = lerp2(far.el, far.h, 0.7), q = 30 * (1 - lie * 0.6); this.shape(c, [far.sh, w, [...hang(w, q * 0.6, 6), ...hang(w, q, -2 - go * 8)], [...hang(far.el, q + 10, -4), ...hang(far.el, q * 0.8, -12)], hang(far.sh, 14, -4)], MOSS); this.line(c, [hang(w, 1, -1), [...hang(w, q * 0.6, 4), ...hang(w, q - 1, -4 - go * 8)]], GOLD, 2.8); }
    /* robes: a pearl pink skirt, over it the jade coat, open and blown back */
    this.at(c, r.hx, r.hy, 0, () => {
      const C = Math.cos(r.tilt), Z = Math.sin(r.tilt), f = r.fx - r.hx + 6, b = r.bx - r.hx - 6, y = -r.hy - 12 * (1 - lie), s = Math.sin(r.torso), k = Math.cos(r.torso), top = (x, u) => [x * k + s * u, x * s - k * u];
      const low = (u, d) => { const X = lerp(b, f, u) + (0.5 - u) * d * 0.45, Y = y - d + Math.sin(u * 3.14) * 3; return [X, C > 0.25 ? Math.min(Y, (-1 - r.lift - (X + r.hx) * Z) / C - r.hy - d * 0.5) : Y]; };      // never below the ground while she falls
      const keep = (n) => n.map((q, i) => (i % 2 && C > 0.25 ? Math.min(q, (-2 - r.lift - (n[i - 1] + r.hx) * Z) / C - r.hy) : q));
      this.shape(c, [top(-11, 22), [b * 0.3, y * 0.4, ...low(0.1, 6)], [(b + f) / 2, y + 3, ...low(1, 6)], [f * 0.66, y * 0.3, ...top(12, 22)]], this.cel(-28, 0, 26, 0, ROSE, PINK, 0.42));
      for (const [u, x] of [[0.3, -5], [0.48, -1], [0.66, 4], [0.84, 8]]) this.line(c, [top(x, 8), [lerp(x, lerp(b, f, u), 0.45), y * 0.5, ...low(u, 10)]], ROSE, 2);
      this.line(c, [low(0.1, 12), [...low(0.5, 11), ...low(0.985, 12)]], GOLD, 2.6);
      const blow = -go * 14 + slow(2, 3), tail = [lerp(b - 34 + blow, b + 10, lie), y + 4 - lie * 6];
      this.shape(c, [top(-13, 24), [b * 0.5, y * 0.18, b * (1 - lie * 0.4) - (6 - blow * 0.5) * (1 - lie), y * 0.62], keep([lerp(b - 12 + blow, b + 6, lie), y * 0.9, ...tail]), keep([b * 0.8, y + 8 - lie * 10, b * 0.2, y - 4]), [lerp(b, f, 0.42), y * 0.5, ...top(3, 14)], top(2, 24)], this.cel(-44, 0, 0, 0, MOSS, JADE, 0.5));
      this.shape(c, [top(8, 24), [f * 0.9, y * 0.34, f + 7, y - 14], [f - 2, y - 5, f - 7, y - 6], [f * 0.72, y * 0.46, ...top(7, 10)]], JADE, 3.6);
      this.line(c, [keep([tail[0] + 4, tail[1] - 3]), keep([b * 0.72, y + 1, b * 0.22 + 2, y - 8]), [lerp(b, f, 0.4), y * 0.5, ...top(1, 14)]], GOLD, 3);
      if (this.mode === "ink" && lie < 0.15) for (const [m, n] of [[0.34, 0.86], [0.62, 0.84], [0.86, 0.88], [0.5, 0.68], [0.76, 0.7]]) { const X = lerp(b * 0.24, b - 12 + blow, m), Y = y * n - 3; this.line(c, [[X - 6, Y], [X, Y - 9, X + 6, Y]], "#8df0c4", 2); this.line(c, [[X - 2.6, Y], [X, Y - 4, X + 2.6, Y]], "#8df0c4", 1.6); }       // waves in the weave
    });
    // lotus, the petals before
    base(() => { for (const [x, a, l, w] of [[-34, -1.22, 40, 13], [34, 1.22, 40, 13], [-26, -0.82, 37, 15], [26, 0.82, 37, 15], [-14, -0.4, 31, 16], [14, 0.4, 31, 16], [0, 0, 27, 17]]) petal(this, c, x, 0, a * (1 + op * 0.4), l, w, PINK, "#fff4f3");
      this.shape(c, [[-46, 2], [-42, -5, -30, -3], [-20, -8, -10, -4], [0, -8, 10, -4], [20, -8, 30, -3], [42, -5, 46, 2]], JADE, 3.2); });
    // bodice, collar, high sash
    this.at(c, r.hx, r.hy, r.torso, () => {
      this.shape(c, [[-13, -14], [-18, -28, -15, -38], [0, -46, 14, -38], [18, -26, 13, -14]], this.cel(-16, 0, 16, 0, MOSS, JADE, 0.42));
      this.flat(c, [[0, -44], [12, -39], [7, -28]], skin); this.line(c, [[-3, -45], [4, -32], [8, -24]], PINK, 5.4); this.line(c, [[13, -39], [8, -29], [-3, -19]], PINK, 5.4); this.line(c, [[14.6, -36], [9, -26], [0, -17]], GOLD, 2);
      this.shape(c, [[-14, -24], [14, -24], [13, -12], [-13, -12]], this.cel(-14, 0, 14, 0, "#cf6a8c", "#ff9fb8", 0.42), 3.2); this.line(c, [[-13, -18], [13, -18]], GOLD, 2.4);
    });
    goddess(this, c, S, slow);
    /* the snake: round the neck of the lute, and off it when there is music to deliver */
    const leap = atk ? clamp(Math.min((atk - 0.17) / 0.06, (0.6 - atk) / 0.14), 0, 1) : 0, z = wave(this, 1.7), z2 = wave(this, 1.7, 1.2), dead = over && this.t > 0.5;
    const at = (u, w, q) => [...up(lute(u, w)), q], home = [at(24, 38 + z * 2, 0.8), at(33, 25, 3), at(43, 10, 4.6), at(51, -10, 5), at(58, -8, 5), at(62, 8, 5), at(69, 11, 5), at(75, -8, 5), at(84, -12, 5), at(94, 2 + z * 3, 5), at(103, 14 + z2 * 4, 4.6)];
    const rest = [[-2, -40, 0.8], [6, -44, 3], [16, -41, 4.6], [24, -33, 5], [32, -34, 5], [42, -40, 5], [53, -35, 5], [58, -22, 5], [59, -10, 5], [68, -5, 5], [79, -7, 4.6]].map(([x, y, w]) => [x, y + floor, w]);
    const slip = over ? clamp((this.t - 0.3) / 0.5, 0, 1) : 0, path = home.map((p, i) => [lerp(p[0], rest[i][0], slip), lerp(p[1], rest[i][1], slip * slip), p[2]]), coil = spline(path);
    if (!slip) upright(() => strand(this, c, coil, MILK, scales, 3.2));
    this.at(c, L[0], L[1], L[2], () => greatLute(this, c, atk > 0.19 && atk < 0.6 ? 2.6 : this.state === "idle" ? Math.max(0, Math.sin(now * 2.6)) * 0.8 : this.state === "win" ? 0.8 : 0, over && this.t > 0.16));
    if (!slip && this.mode !== "rim") upright(() => { for (const [a, b] of [[8, 16], [24, 32]]) strand(this, c, coil.slice(a, b), MILK, scales, 3.2); });
    const snout = path[10], before = path[9], face = slip ? 0.02 : clamp(Math.atan2(snout[1] - before[1], snout[0] - before[0]), -0.5, 0.35) * 0.6;
    if (!slip && !leap) upright(() => { strand(this, c, coil.slice(41), MILK, scales, 3.2); snakeHead(this, c, snout[0] + 6, snout[1], face + z * 0.06, 1.1, this.state === "hit" ? 0.6 : 0, false); });
    // fingers of the far hand on the strings
    if (lie < 0.9) this.at(c, far.h[0], far.h[1], L[2], () => { this.ball(c, 0, 4, 5, skin, 3); if (this.mode !== "rim") for (const x of [-4.6, -0.4, 3.8]) this.shape(c, [[x - 1.7, 4], [x - 1.8, -5], [x, -7, x + 1.8, -5], [x + 1.7, 4]], skin, 2.2); });
    // near arm: plectrum, hand, and a sleeve like a waterfall
    if (this.holds()) this.weapon(c, r.wx, r.wy + (this.state === "idle" ? wave(this, 2.6) * 2 : 0), r.wa);
    const near = this.arm(c, S, -10, [r.wx, r.wy + (this.state === "idle" ? wave(this, 2.6) * 2 : 0)], 9, 4.8, JADE, skin, r.wx < -20 ? -1 : 1);
    { const w = lerp2(near.el, near.h, 0.62), q = 46 * (1 - lie * 0.7), k = r.wx < -20 ? 4 : -1, sw = slow(4, 3) - go * 10;
      const low = hang(w, q, k * 4 - 6 + sw), back = hang(near.el, q * 0.92, -18 + sw * 1.3);
      this.shape(c, [near.sh, w, [...hang(w, q * 0.5, 8), ...low], [...hang(lerp2(near.el, w, 0.5), q + 9, -8 + sw), ...back], [...hang(near.el, q * 0.4, -16), ...hang(near.sh, 8, -8)]], JADE);
      this.flat(c, [hang(w, 3, -1), [...hang(w, q * 0.5, 6), ...hang(low, -2, -1)], [...hang(lerp2(near.el, w, 0.5), q + 5, -8 + sw), ...hang(back, -2, 2)], [...hang(near.el, q * 0.5, -4), ...hang(near.el, 5, 0)]], PINK);
      this.flat(c, [hang(w, 8, -3), [...hang(w, q * 0.5, 1), ...hang(low, -3, -4)], hang(back, -3, 5), [...hang(near.el, q * 0.6, 0), ...hang(near.el, 12, 2)]], ROSE);
      this.line(c, [hang(w, 2, 0), [...hang(w, q * 0.5, 7), ...hang(low, -1, 0)], [...hang(lerp2(near.el, w, 0.5), q + 7, -8 + sw), ...hang(back, -1, 0)]], GOLD, 2.8);
      this.limb(c, near.sh, near.el, 9.6, 9, JADE, 1.04); this.limb(c, near.el, w, 8.6, 7.6, JADE, 1.02); this.line(c, [hang(w, -7, 0), hang(w, 7, 0)], GOLD, 3); }
    this.handOn(c, near.h, skin, 5.2);
    if (lie < 0.4) upright(() => { const e = up(near.el), q = go * 24; tenne(this, c, [[e[0] + 8, e[1] - 6, 4], [e[0] - 6, e[1] + 4, 6.4], [e[0] - 26 - q * 0.4, e[1] + 22 + slow(1, 2), 2.4], [-70 - q * 0.6 + slow(2, 3), -44 + slow(2, 2), 7], [-88 - q + slow(3, 4), -22, 2.4], [-112 - q + slow(3.6, 4), -26 + slow(4, 4), 7], [-122 - q + slow(4.2, 5), -50 + slow(5, 5), 1.4]]); });
    if (slip) upright(() => { strand(this, c, coil, MILK, scales, 3.2); snakeHead(this, c, snout[0] + 6, snout[1], face, 1.1, 0.3 * slip, dead); });
    /* the stroke: strings turn to staves, sound to water, and the snake goes first */
    if (leap > 0) {
      const p0 = lute(8, 0), p1 = lute(84, 0), end = B.gap - 14, fade = clamp((0.6 - atk) / 0.2, 0, 1), run = calm() ? 1 : easeOut(clamp((atk - 0.17) / 0.06, 0, 1)), X = (u) => lerp(p1[0] - 6, end, u * run), t = this.t * 16;
      const Y = (u, w) => lerp(p1[1], -76, u) + Math.sin(u * 7 - t) * 13 * u * (1 - u * 0.4) + w * lerp(3, 33, u) * fade;
      if (fade > 0.05) {
        const row = (w, q, a = 0, b = 1) => Array.from({ length: 7 }, (_, i) => { const u = lerp(a, b, i / 6); return [X(u), Y(u, w), q * lerp(0.35, 1, u) * fade]; });
        const T = [0, 1].map((k) => row(k ? 1.05 : -1.05, 1).map((p) => p.slice(0, 2)));
        const claws = [[0, -1.2, -0.5], [0, -0.35, -0.15], [0, 0.45, 0.2], [0, 1.15, 0.55]].map(([, w, a]) => [X(1), Y(1, w), a]);
        this.shape(c, [...T[0], [X(1) + 24, Y(1, -1.3), X(1) + 26, Y(1, 0)], [X(1) + 22, Y(1, 1.2), X(1), Y(1, 1.05)], ...T[1].slice().reverse()], "#2fc7a4", 4);
        this.flat(c, [...row(-0.2, 1).map((p) => p.slice(0, 2)), ...T[1].slice().reverse()], "#138a86");
        for (const [x, y, a] of claws) this.at(c, x + 14 * run, y, a, () => { c.scale(fade, fade); this.shape(c, [[-12, -8], [6, -15, 17, -4], [21, 5, 11, 10], [14, 2, 7, 0], [3, 8, -5, 7], [0, 0, -12, 2]], "#ffffff", 3); });
        for (const [w, col] of [[-0.78, GOLD], [-0.27, "#ffffff"], [0.25, PINK], [0.76, "#ffffff"]]) strand(this, c, spline(row(w, 3.2), 3), col, [], 2.8);
        for (const [x, y, q] of [[18, -52, 4.4], [34, -22, 3.4], [30, 34, 4], [8, 48, 3.2]]) this.ball(c, X(1) + x * run, Y(1, 0) + y, q * fade, "#d9fff1", 2.4);
      }
      const n = 7, S1 = Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [lerp(p1[0] - 18, X(1) + 2, u * leap), lerp(p1[1] - 8, Y(1, -0.1), u) + Math.sin(u * 9 - t) * 15 * Math.sin(u * 3), lerp(1.4, 6.4, Math.min(1, u * 2.5))]; });
      strand(this, c, spline(S1), MILK, scales, 3.4); const q = S1[n - 1]; snakeHead(this, c, q[0] + 7, q[1], 0.05, 1.5, 0.9, false);
    }
    // laughter needs a tune
    if (this.state === "win" && this.mode === "ink") for (const k of [0, 0.5]) { const e = calm() ? 0.4 : (now * 0.45 + k) % 1, x = lute(96, 0)[0] + 8 + Math.sin(e * 6 + k * 9) * 6, y = lute(96, 0)[1] - 8 - e * 34; c.globalAlpha = this.alpha * Math.sin(e * Math.PI); dot(this, c, x, y, 5.6, INK); dot(this, c, x, y, 3.6, GOLD); this.line(c, [[x + 4.4, y], [x + 4.4, y - 17], [x + 13, y - 10]], INK, 2.8); c.globalAlpha = this.alpha; }
  },
  /* the plectrum, broad as a ginkgo leaf */
  weapon(c, x, y, a) {
    this.at(c, x, y, a, () => {
      this.shape(c, [[-9, -3], [8, -3.4], [20, -6, 32, -19], [39, 0, 32, 19], [20, 6, 8, 3.4], [-9, 3]], this.cel(0, -10, 0, 10, "#fffdf2", "#e3cfc4", 0.55), 3.4);
      this.flat(c, [[26, -14], [32, -17.4], [37.6, 0, 32, 17.4], [26, 14], [30, 0, 26, -14]], "#ff9fb8"); this.line(c, [[26, -14], [30, 0, 26, 14]], GOLD, 2); dot(this, c, 17, 0, 2.6, "#35c98f");
    });
  },
});
}
