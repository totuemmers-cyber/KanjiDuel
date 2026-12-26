/* Kanji Duel — more N2 enemies: Hannya, Gaikotsu, Kamaitachi, Gama. The place: a burning castle at night. */
"use strict";
{
  /* poses may carry more numbers than the usual ones; they are blended the same way
     oa: angle of what the other hand holds · spin: turn round the own middle · sq: squash */
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });
  const lerp = (a, b, e) => a + (b - a) * e;
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  const out = (f) => f.state === "defeat" && f.t > 0.6;            // eyes closed, flames gone
  const curve = (p0, p1, p2, p3, n) => Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    return [0, 1].map((j) => p0[j] * k[0] + p1[j] * k[1] + p2[j] * k[2] + p3[j] * k[3]);
  });
  const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [p[0], p[1], (p[0] + l[j + 2][0]) / 2, (p[1] + l[j + 2][1]) / 2]));
  const low = (S, by) => ({ ...S, B: { ...S.B, spine: S.B.spine - by } });      // the same figure with its shoulders set lower
  /* a bent tube along points with a half width for each; shade: colour of the side to the right of its direction */
  const tube = (f, c, pts, ws, fill, shade, ink = 4, from = 0.1) => {
    const n = pts.length, side = (k) => pts.map((p, j) => {
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [p[0] - (b[1] - a[1]) / d * ws[j] * k, p[1] + (b[0] - a[0]) / d * ws[j] * k];
    });
    const L = side(1), R = side(-1).reverse(), M = side(from);
    f.shape(c, [L[0], ...soft(L), R[0], ...soft(R)], fill, ink);
    if (shade) f.flat(c, [M[0], ...soft(M), R[0], ...soft(R)], shade);
  };

  /* ===== Hannya: horned mask, long wild hair, scale-patterned robe, two daggers ===== */
  const dagger = (f, c, x, y, a) => f.at(c, x, y, a, () => {
    f.shape(c, [[7, -4], [30, -5, 58, -15], [48, 3, 28, 5.5], [16, 6, 7, 4.4]], f.cel(0, -8, 0, 7, "#a9b4d4", "#f4f7ff", 0.5), 3.4);
    f.shape(c, [[-15, -3.4], [7, -3.4], [7, 3.4], [-15, 3.4]], "#2a1230", 3.4);
    if (f.mode === "ink") for (let i = -11; i < 5; i += 5) f.line(c, [[i, -2.4], [i + 3, 2.4]], "#e0457a", 1.6);
    f.shape(c, [[5, -6.5], [9, -6.5], [9, 6.5], [5, 6.5]], f.palette.trim, 3);
  });
  defineFoe({
    id: "hannya", level: "n2", temper: "quick", name: "般若", sub: "HANNYA · THE JEALOUS SPIRIT", call: "HER", size: 1.06,
    intro: "Jealousy grew her these horns, and the castle burns for a grudge nobody else remembers. She remembers everything. Better make sure that you do, too.",
    colors: { foe: "#e8447c", deep: "#7c1442", glow: "#ffd0dc", slab: "#6d0f36", under: "#d8a640", name: "#fff3dc" },
    palette: { robe: "#a81f45", trim: "#e9b64a", skin: "#f3e6cc", helm: "#1c1230", crest: "#f0c45a", cloth: "#1c1230" },
    crest: [
      { fill: "#1a1030", d: "M50 6Q22 6 18 38L6 92 26 82 30 98H70L74 82 94 92 82 38Q78 6 50 6Z" },
      { fill: "#e9b64a", d: "M34 30Q14 12 22-16 30 4 47 22ZM66 30Q86 12 78-16 70 4 53 22Z" },
      { fill: "#f7ecd2", d: "M25 38Q30 20 50 24 70 20 75 38L73 60Q66 86 50 90 34 86 27 60Z" },
      { fill: "#c9a77c", d: "M50 24Q70 20 75 38L73 60Q66 86 50 90Z", opacity: ".6" },
      { fill: "#1a1030", d: "M26 36 48 47 46 54 27 46ZM74 36 52 47 54 54 73 46Z" },
      { fill: "#ffc22e", d: "M29 47 46 53Q42 60 34 58ZM71 47 54 53Q58 60 66 58Z" },
      { fill: "#1a1030", d: "M37 51H42V57H37ZM58 51H63V57H58Z" },
      { fill: "#8e0f33", d: "M27 62Q50 74 73 62 71 84 50 84 29 84 27 62Z" },
      { fill: "#ffd25e", d: "M31 65 40 69 37 80ZM69 65 60 69 63 80ZM43 70H57V75H43Z" },
    ],
    build: { leg: [33, 33], arm: [26, 27], spine: 46, neck: 19, chains: [[1.46, -6, 10, 10, 0.55], [1.4, -10, 9, 10, 0.85], [1.12, -8, 9, 9, 0.3]], gap: 96, size: 1, hop: 16, drop: [40, -52, 1.75] },
    poses: {
      idle:   more({ oa: -2.45 }, -10, -56, 0.32, -0.12, 42, -74, -0.45, 30, 0, -34, 0, -34, -116),
      coil:   more({ oa: -3.5 }, -20, -44, 0.5, -0.2, 4, -108, -2.5, 30, 0, -46, 0, -36, -60),
      dash:   more({ oa: -3.3 }, 14, -50, 0.95, -0.55, 6, -96, -2.9, 48, -10, -54, -12, -20, -74),
      strike: more({ oa: 0.45 }, 12, -45, 0.62, -0.35, 74, -74, -0.02, 54, 0, -54, 0, 62, -58),
      follow: more({ oa: 0.6 }, 13, -42, 0.78, -0.4, 66, -48, 0.62, 55, 0, -56, 0, 46, -42),
      hit:    more({ oa: -2.2 }, -16, -52, -0.42, -0.25, 24, -104, -1.7, 32, -5, -40, 0, -46, -98),
      win:    more({ oa: -2.0 }, -2, -64, -0.06, -0.12, 38, -118, -1.1, 18, 0, -22, 0, -46, -112),
      fall:   more({ oa: -2.2 }, 0, -60, 0.02, -0.1, 24, -84, 0, 12, -4, 2, 0, 24, -124),
    },
    draw(c, S) {
      const { r, P } = S, dim = hexTint(P.robe, -0.38), gold = P.trim, hair = "#24163c", down = fallen(this, r);
      const dn = [Math.sin(r.tilt), Math.cos(r.tilt)], lag = clamp((this.cloth[1][3].vx || 0) * 0.012, -13, 13);
      // scale triangles on any four-cornered cloth: q(u, v) gives a point, u along the hem, v up from it
      const scales = (q, nu, nv, dv, col) => {
        if (this.mode !== "ink") return;
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const o = (j % 2) * 0.5, u0 = (i + o) / (nu + 0.5), u1 = (i + o + 1) / (nu + 0.5), v = 0.03 + j * dv;
          this.flat(c, [q(u0, v), q(u1, v), q((u0 + u1) / 2, v + dv)], col);
        }
      };
      this.ribbon(c, S, 0, 26, 7, hair, "#120a22", true);
      this.ribbon(c, S, 1, 24, 6, hexTint(hair, 0.1), "#160d28", true);
      // hanging sleeve: a bag of cloth below the forearm
      const sleeve = (arm, col, dark, tri) => {
        const long = lerp(37, 7, down), { el, h } = arm, wr = [lerp(h[0], el[0], 0.16), lerp(h[1], el[1], 0.16)], up = [lerp(arm.sh[0], el[0], 0.45), lerp(arm.sh[1], el[1], 0.45)];
        const A = [wr[0] + dn[0] * long + lag, wr[1] + dn[1] * long], B = [el[0] + dn[0] * long * 0.95 + lag * 1.2 - 5, el[1] + dn[1] * long * 0.95];
        const flatArm = Math.abs(wr[0] - el[0]) * dn[1] < 13 && !down ? 13 * (wr[0] < el[0] ? -1 : 1) : 0; A[0] += flatArm;
        this.shape(c, [up, [el[0], el[1] - 6, wr[0], wr[1] - 5], A, [(A[0] + B[0]) / 2 + dn[0] * 5, (A[1] + B[1]) / 2 + dn[1] * 5, B[0], B[1]]], col);
        const q = (u, v) => { const lo = [lerp(B[0], A[0], u), lerp(B[1], A[1], u)], hi = [lerp(el[0], wr[0], u), lerp(el[1], wr[1], u)]; return [lerp(lo[0], hi[0], v), lerp(lo[1], hi[1], v)]; };
        this.flat(c, [q(0, 0), q(0.4, 0), q(0.4, 0.8), q(0, 0.8)], dark);
        scales(q, 3, 2, 0.24, tri);
      };
      const far = this.arm(c, S, -9, [r.ox, r.oy], 9, 5, dim, tint(P.skin, -0.35));
      if (this.holds()) dagger(this, c, far.h[0], far.h[1], r.oa);
      sleeve(far, dim, tint(P.robe, -0.55), tint(gold, -0.4));
      this.handOn(c, far.h, tint(P.skin, -0.25), 5);
      // robe: the back half first, then the front half that folds over it
      const cs = Math.cos(r.torso), sn = Math.sin(r.torso), w = (x, y) => [r.hx + cs * x - sn * y, r.hy + sn * x + cs * y];
      const trail = lerp(22, 5, down) + clamp(-lag, 0, 10), foot = (fx, fy, col) => {
        this.shape(c, [[fx - 8, fy - 9], [fx - 8, fy], [fx + 15, fy], [fx + 15, fy - 5, fx + 5, fy - 10]], col, 3.6);
        this.line(c, [[fx - 8, fy - 0.5], [fx + 15, fy - 0.5]], "#c22a50", 2.6); };
      foot(r.bx, r.by, "#cfc0a8"); foot(r.fx, r.fy, "#fbf3e2");
      const bl = w(-13, -5), br = w(10, -2), hb = [r.bx - trail, r.by - 2], hm = [lerp(r.bx, r.fx, 0.62), Math.min(r.by, r.fy) * 0.5 - 6];
      const train = [br, [r.hx + 12, r.hy + 26, hm[0], hm[1]], [(hb[0] + hm[0]) / 2, 1, hb[0], hb[1]], [lerp(bl[0], hb[0], 0.35) - 3, lerp(bl[1], hb[1], 0.68), bl[0], bl[1]]];
      this.shape(c, train, dim);
      c.save(); this.path(c, train); c.clip();                 // no scale over the edge of the train
      scales((u, v) => { const lo = [lerp(hb[0] + 5, hm[0], u), lerp(hb[1], hm[1], u) - 1], hi = [lerp(bl[0], br[0], u), lerp(bl[1], br[1], u)]; return [lerp(lo[0], hi[0], v), lerp(lo[1], hi[1], v)]; }, 5, 3, 0.15, tint(gold, -0.42));
      c.restore();
      const fl = w(-12, -6), fr = w(14, -5), h0 = [lerp(r.bx, r.fx, 0.34), Math.min(r.by, r.fy) * 0.5 - 5], h1 = [r.fx + 9, r.fy - 7], knee = joint(r.hx + 6, r.hy, r.fx, r.fy - 7, 33, 33, -1);
      this.shape(c, [fr, [knee[0] + 13, knee[1] - 4, h1[0], h1[1]], [(h0[0] + h1[0]) / 2, r.fy + 2, h0[0], h0[1]], [r.hx - 9, r.hy + 24, fl[0], fl[1]]], this.cel(-30, 0, 34, 0, dim, P.robe, 0.42));
      scales((u, v) => { const lo = [lerp(h0[0] + 2, h1[0] - 1, u), lerp(h0[1], h1[1], u) - 1], hi = [lerp(fl[0], knee[0] + 12, u), lerp(fl[1], lerp(fr[1], knee[1], 0.7), u)]; return [lerp(lo[0], hi[0], v), lerp(lo[1], hi[1], v)]; }, 4, 3, 0.17, gold);
      this.line(c, [[h0[0], h0[1]], [(h0[0] + h1[0]) / 2, r.fy + 1, h1[0], h1[1]]], "#f8e3b4", 2.2);
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-12, -2], [-18, -28, -17, -43], [0, -52, 14, -43], [20, -24, 13, -2], [0, 3, -12, -2]], this.cel(-17, 0, 19, 0, dim, P.robe, 0.45));
        this.flat(c, [[-7, -48], [3, -49], [12, -46], [6, -20], [2, -18]], "#fbf0d8");                         // layered collar
        this.flat(c, [[-2, -49], [11, -46], [6, -24]], "#4a1a52");
        this.line(c, [[-7, -47], [3, -19]], gold, 2.4);
        this.shape(c, [[-15, -21], [0, -17, 17, -22], [16, -4], [0, 1, -15, -4]], this.cel(-15, 0, 17, 0, "#1b1030", "#3c2260", 0.42), 3.6);   // broad sash
        this.line(c, [[-14, -13], [0, -9, 16, -13]], gold, 3.4); this.line(c, [[6, -14], [4, 4], [6, 14]], gold, 2.4); this.line(c, [[7, -13], [11, 4], [12, 11]], gold, 2.4);
      });
      this.at(c, S.head[0], S.head[1], r.torso * 0.35 + r.head, () => {
        c.scale(1.12, 1.12);
        const horn = (pts) => this.shape(c, pts, this.cel(0, -56, 0, -14, "#fff3c8", gold, 0.42), 3.6);
        this.shape(c, [[-10, 18], [-19, 22], [-18, 12], [-25, 6], [-20, -4], [-24, -14], [-15, -16], [-10, -27], [4, -29], [15, -25, 18, -12], [10, 4]], hair);
        horn([[-7, -19], [-24, -28, -20, -52], [-11, -34, 3, -22]]);
        this.shape(c, [[-9, -12], [-4, -20, 6, -19], [16, -19, 18, -9], [19, 0, 17, 7], [15, 15, 9, 20], [3, 21, -2, 17], [-10, 9, -9, -12]], this.cel(-10, 0, 18, 0, "#b79a80", P.skin, 0.36));
        horn([[6, -18], [24, -24, 27, -52], [32, -28, 15, -14]]);
        this.flat(c, [[-7, -11], [4, -6.5], [6, -3], [3, -1.5], [-7, -5.5]], INK); this.flat(c, [[18.5, -10.5], [11, -6.5], [9.4, -3], [11, -1.5], [18.5, -5.5]], INK);   // scowl
        if (out(this)) { this.line(c, [[-4, -1], [0, 1.6, 4, 0.6]], INK, 2); this.line(c, [[11, 0.6], [15, 1.6, 17, -1]], INK, 2); }
        else {
          this.flat(c, [[-6, -5], [5, -1.2], [2, 3, -4, 1.5]], "#ffbf26"); this.flat(c, [[18.4, -5], [10, -1.2], [12, 3, 17.4, 1.5]], "#ffbf26");
          this.flat(c, [[-1, -3], [2, -2], [1.6, 1.4], [-1, 1]], INK); this.flat(c, [[15, -3.4], [12.6, -2.2], [12.8, 1.2], [15, 1]], INK);
        }
        this.line(c, [[5.5, 3], [8, 4.6, 10.5, 3]], tint(P.skin, -0.5), 2);
        this.shape(c, [[-8, 1.5], [-2, 7, 6, 7], [14, 7, 18.4, 1], [18, 10, 11.5, 13.4], [4, 15.4, -1.4, 12], [-7, 8.6, -8, 1.5]], "#8e0f33", 2.6);
        this.flat(c, [[-2.4, 7], [6, 8.6, 14.6, 6.4], [13.6, 9.4], [6, 11, -1.4, 9.8]], "#ffd25e");               // gilded teeth
        for (const x of [2.4, 6, 9.6]) this.line(c, [[x, 7.6], [x, 10.4]], "#8e0f33", 1.2);
        this.flat(c, [[-5.8, 4.6], [-1.6, 6.8], [-2, 12]], "#fff0c0"); this.flat(c, [[17, 4], [13.2, 6.4], [14.4, 11.6]], "#fff0c0");
        this.line(c, [[-6.6, -0.4], [-3, 3.4, 1.6, 4]], tint(P.skin, -0.35), 1.6);
        this.flat(c, [[-10, -14], [-4, -21], [1, -20], [-5, -9], [-6, 6], [-9, 14], [-14, 10]], hair);              // lock beside the face
      });
      this.ribbon(c, S, 2, 13, 4, hexTint(hair, 0.06), "#160d28", true);
      if (this.holds()) dagger(this, c, r.wx, r.wy, r.wa);
      const near = this.arm(c, low(S, 3), 8, [r.wx, r.wy], 10, 5.4, P.robe, P.skin);
      sleeve(near, P.robe, tint(P.robe, -0.38), gold);
      this.limb(c, near.sh, [lerp(near.sh[0], near.el[0], 0.75), lerp(near.sh[1], near.el[1], 0.75)], 10.5, 9.5, P.robe, 1);
      this.handOn(c, near.h, P.skin, 5.2);
    },
    weapon(c, x, y, a) {
      dagger(this, c, x, y, a);
      if (!this.holds()) this.at(c, x, y, a, () => dagger(this, c, 7, 26, -0.42));
    },
  });

  /* ===== Gaikotsu: skeleton general with a torn banner and a notched field sword ===== */
  defineFoe({
    id: "gaikotsu", level: "n2", temper: "steady", name: "骸骨", sub: "GAIKOTSU · THE BONE GENERAL", call: "HIM", size: 1.08,
    intro: "He lost this castle three hundred years ago and has not stopped defending it since. The flesh gave up, the banner nearly did. The order to retreat never came.",
    colors: { foe: "#4fc3f0", deep: "#17506f", glow: "#d6f6ff", slab: "#4a1f1c", under: "#0e2a3a", name: "#c8f1ff" },
    palette: { robe: "#8a3b28", trim: "#c9983f", skin: "#eadfc2", helm: "#4a2a2e", crest: "#6fd8ff", cloth: "#7a1f24" },
    crest: [
      { fill: "#3a1f24", d: "M14 62Q10 14 50 12 90 14 86 62L94 84 72 78H28L6 84Z" },
      { fill: "#d9a648", d: "M46 26Q12 24 4-16 28 6 48 12ZM54 26Q70 26 78 12L70 10 72 2 62 8 52 12Z" },
      { fill: "#f1e7cb", d: "M24 44Q28 30 50 30 72 30 76 44L74 62 64 68V84L50 90 36 84V68L26 62Z" },
      { fill: "#b09c7c", d: "M50 30Q72 30 76 44L74 62 64 68V84L50 90Z", opacity: ".7" },
      { fill: "#8a3b28", d: "M14 38Q50 22 86 38L84 46Q50 32 16 46Z" },
      { fill: "#160f1e", d: "M29 48 46 52 45 63 33 63ZM71 48 54 52 55 63 67 63ZM50 62 55 71H45Z" },
      { fill: "#4fd0ff", d: "M32 61Q30 50 40 40 38 50 45 56 42 62 32 61ZM68 61Q70 50 60 40 62 50 55 56 58 62 68 61Z" },
      { fill: "#e8fbff", d: "M36 60Q35 55 39 51 42 57 41 60ZM64 60Q65 55 61 51 58 57 59 60Z" },
      { fill: "none", stroke: "#160f1e", "stroke-width": "2.6", d: "M38 78H62M43 73V83M50 74V85M57 73V83" },
    ],
    build: { leg: [35, 36], arm: [27, 28], spine: 50, neck: 19, chains: [[1.86, -23, 9, 9.5, 0.95]], gap: 118, size: 1, drop: [54, -112, 1.66] },
    poses: {
      idle:   pose(-8, -62, 0.06, 0.06, 38, -110, 1.53, 26, 0, -32, 0, 36, -116),
      coil:   pose(-18, -52, -0.2, 0.15, 0, -128, -2.5, 28, 0, -44, 0, 0, 0),
      dash:   pose(14, -54, 0.55, -0.25, 14, -132, -2.35, 48, -10, -56, -12, 0, 0),
      strike: pose(10, -48, 0.62, -0.3, 60, -66, 0.3, 54, 0, -56, 0, 0, 0),
      follow: pose(12, -45, 0.74, -0.34, 52, -44, 0.3, 56, 0, -58, 0, 0, 0),
      hit:    pose(-16, -56, -0.45, -0.3, 22, -98, -1.5, 32, -6, -40, 0, -48, -104),
      win:    pose(-2, -68, -0.08, -0.12, 30, -128, -1.25, 20, 0, -24, 0, -42, -66),
      fall:   pose(0, -64, 0.02, -0.1, 22, -84, 0, 12, -4, 2, 0, 24, -128),
    },
    draw(c, S) {
      const { r, P, B } = S, bone = P.skin, old = "#a8957a", rust = P.robe, rusty = hexTint(rust, -0.38), gold = P.trim, now = calm() ? 0 : this.clock, down = fallen(this, r);
      const one = this.state === "win" || this.state === "hit" || !this.holds(), ax = Math.cos(r.wa), ay = Math.sin(r.wa);
      const rod = (a, b, w, col) => this.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {      // a bone with its two knuckles at each end
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        this.shape(c, [[-w * 0.3, 0], [-w * 2, -w * 2, w * 1.2, -w * 1.7], [w * 2.4, -w * 0.8], [L - w * 2.4, -w * 0.8], [L - w * 1.2, -w * 1.7], [L + w * 2, -w * 2, L + w * 0.3, 0], [L + w * 2, w * 2, L - w * 1.2, w * 1.7], [L - w * 2.4, w * 0.8], [w * 2.4, w * 0.8], [w * 1.2, w * 1.7], [-w * 2, w * 2, -w * 0.3, 0]],
          this.cel(0, -w * 1.6, 0, w * 1.6, col, tint(col, -0.38), 0.58), 3.6);
      });
      const arm = (sx, to, col) => { const sh = S.spine(sx, B.spine - 8), d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), k = Math.min(1, 54.5 / d), h = [lerp(sh[0], to[0], k), lerp(sh[1], to[1], k)], el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], 1);
        rod(el, h, 3.1, col); rod(sh, el, 3.4, col); return { sh, el, h }; };
      const hand = (h, a, col) => this.at(c, h[0], h[1], a, () => {                                                 // finger bones round the grip
        this.ball(c, -1, 0, 5.6, col, 3.6); for (const x of [-3.6, -0.4, 2.8]) this.shape(c, [[x - 1.6, -5], [x + 1.6, -5], [x + 1.6, 5], [x - 1.6, 5]], col, 2.4); });
      const arrow = (x, y, a, l) => this.at(c, x, y, a, () => {
        this.shape(c, [[0, -1.2], [l, -1.2], [l, 1.2], [0, 1.2]], "#c79a5c", 3); this.shape(c, [[l - 11, -1], [l - 6, -5.5], [l + 5, -5.5], [l + 1, 0], [l + 5, 5.5], [l - 6, 5.5], [l - 11, 1]], "#e9e2d2", 2.8); this.flat(c, [[l - 5, 1], [l + 1, 1], [l + 3.6, 4.6], [l - 5, 4.6]], P.cloth); });

      // banner, its pole and the crossbar
      const flag = this.ribbon(c, S, 0, 46, 38, P.cloth, tint(P.cloth, -0.4), true);
      if (this.mode === "ink") {                                                                                      // a pale band and a crest disc on the cloth
        c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift);
        const on = (j, v) => [lerp(flag.L[j][0], flag.R[j][0], v), lerp(flag.L[j][1], flag.R[j][1], v)], pale = "#d9c6a0";
        this.flat(c, [on(1, 0.04), on(1, 0.96), on(2, 0.96), on(2, 0.04)], pale);
        const m = on(5, 0.5); c.beginPath(); c.arc(m[0], m[1], 11, 0, Math.PI * 2); c.fillStyle = pale; c.fill();
        c.beginPath(); c.arc(m[0], m[1], 5, 0, Math.PI * 2); c.fillStyle = P.cloth; c.fill();
        this.flat(c, [on(7, 0.6), on(7, 0.8), on(8, 0.75)], INK);
        c.restore();
      }
      this.at(c, r.hx, r.hy, r.torso, () => this.shape(c, [[-15, -6], [-11, -6], [-21, -121], [-25, -121]], "#5a3626", 3.4));
      this.at(c, r.hx, r.hy, r.torso, () => this.ball(c, -23.4, -122, 4, gold, 3.2));
      const far = arm(-11, one ? [r.ox, r.oy] : [r.wx - ax * 15, r.wy - ay * 15], old);
      hand(far.h, one ? 0.4 : r.wa, old);
      this.plate(c, far, rusty, tint(gold, -0.4), tint(gold, -0.5), 0.95);
      const leg = (fx, fy, side, col, metal) => {
        const hip = [r.hx + side * 7, r.hy + 1], kn = joint(hip[0], hip[1], fx, fy - 9, B.leg[0], B.leg[1], -1), an = [fx, fy - 9];
        this.shape(c, [[fx - 7, fy - 9], [fx - 9, fy], [fx + 17, fy], [fx + 15, fy - 6, fx + 5, fy - 11]], col, 3.6);
        for (const x of [5, 10]) this.line(c, [[fx + x, fy - 6], [fx + x + 3, fy - 1]], tint(col, -0.6), 1.6);
        rod(hip, kn, 4.4, col); rod(kn, an, 3.9, col);
        this.at(c, kn[0], kn[1], Math.atan2(an[1] - kn[1], an[0] - kn[0]), () => {                                     // shin guard, split and bent
          this.shape(c, [[-5, -9], [6, -9.5], [26, -7], [29, -3], [25, 1], [27, 6], [6, 5], [-5, 5]], side > 0 ? this.cel(0, -9, 0, 6, metal, tint(metal, -0.38), 0.55) : metal, 3.6);
          this.line(c, [[7, -8], [7, 4]], side > 0 ? gold : tint(gold, -0.4), 2.2); this.line(c, [[20, -6], [20, 5]], side > 0 ? gold : tint(gold, -0.4), 2.2);
        });
      };
      leg(r.bx, r.by, -1, old, rusty);
      this.at(c, r.hx, r.hy, r.torso * 0.6, () => this.shape(c, [[-17, -4], [12, -4], [15, 20], [9, 15], [6, 30], [-1, 20], [-7, 37], [-13, 24], [-24, 34 - down * 8], [-22, 12]], "#2c1a2c"));       // rags
      leg(r.fx, r.fy, 1, bone, rust);
      this.at(c, r.hx, r.hy, r.torso, () => {
        for (const [x, k, l] of [[-15, -0.3 * (1 - down), 27], [14, 0.3, 18]]) this.at(c, x, -6, -k, () => {
          this.shape(c, [[-9, 0], [9, 0], [12, l - 3], [5, l + 1], [2, l - 4], [-5, l + 3], [-12, l]], this.cel(-11, 0, 12, 0, rusty, rust, x < 0 ? 0.8 : 0.35), 3.6);
          for (let y = 7; y < l - 5; y += 8) this.line(c, [[-10, y], [0, y + 3, 10.5, y]], gold, 2);
        });
        // open chest: ribs in the dark
        this.shape(c, [[-12, -3], [-20, -28, -18, -45], [0, -54, 17, -45], [24, -26, 12, -3]], "#1a1024");
        this.line(c, [[-14, -40], [-16, -26, -10, -8]], old, 5);                                                       // backbone
        for (let i = 0; i < 4; i++) { const y = -39 + i * 8.6; this.line(c, [[-14, y], [-6, y - 5, 3, y - 1], [9, y + 2, 7, y + 5]], i < 2 ? bone : hexTint(bone, -0.12), 4); }
        this.line(c, [[-15, -46], [0, -43, 15, -47]], bone, 4.2);
        // what is left of the breastplate: the front, a strap and the lower rim
        this.shape(c, [[-13, -2], [-17, -15], [-9, -11], [-3, -15], [3, -10], [8, -18], [4, -26], [9, -33], [5, -40], [8, -50], [17, -45], [25, -26, 14, -2]], this.cel(-20, 0, 17, 0, rusty, rust, 0.42), 3.6);
        this.shape(c, [[-20, -44], [-12, -51], [-7, -50], [-9, -43], [-13, -41], [-16, -35]], rusty, 3.4);
        this.line(c, [[-14, -9], [0, -4, 15, -9]], gold, 2);
        this.shape(c, [[-14, -6], [14, -6], [14, 1], [-14, 1]], P.cloth, 3.4);
        if (down < 0.45) { arrow(-10, -35, -2.62, 34); arrow(-14, -12, 2.95, 27); }                              // they snap in the fall
      });
      // neck bones, skull, helmet
      const nb = S.spine(1, B.spine - 3); rod(nb, [S.head[0] - 1, S.head[1] + 10], 3.6, old);
      this.at(c, S.head[0], S.head[1], r.torso * 0.4 + r.head, () => {
        c.scale(1.1, 1.1);
        this.shape(c, [[-3, 8], [12, 10], [13, 15], [10, 21, 5, 21], [-2, 19, -5, 12]], this.cel(-5, 0, 13, 0, old, bone, 0.45), 3.2);          // jaw
        this.shape(c, [[-12, -8], [15, -8], [17, 0], [16, 6, 12, 7], [12.6, 12], [0, 13], [-2, 8], [-10, 8, -12, -8]], this.cel(-11, 0, 17, 0, old, bone, 0.4));
        this.flat(c, [[0, 11.4], [12, 10.6], [11.6, 14.6], [1, 15.6]], INK);
        for (const x of [1.4, 4.6, 7.8, 10.6]) { this.flat(c, [[x - 0.9, 9.4], [x + 1.3, 9.2], [x + 1.1, 12.8], [x - 0.6, 12.8]], "#f7efd8"); this.flat(c, [[x - 0.8, 14], [x + 1.1, 14], [x + 1, 16.8], [x - 0.6, 16.8]], "#f7efd8"); }
        this.flat(c, [[-5, -5], [5.6, -4], [6.6, 1], [3, 6], [-3, 5], [-5.6, 0]], INK); this.flat(c, [[9, -4], [16.4, -5], [17, 0], [14.6, 5], [10.4, 5]], INK); this.flat(c, [[7.4, 2.6], [10, 7], [6, 7]], INK);
        this.shape(c, [[0, -8], [-14, -9], [-21, 2, -29, 10], [-22, 11], [-21, 16], [-14, 12], [-11, 17], [-6, 9], [-3, 0, 0, -8]], this.cel(0, -8, 0, 14, P.helm, tint(P.helm, -0.4), 0.5));
        this.line(c, [[-17, -2], [-10, 2, -4, 0]], gold, 2); this.line(c, [[-23, 7], [-13, 9, -6, 6]], gold, 2);
        this.shape(c, [[-15, -7], [-17, -26, 0, -27], [17, -26, 17, -8], [0, -3, -15, -7]], this.cel(-9, -24, 5, -2, hexTint(P.helm, 0.12), tint(P.helm, -0.3), 0.62, tint(P.helm, 0.4)));
        this.line(c, [[-6, -26], [-2, -19], [-7, -15], [-3, -10]], INK, 2);                                              // crack
        this.shape(c, [[-3, -9], [15, -13, 22, -5], [13, -3, -3, -4]], rust, 3.2);
        const horn = (pts) => this.shape(c, pts, this.cel(0, -60, 0, -12, "#ecc873", gold, 0.5), 3.6);
        horn([[1, -15], [-20, -22, -23, -47], [-12, -32, 8, -23]]);
        horn([[8, -23], [18, -24, 22, -34], [24, -30], [28, -35], [29, -24, 13, -12]]);                                      // the snapped one
        this.ball(c, 7, -18, 4.6, gold, 3);
        if (!out(this) && this.mode === "ink") {                                                                               // ghost fire in the sockets, a flame of it trails off
          const f = Math.sin(now * 9) * 2.4, g = Math.sin(now * 6.3) * 2;
          this.flat(c, [[2, 3], [-6, 5, -10, -1], [-14, -5, -21, -3 + g], [-17, -7, -12, -8], [-17, -12, -25, -13 + f], [-15, -16, -6, -10], [-7, -15, -12, -19 - g], [2, -14, 4, -3]], "#2ba6ea");
          this.flat(c, [[2, 2], [-5, 3, -8, -3], [-11, -7, -16, -8 + f * 0.5], [-8, -10, 2, -3]], "#a5ecff");
          for (const [x, y, k] of [[1, 0.4, 1], [13, 0, 0.85]]) for (const [q, col] of [[3.5, "#2ba6ea"], [1.9, "#eafcff"]]) { c.beginPath(); c.arc(x, y, q * k, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
        }
      });
      if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
      const near = arm(13, [r.wx, r.wy], bone);
      this.at(c, near.el[0], near.el[1], Math.atan2(near.h[1] - near.el[1], near.h[0] - near.el[0]), () => {                  // arm guard
        this.shape(c, [[3, -6], [19, -5.4], [17, 0], [20, 5.4], [3, 6.4]], this.cel(0, -6, 0, 6, rust, rusty, 0.55), 3.4); this.line(c, [[8, -5], [8, 5]], gold, 2); });
      hand(near.h, r.wa, bone);
      this.plate(c, near, rust, gold, gold, 0.86);
    },
    weapon(c, x, y, a) {
      this.at(c, x, y, a, () => {
        this.shape(c, [[12, -4.4], [44, -4.6], [47, -1.6], [50, -5], [80, -8, 112, -16], [106, -3, 95, 1], [90, -1], [89, 3], [74, 5.6], [70, 2], [66, 6.2], [41, 7], [38, 3], [34, 7], [12, 6]], this.cel(0, -9, 0, 8, "#7d8798", "#d3dde6", 0.52), 3.6);
        this.line(c, [[14, -1.4], [70, -2, 104, -11]], "#5a4a50", 2);
        for (const bx of [25, 58, 83]) this.flat(c, [[bx, 1], [bx + 7, -1], [bx + 9, 3], [bx + 2, 4.6]], "#a4562f");
        this.shape(c, [[-26, -3.6], [9, -3.6], [9, 3.6], [-26, 3.6]], "#2a1a26", 3.4);
        if (this.mode === "ink") for (let i = -22; i < 8; i += 6) this.line(c, [[i, -2.6], [i + 3, 2.6]], "#b79a68", 1.6);
        this.shape(c, [[-29, -4.6], [-25, -4.6], [-25, 4.6], [-29, 4.6]], this.palette.trim, 3);
        this.shape(c, [[8, -9], [12.5, -9], [12.5, 9], [8, 9]], this.palette.trim, 3);
      });
    },
  });

  /* ===== Kamaitachi: a weasel with sickles for forearms that arrives as a wheel ===== */
  const sickle = (f, c, x, y, a) => f.at(c, x, y, a, () => {
    f.shape(c, [[-12, -5], [10, -17, 34, -13], [62, -8, 68, 24], [52, 5, 34, 3], [14, 1, -6, 6]], f.cel(0, -14, 0, 14, "#7f8fae", "#f2f8ff", 0.38), 3.8);
    f.line(c, [[2, -7], [18, -11, 34, -7], [54, -3, 62, 12]], "#5c6a8a", 1.8);
  });
  defineFoe({
    id: "kamaitachi", level: "n2", temper: "quick", name: "鎌鼬", sub: "KAMAITACHI · THE SICKLE WEASEL", call: "IT", size: 1.06,
    intro: "A gust, a whistle, and your sleeve is open before you feel the cut. The sickle weasel rides the hot wind above the burning keep. Blink, and it has already been here.",
    colors: { foe: "#f2954a", deep: "#8a3c14", glow: "#ffe6c0", slab: "#0f4a4c", under: "#c8602a", name: "#fff1d8" },
    palette: { robe: "#c4622c", trim: "#7fe3d2", skin: "#f6e7c6", helm: "#5e2a1c", crest: "#bff5ea", cloth: "#1f8a86" },
    crest: [
      { fill: "#f2f8ff", d: "M4 74Q-14 20 32 2 8 28 22 66ZM96 74Q114 20 68 2 92 28 78 66Z" },
      { fill: "#8595b4", d: "M4 74Q-14 20 32 2 2 30 12 71ZM96 74Q114 20 68 2 98 30 88 71Z" },
      { fill: "#c4622c", d: "M28 34 22 10 42 20Q50 17 58 20L78 10 72 34Q82 52 72 66L58 88H42L28 66Q18 52 28 34Z" },
      { fill: "#5e2a1c", d: "M29 28 26 16 37 22ZM71 28 74 16 63 22ZM24 44 48 54 46 66 28 62ZM76 44 52 54 54 66 72 62Z" },
      { fill: "#f8ebcd", d: "M50 50 60 70 72 62 62 84 50 92 38 84 28 62 40 70Z" },
      { fill: "#8ff5e2", d: "M29 49 45 56 42 62 33 59ZM71 49 55 56 58 62 67 59Z" },
      { fill: "#160f1e", d: "M36 53H40V60H36ZM60 53H64V60H60ZM43 69H57L50 77Z" },
      { fill: "#7a1420", d: "M40 79Q50 82 60 79L56 88H44Z" },
      { fill: "#fffdf2", d: "M42 79 47 80 44 87ZM58 79 53 80 56 87Z" },
    ],
    build: { leg: [21, 22], arm: [22, 23], spine: 74, neck: 17, chains: [], gap: 100, size: 1, hop: 30 },
    poses: {
      idle:   more({ oa: 0.1, spin: 0 }, -16, -30, 0.26, -0.16, 38, -78, -0.75, 12, 0, -28, 0, 32, -52),
      coil:   more({ oa: -3.3, spin: -0.12 }, -18, -24, -0.1, 0.1, 2, -62, -3.15, 12, 0, -32, 0, -34, -62),
      dash:   more({ oa: -4.3, spin: 4.4 }, 4, -34, 0.75, 0.3, 38, -88, -0.9, 22, -10, -20, -4, 0, -44),
      strike: more({ oa: -5.75, spin: 6.2832 }, 8, -26, 0.72, -0.35, 74, -62, -0.05, 32, 0, -30, 0, 60, -40),
      follow: more({ oa: -5.9, spin: 6.2832 }, 10, -24, 0.84, -0.4, 72, -44, 0.12, 33, 0, -31, 0, 50, -34),
      hit:    more({ oa: -2.7, spin: 0 }, -16, -28, -0.42, -0.3, 6, -112, -1.5, 14, -8, -30, 0, -52, -92),
      win:    more({ oa: -2.05, spin: 0 }, -8, -34, 0.02, -0.12, 40, -84, -0.75, 10, 0, -26, 0, -32, -108),
      fall:   more({ oa: -1.75, spin: 0 }, -2, -34, 0.02, -0.1, 34, -66, 1.75, 10, -6, 2, -2, 16, -112),
    },
    draw(c, S) {
      const { r, P, B } = S, rust = P.robe, dim = hexTint(rust, -0.36), cream = P.skin, now = calm() ? 0 : this.clock, down = fallen(this, r), mid = [r.hx + Math.sin(r.torso) * 30, r.hy - 30];
      const arc = (x, y, rx, ry, a, l, w) => this.line(c, Array.from({ length: 9 }, (_, i) => { const t = a + l * i / 8; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; }), P.crest, w);
      const wind = this.holds() && this.state !== "hit", spin = calm() ? 0 : r.spin, turn = Math.abs(spin) > 0.6 && Math.abs(spin) < 5.9;
      if (wind && !turn) { arc(r.hx + 4, -9, 50, 9, now * 3 + 3, 2.4, 3.2); arc(r.hx + 2, -34, 40, 9, now * 3.6 + 4, 1.9, 2.6); }
      c.save();
      c.translate(11 * down, 0);
      c.translate(mid[0], mid[1]); c.rotate(spin); c.translate(-mid[0], -mid[1]);
      if (turn) for (const a of [0, 2.1, 4.2]) { arc(mid[0], mid[1] + 4, 80, 80, a, 1.1, 5); arc(mid[0], mid[1] + 4, 66, 66, a + 0.7, 0.9, 3); }
      // tail: a brush that sways; in the wheel it wraps round, on the ground it lies flat
      const sway = Math.sin(now * 1.9) * 6, ball = turn ? 1 : 0, bend = (a, b, k) => [lerp(lerp(a[0], b[0], ball), k[0], down), lerp(lerp(a[1], b[1], ball), k[1], down)], h = [r.hx, r.hy];
      const tail = curve([h[0] - 4, h[1] + 4], bend([h[0] - 42, h[1] + 34], [h[0] - 40, h[1] + 20], [h[0], h[1] + 26]), bend([h[0] - 74, h[1] + 14 + sway * 0.4], [h[0] - 44, h[1] - 40], [h[0] - 6, h[1] + 52]), bend([h[0] - 58 + sway, h[1] - 52], [h[0] - 26, h[1] - 66], [h[0] + 10, h[1] + 78]), 11);
      if (!turn) for (const p of tail) {                                                                                                   // it never sinks into the ground
        const deep = p[0] * Math.sin(r.tilt) + p[1] * Math.cos(r.tilt) + r.lift + 9;
        if (deep > 0) { p[0] -= Math.sin(r.tilt) * deep; p[1] -= Math.cos(r.tilt) * deep; }
      }
      tube(this, c, tail, [7, 8, 9, 10, 11, 12, 12, 11, 9, 5.5, 0.5], rust, dim, 4, 0.05);
      tube(this, c, tail.slice(8), [8.4, 5, 0.4], P.helm, null, 0.01);
      const claw = (hd, col) => { this.ball(c, hd[0], hd[1], 5.6, col, 3.6); };
      const far = this.arm(c, low(S, 13), -7, [r.ox, r.oy], 7.5, 5.4, dim, dim);
      sickle(this, c, far.h[0], far.h[1], r.oa); claw(far.h, P.helm);
      const leg = (fx, fy, side, col) => {
        const hip = [r.hx + side * 5, r.hy + 2], kn = joint(hip[0], hip[1], fx - 4, fy - 6, B.leg[0], B.leg[1], -1);
        this.shape(c, [[fx - 11, fy - 7], [fx - 11, fy], [fx + 17, fy], [fx + 17, fy - 7, fx + 5, fy - 9]], P.helm, 3.6);
        for (const x of [7, 12, 17]) this.flat(c, [[fx + x - 2, fy - 3.4], [fx + x + 4, fy + 0.5], [fx + x - 3, fy + 0.5]], "#fff6dc");
        this.limb(c, kn, [fx - 4, fy - 6], 7.5, 5.5, col); this.limb(c, hip, kn, 14, 8, col, 1.1);
      };
      leg(r.bx, r.by, -1, dim);
      const body = curve(S.spine(-2, -8), S.spine(-22, 22), S.spine(-15, 58), S.spine(4, 88), 9);
      tube(this, c, body, [15, 17.5, 17.5, 16.5, 15.5, 14.5, 13.5, 12.5, 11], rust, dim, 4, -0.1);
      const belly = body.map((p, i) => { const q = body[Math.min(8, i + 1)], o = body[Math.max(0, i - 1)], d = Math.hypot(q[0] - o[0], q[1] - o[1]), k = [9, 10, 10, 9.4, 9, 8.6, 8, 7.2, 6][i]; return [p[0] - (q[1] - o[1]) / d * k, p[1] + (q[0] - o[0]) / d * k]; });
      if (this.mode === "ink") tube(this, c, belly.slice(1), [4, 6, 6, 5.6, 5.2, 4.8, 4.4, 3.6], cream, null, 0.01);
      for (const i of [2, 3, 4]) { const p = body[i]; this.line(c, [[p[0] - 13, p[1] + 2], [p[0] - 8, p[1] - 3], [p[0] - 3, p[1] + 1]], tint(rust, -0.62), 2); }
      leg(r.fx, r.fy, 1, rust);
      // scarf of teal cloth with a knot, then the head
      this.at(c, S.head[0], S.head[1], r.torso * 0.35 + r.head, () => {
        this.at(c, -3, 13, 0.1, () => { this.shape(c, [[-9, 0], [-24, -3], [-32, 5], [-22, 5], [-28, 13], [-10, 7]], tint(P.cloth, -0.3), 3.4); this.shape(c, [[-13, -5], [0, 1, 13, -5], [14, 4], [0, 10, -13, 5]], this.cel(-13, 0, 14, 0, tint(P.cloth, -0.35), P.cloth, 0.42), 3.6); });
        const ear = (x, y, a, col, inn) => this.at(c, x, y, a, () => { this.shape(c, [[-6, 4], [-9, -8, 0, -9], [9, -8, 7, 4]], col, 3.6); this.flat(c, [[-3, 1], [-4.6, -5, 0.4, -5.4], [5, -5, 3.8, 1]], inn); });
        ear(8, -11, 0.35, dim, P.helm);
        this.shape(c, [[-14, 8], [-19, -6, -8, -14], [4, -20, 16, -10], [26, -4, 33, -1], [36, 3, 32, 6], [22, 10, 14, 11], [2, 17, -14, 8]], this.cel(-16, 0, 32, 0, dim, rust, 0.34));
        this.flat(c, [[-6, 10], [4, 3, 14, 2], [26, 0, 33, 1], [34, 4, 31, 5], [22, 9, 14, 10], [4, 15, -6, 10]], cream);
        this.flat(c, [[-3, -6], [8, -7], [20, 0], [14, 3.4], [4, 3]], P.helm);                                              // dark mask
        if (out(this)) this.line(c, [[3, -1], [8, 1.6, 13, 0]], cream, 2);
        else { this.flat(c, [[2, -5], [15, 0], [10, 2.4], [4, 1]], "#8ff5e2"); this.flat(c, [[8, -3], [11, -1.8], [10.4, 1.8], [8, 1.6]], INK); }
        this.shape(c, [[31, 5.6], [22, 6, 12, 7], [14, 14, 21, 14], [28, 12, 31, 5.6]], "#7a1420", 2.8);                       // open jaws
        this.flat(c, [[27.6, 5.8], [24, 6], [25, 12]], "#fffdf2"); this.flat(c, [[19, 6.4], [15.6, 6.8], [17.4, 10.6]], "#fffdf2");
        this.ball(c, 33.4, 0.6, 3, INK, 1.6);
        ear(-6, -12, -0.15, rust, P.helm);
      });
      const near = this.arm(c, low(S, 13), 5, [r.wx, r.wy], 9, 6.4, rust, rust);
      sickle(this, c, near.h[0], near.h[1], r.wa); claw(near.h, P.helm);
      this.at(c, near.h[0], near.h[1], Math.atan2(near.el[1] - near.h[1], near.el[0] - near.h[0]), () => this.shape(c, [[4, -7], [11, -6.4], [11, 6.4], [4, 7]], P.cloth, 3));
      c.restore();
      if (wind && !turn) { arc(r.hx + 6, -8, 54, 10, now * 3, 2, 3.4); arc(r.hx + 4, -36, 42, 9, now * 3.6 + 1, 1.5, 2.6); }
    },
  });

  /* ===== Gama: the toad sage with his iron pipe ===== */
  defineFoe({
    id: "gama", level: "n2", temper: "heavy", name: "蝦蟇", sub: "GAMA · THE TOAD SAGE", call: "HIM", size: 1.06,
    intro: "While the castle burns, the old toad sage lights his iron pipe on the rafters. He has meditated a thousand years on patience, and you are about to use it up.",
    colors: { foe: "#9cc93f", deep: "#3d5e16", glow: "#eeffb8", slab: "#263d14", under: "#6a3a86", name: "#ffe9a8" },
    palette: { robe: "#5b3a86", trim: "#e7b94a", skin: "#7fa536", helm: "#2c2145", crest: "#f2c12e", cloth: "#8a3a2a" },
    crest: [
      { fill: "#3f5c1c", d: "M4 62Q4 34 22 30 50 22 78 30 96 34 96 62 90 92 50 96 10 92 4 62Z" },
      { fill: "#86ad38", d: "M6 58Q8 34 24 32 50 24 76 32 92 34 94 58 84 74 50 74 16 74 6 58Z" },
      { fill: "#86ad38", d: "M10 26A18 18 0 1 1 46 26 18 18 0 1 1 10 26ZM54 26A18 18 0 1 1 90 26 18 18 0 1 1 54 26Z" },
      { fill: "#ffd02e", d: "M15 27A13 13 0 1 1 41 27 13 13 0 1 1 15 27ZM59 27A13 13 0 1 1 85 27 13 13 0 1 1 59 27Z" },
      { fill: "#160f1e", d: "M18 24H38V31H18ZM62 24H82V31H62Z" },
      { fill: "#fff8e6", d: "M46 14 40 18 8 8-4 30-6 6 10-2 40 8ZM54 14 60 18 92 8 104 30 106 6 90-2 60 8Z" },
      { fill: "#160f1e", d: "M6 54Q28 64 50 60 72 64 94 54 88 70 50 69 12 70 6 54Z" },
      { fill: "#fff8e6", d: "M42 72H58L54 92 50 98 46 92Z" },
      { fill: "#3f5c1c", d: "M42 46H46V51H42ZM54 46H58V51H54ZM20 46H26V51H20ZM74 46H80V51H74Z" },
    ],
    build: { leg: [25, 24], arm: [27, 28], spine: 40, neck: 8, chains: [], gap: 136, size: 1, hop: 64, drop: [72, -13, -0.155] },
    poses: {
      idle:   more({ sq: 1 }, -10, -46, 0.02, 0, 58, -62, -1.36, 42, 0, -48, 0, -64, -22),
      coil:   more({ sq: 1.1 }, -16, -36, -0.12, 0, 46, -98, -2.5, 42, 0, -52, 0, -66, -18),
      dash:   more({ sq: 0.93 }, 2, -58, 0.12, 0, 50, -122, -2.1, 34, -8, -40, 0, -60, -90),
      strike: more({ sq: 1.1 }, 6, -38, 0.2, 0, 82, -50, 0.36, 54, 0, -46, 0, -52, -70),
      follow: more({ sq: 1.15 }, 6, -35, 0.22, 0, 80, -42, 0.3, 54, 0, -48, 0, -56, -58),
      hit:    more({ sq: 0.96 }, -18, -50, -0.24, 0, 46, -86, -1.9, 40, -8, -50, 0, -76, -72),
      win:    more({ sq: 1 }, -6, -50, -0.05, 0, 62, -92, -1.3, 40, 0, -46, 0, -66, -26),
      fall:   more({ sq: 1.04 }, 0, -46, 0, 0, 74, -62, 0, 38, 0, -38, 0, -74, -60),
    },
    draw(c, S) {
      const { r, P, B } = S, green = P.skin, dim = hexTint(green, -0.4), pale = "#e9deA0", gold = P.trim, now = calm() ? 0 : this.clock, down = fallen(this, r);
      c.save();
      if (this.state === "defeat") {            // no plain fall for this mass: it rolls over onto its back
        c.rotate(-r.tilt); c.translate(-56 * down, -13 * down - Math.sin(down * Math.PI) * 18);
        c.translate(r.hx, r.hy); c.rotate(-2.75 * down); c.translate(-r.hx, -r.hy);
      }
      const web = (x, y, a, k, col) => this.at(c, x, y, a, () => {                                                                    // webbed foot or hand along +x
        c.scale(k, k); this.shape(c, [[-9, -8], [6, -10, 17, -9], [21, -6, 17, -4], [23, -3, 25, 0], [22, 3, 17, 2], [17, 5, 8, 5], [-9, 5]], col, 4);
        for (const p of [[17, -6.5], [22, -0.4]]) this.line(c, [[4, -2], p], tint(col, -0.5), 1.8); });
      const leg = (fx, fy, side, col) => {
        const hip = [r.hx + side * 36, r.hy + 18], kn = joint(hip[0], hip[1], fx, fy - 6, B.leg[0], B.leg[1], -side);
        web(fx, fy - 5, 0, side > 0 ? 1.15 : 1.05, col);
        this.limb(c, kn, [fx, fy - 7], 11, 8, col, 1.1); this.limb(c, hip, kn, 19, 14, col, 1.12);
      };
      const far = this.arm(c, low(S, 12), -46, [r.ox, r.oy], 13, 9, dim, dim, -1);
      web(far.h[0], far.h[1], this.state === "idle" || this.state === "win" ? 2.6 : -2.4, 0.8, dim);
      leg(r.bx, r.by, -1, dim);
      const wart = (x, y, q, col) => { this.ball(c, x, y, q, col, 2.6); this.flat(c, [[x - q * 0.5, y - q * 0.1], [x, y - q * 0.9, x + q * 0.6, y - q * 0.2]], tint(green, 0.4)); };
      this.at(c, r.hx, r.hy, r.torso, () => {
        c.translate(0, 34); c.scale(r.sq, 1 / r.sq); c.translate(0, -34);
        this.shape(c, [[-38, 32], [-66, 22, -64, -12], [-60, -42, -32, -52], [4, -62, 34, -50], [60, -38, 61, -8], [63, 22, 40, 32], [0, 40, -38, 32]], this.cel(-60, 0, 62, 0, dim, green, 0.36));
        this.flat(c, [[-20, -20], [20, -8, 57, -20], [64, 16, 38, 29], [8, 37, -20, 28], [-34, 6, -20, -20]], pale);
        this.flat(c, [[-20, -20], [-8, -14, -4, -14], [-14, 8, -2, 33], [-14, 31, -20, 28], [-34, 6, -20, -20]], tint("#e9dea0", -0.3));
        for (const y of [4, 14, 23]) this.line(c, [[-12, y], [16, y + 8, 50 - y * 0.2, y]], "#b7a468", 1.8);
        // half-open vest
        const vest = this.cel(-62, 0, 60, 0, tint(P.robe, -0.42), P.robe, 0.34);
        this.shape(c, [[-34, -52], [-68, -40, -68, 0], [-68, 18, -58, 30], [-36, 36, -22, 30], [-34, 2, -14, -34]], vest);
        this.line(c, [[-16, -30], [-34, 2, -23, 30]], gold, 4.6);
        this.shape(c, [[44, -44], [66, -28, 64, 4], [63, 20, 55, 27], [50, 26], [57, 0, 40, -26]], P.robe);
        this.line(c, [[42, -26], [56, 0, 50.5, 25]], gold, 4);
        for (const [x, y] of [[-53, -14], [-50, 8]]) { this.line(c, [[x - 6, y], [x, y - 7], [x + 6, y], [x, y + 7], [x - 6, y]], tint(gold, -0.3), 2); }
        // prayer beads
        for (let i = 0; i <= 9; i++) { const t = i / 9, x = lerp(-24, 52, t), y = -24 + Math.sin(t * Math.PI) * 32; this.ball(c, x, y, 6, i % 2 ? "#7a2c22" : "#a8452e", 3.2); }
        
        // head: a second hill on the first
        this.shape(c, [[-38, -24], [-46, -50, -20, -62], [12, -74, 46, -60], [70, -48, 66, -28], [58, -13, 16, -13], [-24, -13, -38, -24]], this.cel(-42, 0, 66, 0, dim, green, 0.33));
        this.flat(c, [[-34, -28], [14, -18, 65, -32], [62, -15, 16, -15], [-20, -15, -34, -28]], pale);
        this.flat(c, [[-34, -28], [-10, -21, -2, -21], [-4, -16], [-24, -17, -34, -28]], tint("#e9dea0", -0.3));
        this.line(c, [[-40, -36], [-34, -28], [14, -17, 64, -33], [68, -40]], INK, 4.4);                                              // the wide mouth
        const shut = out(this), eye = (x, y, q, col) => {
          this.ball(c, x, y, q + 3.4, col);
          if (shut) { this.line(c, [[x - q, y], [x, y + 6, x + q, y]], INK, 3); return; }
          this.ball(c, x, y + 1, q - 1, P.crest, 3);
          this.flat(c, [[x - q * 0.62, y + 1.4], [x, y - 2.6, x + q * 0.7, y + 1.4], [x, y + 5.4, x - q * 0.62, y + 1.4]], INK);
          this.flat(c, [[x - q * 0.5, y - 3], [x - q * 0.1, y - 5.5], [x, y - 3]], "#fff8dc");
          this.shape(c, [[x - q - 2.6, y - 1], [x - q, y - q - 5, x, y - q - 3.6], [x + q, y - q - 5, x + q + 2.6, y - 4], [x, y - 7, x - q - 2.6, y - 1]], col, 3.2);     // heavy lid
        };
        eye(-10, -64, 13, hexTint(green, -0.16)); eye(43, -64, 13.5, green);
        this.flat(c, [[15, -42], [18, -44], [19, -40]], INK); this.flat(c, [[27, -42], [24, -44], [23.6, -40]], INK);
        for (const [x, y, q] of [[-27, -46, 4.6], [-33, -36, 3.2], [2, -47, 3], [56, -46, 3.6], [34, -44, 2.6]]) wart(x, y, q, x < -5 ? dim : green);
        // white brows and beard of a sage
        const w = Math.sin(now * 1.7) * 2, white = "#fbf5e4", grey = "#b9ad9f";
        this.shape(c, [[-1, -78], [-16, -86, -28, -76], [-44, -66, -42 + w, -40], [-34, -58, -22, -67], [-10, -74, -1, -72]], grey, 3.2);
        this.shape(c, [[34, -78], [48, -88, 60, -76], [76, -64, 71 + w, -40], [66, -58, 56, -67], [46, -76, 34, -72]], white, 3.2);
        this.shape(c, [[3, -17], [31, -18], [33, -6, 26, 1], [26, 10, 17 + w, 24], [16 + w, 14, 13, 8], [10, 12, 7 + w, 12], [8, 4, 6, 0], [1, -6, 3, -17]], this.cel(8, 0, 27, 0, grey, white, 0.36), 3.2);
        if (down > 0.5) this.shape(c, [[-12, -23], [-1, -21], [6, -12, 4, 10], [-3, 15, -7, 8], [-4, -8, -12, -23]], "#d9486a", 3.2);         // tongue
      });
      leg(r.fx, r.fy, 1, green);
      if (this.holds()) {
        if (this.state === "idle" || this.state === "win") {                                                                              // smoke from the bowl
          const x = r.wx + Math.cos(r.wa) * 80 - Math.sin(r.wa) * 12, y = r.wy + Math.sin(r.wa) * 80 + Math.cos(r.wa) * 12, s = Math.sin(now * 1.4) * 5;
          this.line(c, [[x, y], [x + 8, y - 8, x - 2 + s, y - 16], [x - 12 + s, y - 24, x - 4 - s, y - 32]], "#f4e6dc", 4.5); this.line(c, [[x - 2, y - 4], [x + 4, y - 12, x - 8 + s, y - 20]], "#cbb4b4", 3);
        }
        this.weapon(c, r.wx, r.wy, r.wa);
      }
      const near = this.arm(c, low(S, 17), 48, [r.wx, r.wy], 14.5, 10, green, green);
      this.limb(c, near.sh, [lerp(near.sh[0], near.el[0], 0.42), lerp(near.sh[1], near.el[1], 0.42)], 16.5, 15.5, P.robe, 1);
      this.at(c, near.h[0], near.h[1], this.holds() ? r.wa : -1.2, () => {                                                                 // thick fingers round the stem
        this.ball(c, 0, -1, 9.5, green); for (const x of [-6, 0, 6]) this.limb(c, [x, -6], [x + 1, 6], 3.4, 4, green, 1); });
      c.restore();
    },
    weapon(c, x, y, a) {
      this.at(c, x, y, a, () => {
        this.shape(c, [[-46, -4], [60, -5], [60, 5], [-46, 4]], this.cel(0, -5, 0, 5, "#a8552e", "#64291c", 0.52), 3.8);
        for (const bx of [-24, 20, 40]) this.line(c, [[bx, -3.6], [bx, 3.6]], this.palette.trim, 3);
        this.shape(c, [[-58, -3], [-44, -6], [-38, -6], [-38, 6], [-44, 6], [-58, 3]], "#8d93ab", 3.6);
        this.shape(c, [[52, -6], [74, -7], [90, -7, 91, 5], [96, 9], [97, 25], [73, 25], [74, 9], [78, 6], [70, 6], [52, 6]], this.cel(0, -9, 0, 22, "#a9afc8", "#4b4d68", 0.4), 3.8);
        this.shape(c, [[70, 20], [100, 20], [100, 26], [70, 26]], this.palette.trim, 3.4);
        this.flat(c, [[75, 23.5], [95, 23.5], [95, 28], [85, 31, 75, 28]], "#ff7a2e");
      });
    },
  });
}
