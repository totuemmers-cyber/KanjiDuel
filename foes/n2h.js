/* Kanji Duel — more N2 enemies: Ippon-datara, Goemon. The place: a burning castle at night. */
"use strict";
{
  const lerp = (a, b, e) => a + (b - a) * e;
  const mid = (a, b, e = 0.5) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
  const fallen = (f, r) => (f.state === "defeat" ? clamp(-r.tilt / 1.45, 0, 1) : 0);
  /* 0 at rest, 1 in the middle of an attack */
  const busy = (f, a = 0.07, b = 0.16) => (f.state === "attack" ? clamp(Math.min(f.t / a, (f.dur - f.t) / b), 0, 1) : 0);
  /* the falling body is turned; this leads back to the ground's own frame */
  const world = (f, c, S, draw) => { c.save(); c.rotate(-S.r.tilt); c.translate(-f.offset(S.r), -S.r.lift); draw(); c.restore(); };
  /* hard-edged star with n points */
  const star = (n, R, k, turn = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = turn + i * Math.PI / n, d = i % 2 ? R * k : R * (i % 4 ? 0.72 : 1); return [Math.cos(a) * d, Math.sin(a) * d]; });
  const spark = (f, c, x, y, R, a) => { if (R > 0.6) f.at(c, x, y, a, () => { f.flat(c, star(4, R, 0.3), "#ff7a1f"); f.flat(c, star(4, R * 0.6, 0.34), "#fff0a0"); }); };
  /* a wisp of smoke, k = 0-1 along its short life */
  const wisp = (f, c, x, y, k, s, col) => { if (f.mode !== "ink") return; c.globalAlpha = f.alpha * 0.75 * Math.sin(k * Math.PI); const u = Math.sin(k * 5) * 4 * s; f.line(c, [[x, y - k * 16], [x + 7 * s + u, y - 9 * s - k * 18, x + u, y - 17 * s - k * 22], [x - 7 * s + u, y - 25 * s - k * 24, x + 2 * s + u, y - 34 * s - k * 28]], col, 3.4 * (1.2 - k * 0.6)); c.globalAlpha = f.alpha; };

  /* ===== Ippon-datara: one eye, one leg, one hammer ===== */
  const SOOT = "#50546c", COAL = "#282a3c", HOT = "#ff7a1f", WHITEHOT = "#ffe58a", ASH = "#efe2c8", CINDER = "#a49cab", SLAG = "#665d70";
  /* a glowing crack: ember line with a white-hot heart */
  const crack = (f, c, pts, w, k) => { f.line(c, pts, "#b23a10", w + 1.8); f.line(c, pts, k > 0.5 ? HOT : "#e0560f", w); if (k > 0.25) f.line(c, pts, WHITEHOT, w * 0.42); };
  defineFoe({
    id: "ippondatara", level: "n2", temper: "heavy", name: "一本", sub: "IPPON-DATARA · THE DEMON SMITH", call: "HIM", size: 1.05,
    intro: "One eye, one leg, and a name that starts with 一. That was the easy part. He forges the hard kanji himself and tests them on visitors.",
    colors: { foe: "#ff7a1f", deep: "#7a2408", glow: "#ffe0a8", slab: "#4a1c10", under: "#1c1218", name: "#ffd98a" },
    palette: { robe: "#50546c", trim: "#a8642f", skin: "#50546c", helm: "#efe2c8", crest: "#ff7a1f", cloth: "#efe2c8" },
    crest: [
      { fill: "#a49cab", stroke: "#1c1218", "stroke-width": "3", d: "M19.9 30-4.5 28 8.6 14-4.5-4 18 0 19.9-20 36.8-8 50-24 63.2-8 80.1-20 82 0 104.5-4 91.4 14 104.5 28 80.1 30Z" },
      { fill: "#ff7a1f", d: "M-4.5 28 4.9 19 8.6 28ZM-4.5-4 4.9-2 3.9 7ZM19.9-20 26.5-14 19-9ZM50-24 56.6-16 43.4-16ZM80.1-20 81-9 73.5-14ZM104.5-4 96.1 7 95.1-2ZM104.5 28 91.4 28 95.1 19Z" },
      { fill: "#efe2c8", stroke: "#1c1218", "stroke-width": "3", d: "M16 22-4 34-6 46 8 42 6 56 18 38Z" },
      { fill: "#50546c", stroke: "#1c1218", "stroke-width": "3", d: "M18 26Q50 0 82 26L84 58Q80 84 50 90 20 84 16 58Z" },
      { fill: "#282a3c", d: "M50 13Q68 14 82 26L84 58Q80 84 50 90Z", opacity: ".6" },
      { fill: "#1f161f", stroke: "#1c1218", "stroke-width": "2", d: "M14 58 28 68 50 64 72 68 86 58 90 76 80 78 78 92 66 88 60 102 50 92 40 102 34 88 22 92 20 78 10 76Z" },
      { fill: "#ff7a1f", d: "M10 76 20 78 19 70ZM22 92 34 88 28 80ZM40 102 50 92 42 86ZM60 102 50 92 58 86ZM78 92 66 88 72 80ZM90 76 80 78 81 70Z" },
      { fill: "#8a3216", d: "M50 24Q78 24 80 43 76 63 50 63 24 63 20 43 22 24 50 24Z" },
      { fill: "#fff6dc", stroke: "#1c1218", "stroke-width": "3.5", d: "M25 44Q34 27 50 27 66 27 75 44 66 60 50 60 34 60 25 44Z" },
      { fill: "#ffb45e", d: "M50 32A12 12 0 1 0 50 56 12 12 0 1 0 50 32Z" },
      { fill: "#1c1218", d: "M50 38.5A5.5 5.5 0 1 0 50 49.5 5.5 5.5 0 1 0 50 38.5Z" },
      { fill: "#1c1218", d: "M12 28 34 26 50 34 66 26 88 28 76 38 60 37 50 42 40 37 24 38Z" },
      { fill: "#efe2c8", stroke: "#1c1218", "stroke-width": "3", d: "M14 18Q50-4 86 18V31Q50 12 14 31Z" },
      { fill: "#4a5a94", d: "M27 11 34 8 29 22 21 26ZM46 5H54L52 19H44ZM66 8 73 11 77 25 70 22Z" },
      { fill: "#d8430f", stroke: "#1c1218", "stroke-width": "3", d: "M30 72Q50 67 70 72L66 82Q50 86 34 82Z" },
      { fill: "#e9e0cf", d: "M33 81 37 66 42 82ZM67 81 63 66 58 82Z" },
    ],
    build: { leg: [36, 34], arm: [35, 35], spine: 57, neck: 17, chains: [[1.56, -16, 6, 8, 0.9], [1.5, -16, 5, 8, 0.55]], gap: 164, size: 1, hop: 44, drop: [108, -12, -2.93] },
    poses: {
      idle:   pose(-5, -83, 0.05, 0.02, 55, -97, -1.26, 22, 0, -18, 0, -57, -102),
      coil:   pose(-14, -56, -0.16, 0.14, 0, -166, -2.5, 22, 0, -20, 0, -12, -156),
      dash:   pose(6, -76, 0.24, -0.1, 28, -180, -2.2, 30, -22, -10, -22, 14, -172),
      strike: pose(10, -58, 0.46, -0.28, 84, -112, 0.12, 34, 0, -6, 0, 66, -112),
      follow: pose(12, -51, 0.6, -0.36, 82, -84, 0.3, 34, 0, -6, 0, 66, -88),
      hit:    pose(-16, -70, -0.34, -0.25, 34, -116, -1.95, 16, -4, -24, -4, -60, -128),
      win:    pose(-7, -83, -0.06, -0.1, 60, -96, 1.52, 20, 0, -20, 0, -32, -86),
      fall:   pose(15, -70, -0.18, -0.4, 34, -84, 0, 34, -4, 0, -4, 38, -138),
    },
    draw(c, S) {
      const { P, B } = S, still = calm(), now = still ? 0 : this.clock, atk = this.state === "attack" ? this.t : -1, held = this.holds(), down = fallen(this, S.r), two = busy(this), out = this.state === "defeat" && this.t > 0.4;
      // now and then he hops on the spot: one leg gets tired
      const beat = (now % 3.4) / 0.62, keep = still ? 0 : this.state === "idle" ? clamp(this.t / 0.3, 0, 1) : this.state === "attack" ? clamp(1 - this.t / 0.08, 0, 1) : 0, on = beat < 1 ? keep : 0;
      const up = on * 13 * Math.max(0, Math.sin((beat - 0.25) * 2 * Math.PI)), sink = on * 7 * (beat < 0.25 ? Math.sin(beat * 4 * Math.PI) : beat > 0.75 ? Math.sin((beat - 0.75) * 4 * Math.PI) : 0);
      const r = { ...S.r, hy: S.r.hy + sink, wy: S.r.wy + sink * 0.7, oy: S.r.oy + sink * 0.7 };
      const spine = (x, u) => [r.hx + Math.sin(r.torso) * u + Math.cos(r.torso) * x, r.hy - Math.cos(r.torso) * u + Math.sin(r.torso) * x], Q = { ...S, r, spine }, hs = spine(2, B.spine + B.neck), head = [hs[0] + Math.sin(r.head) * 8, hs[1]];
      const pulse = still ? 0.7 : out ? 0 : 0.65 + 0.35 * Math.sin(now * 3.1), flick = (i) => (out ? 0 : still ? 0.7 : 0.5 + 0.5 * Math.sin(now * 3.1 + i * 1.9));
      const b = (x) => (x < 0 ? x * (1 - 0.3 * down) : x);                 // his back flattens on the ground
      c.save(); c.translate(0, -up);
      if (down) this.cloth.forEach((l) => l.forEach((p) => { if (p.y > -7) p.y = -7; }));        // the knot comes to rest on the ground
      this.ribbon(c, S, 1, 8, 11, "#b8a78f", null); this.ribbon(c, S, 0, 8, 13, ASH, "#c4b399");
      const grip = [r.wx, r.wy], ax = Math.cos(r.wa), ay = Math.sin(r.wa), butt = [r.wx - ax * 19, r.wy - ay * 19], to = mid([r.ox, r.oy], butt, two);
      const fist = (h, a, col) => this.at(c, h[0], h[1], a, () => { this.shape(c, [[-9, -9], [0, -12, 9, -9], [12, 0, 9, 9], [0, 12, -9, 9], [-12, 0, -9, -9]], col, 3.8); for (const x of [-5, 0, 5]) this.line(c, [[x, -8], [x + 0.6, 1]], INK, 1.8); });
      const embers = (arm, i) => this.at(c, arm.el[0], arm.el[1], Math.atan2(arm.h[1] - arm.el[1], arm.h[0] - arm.el[0]), () => {
        crack(this, c, [[3, -5], [9, -2], [13, -7], [20, -1], [26, -5]], 2.6, flick(i)); crack(this, c, [[9, -2], [12, 5], [18, 7]], 2.2, flick(i + 1)); crack(this, c, [[20, -1], [23, 5]], 2, flick(i + 2)); });
      const far = this.arm(c, Q, -20, to, 16, 13, COAL, COAL, to[0] < -44 ? -1 : 1);
      embers(far, 3); fist(far.h, Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]), COAL);
      // tongs in the belt, behind him
      if (down < 0.5) this.at(c, ...spine(b(-20), 2), Math.PI - 0.95 + r.torso + down * 1.2, () => {
        for (const s of [1, -1]) this.shape(c, [[-22, s * 3 - 2], [6, s * 2 - 2], [20, s * 9 - 2, 36, s * 2 - 2], [37, s * 2 + 2], [20, s * 9 + 3, 6, s * 2 + 2], [-22, s * 3 + 2]], s > 0 ? "#8d93ae" : "#626784", 3);
        this.ball(c, 7, 0, 3.6, "#c3c9dc", 2.8);
      });
      /* the one leg */
      const F = [(r.fx + r.bx) / 2, r.fy], hip = [r.hx, r.hy + 2], an = [F[0] - 8, F[1] - 15], kn = joint(hip[0], hip[1], an[0], an[1], B.leg[0], B.leg[1], -1), x = F[0], y = F[1];
      this.limb(c, kn, an, 17.5, 13, SOOT, 1.22);
      this.shape(c, [[x - 23, y - 15], [x - 31, y - 9, x - 27, y], [x + 38, y], [x + 43, y - 9, x + 33, y - 13], [x + 18, y - 17, x + 7, y - 25], [x - 8, y - 28, x - 21, y - 23]], this.cel(0, -26, 0, 0, SOOT, COAL, 0.62));
      for (const [k, w] of [[37, 7], [27, 5.4], [18.5, 4.8]]) { this.shape(c, [[x + k - w, y], [x + k - w - 1, y - 10, x + k, y - 11], [x + k + w + 1, y - 10, x + k + w, y]], SOOT, 3); this.flat(c, [[x + k + 0.5, y - 7], [x + k + w, y - 7, x + k + w - 1, y - 1.6], [x + k, y - 2]], ASH); }
      crack(this, c, [[x - 16, y - 7], [x - 9, y - 12], [x - 3, y - 7], [x + 5, y - 12]], 2.2, flick(5));
      this.at(c, an[0], an[1], Math.atan2(an[1] - kn[1], an[0] - kn[0]) - Math.PI / 2, () => { this.shape(c, [[-15, -11], [15, -11], [15, -2], [0, 2, -15, -2]], "#c9a35c", 3.4); for (const k of [-9, -3, 3, 9]) this.line(c, [[k - 2, -10], [k + 2, -2]], "#6d4c1e", 1.8); });
      this.limb(c, hip, kn, 26, 17.5, "#a8323a", 1);                      // short breeches with one opening
      this.at(c, kn[0], kn[1], Math.atan2(kn[1] - hip[1], kn[0] - hip[0]) - Math.PI / 2, () => this.shape(c, [[-19, -9], [19, -9], [21, 0], [14, -2], [8, 4], [1, -1], [-6, 4], [-12, -2], [-21, 1]], "#6a1f2c", 3.4));
      /* the torso of a man who has lifted anvils for eight hundred years */
      this.at(c, r.hx, r.hy, r.torso, () => {
        const cut = "#1d141d";
        this.shape(c, [[b(-25), 2], [b(-46), -26, b(-41), -50], [b(-28), -72, 10, -68], [46, -62, 43, -34], [36, -8, 25, 2]], this.cel(-42, 0, 44, 0, COAL, SOOT, 0.36));
        this.line(c, [[-22, -36], [-10, -25, 4, -32], [22, -24, 36, -37]], cut, 2.6); this.line(c, [[4, -54], [5, -33]], cut, 2.4);
        this.flat(c, [[33, -58], [42, -46, 38, -28], [36, -44, 27, -58]], "#7f86a6");
        crack(this, c, [[-34, -46], [-27, -42], [-29, -34], [-22, -29]], 2.2, flick(6));
        crack(this, c, [[31, -20], [26, -14], [30, -8]], 2, flick(7));
        // apron: bib, strap, scorched holes
        this.line(c, [[-13, -36], [-20, -58, -15, -69]], INK, 7.4); this.line(c, [[-13, -36], [-20, -58, -15, -69]], "#8a4a22", 3.6);
        this.line(c, [[23, -36], [27, -52, 17, -68]], INK, 7.4); this.line(c, [[23, -36], [27, -52, 17, -68]], "#8a4a22", 3.6);
        this.shape(c, [[-17, -39], [5, -34, 27, -39], [30, -4], [-22, -4]], this.cel(-20, 0, 30, 0, "#6b3718", "#b86c33", 0.4));
        this.line(c, [[-13, -33], [5, -28.5, 24, -33]], "#f0c07a", 1.8);
        this.ball(c, -14, -36, 3, "#c3c9dc", 2.4); this.ball(c, 24, -36, 3, "#c3c9dc", 2.4);
      });
      this.at(c, r.hx, r.hy, r.torso * 0.45, () => {
        const w = still ? 0 : Math.sin(now * 2.2) * 1.4 - two * 4;
        this.shape(c, [[-22, -8], [-26 + w, 15], [-19 + w, 21], [-10 + w, 18], [-2 + w, 24], [8 + w, 20], [18 + w, 24], [28 + w, 16], [30, -8]], this.cel(-24, 0, 30, 0, "#6b3718", "#b86c33", 0.42));
        this.flat(c, [[-8, 8], [-3, 4], [2, 8], [0, 14], [-6, 14]], INK); this.line(c, [[-8, 8], [-3, 4], [2, 8]], pulse > 0.3 ? HOT : "#4a2412", 2);
        this.flat(c, [[17, 11], [21, 9], [23, 13], [20, 17], [16, 15]], INK); this.line(c, [[17, 11], [21, 9], [23, 13]], pulse > 0.5 ? HOT : "#4a2412", 1.8);
        this.line(c, [[7, 3], [8 + w, 18]], "#6b3718", 2);
      });
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[b(-27), -9], [3, -5, 32, -9], [32, 1], [3, 5, b(-27), 1]], this.cel(-26, 0, 32, 0, "#a3823e", "#e8c56a", 0.4), 3.6);
        for (let k = -20; k < 30; k += 8) this.line(c, [[k, -6], [k + 5, 3]], "#7a5a22", 2);
      });
      if (atk > 0.21 && atk < 0.38 && !still) this.at(c, r.wx + ax * 68 - ay * 30, r.wy + ay * 68 + ax * 30, 0.2 + atk, () => { const k = 1 - (atk - 0.21) * 4.6; this.flat(c, star(9, 64 * k, 0.52), HOT); this.flat(c, star(9, 48 * k, 0.52), WHITEHOT); this.flat(c, star(9, 32 * k, 0.55), "#ffffff"); });
      if (held) this.weapon(c, r.wx, r.wy, r.wa);
      if (two > 0.6) fist(far.h, r.wa, COAL);
      // neck, near arm, head
      this.limb(c, spine(4, B.spine - 5), [head[0] + 3, head[1] + 8], 16, 14, COAL, 1);
      const near = this.arm(c, Q, 23, grip, 17, 13.4, SOOT, SOOT);
      this.line(c, [mid(near.sh, near.el, 0.55), mid(near.sh, near.el, 0.86)], "#1d141d", 2.4);
      embers(near, 0); fist(near.h, held ? r.wa : 0.4, SOOT);
      this.at(c, head[0] + 9, head[1] - 4, r.torso * 0.3 + r.head, () => {
        c.scale(1.16, 1.16);
        const ouch = this.state === "hit" || (this.state === "defeat" && !out), roar = atk > 0.1 && atk < 0.5, smug = this.state === "win", blink = !still && this.state === "idle" && now % 4.1 < 0.13, sway = still ? 0 : Math.sin(now * 2.4) * 1.2;
        // hair of cinders, still alight at the tips
        const hair = [[19, -14], [24, -26], [14, -25], [12, -36], [4, -27], [-4, -38], [-9, -27], [-20, -35], [-20, -23], [-34, -26], [-27, -14], [-39, -9], [-24, -2]].map((p, i) => (i % 2 ? [p[0] - sway * 0.8, p[1] + sway * 0.5] : p)).map((p) => (p[0] < 0 ? [p[0] * (1 - 0.3 * down), p[1]] : p));
        this.shape(c, hair, this.cel(-36, 0, 22, -20, SLAG, CINDER, 0.36), 3.8);
        for (let i = 1; i < 12; i += 2) this.flat(c, [hair[i], mid(hair[i], hair[i - 1], 0.42), mid(hair[i], [0, -10], 0.14), mid(hair[i], hair[i + 1], 0.42)], out ? "#6f6470" : flick(i) > 0.35 ? HOT : "#c4430f");
        for (const l of [[[3, -23], [0, -29, -3, -32]], [[-10, -22], [-14, -27, -17, -29]], [[-19, -15], [-25, -19, -28, -21]], [[12, -23], [13, -28, 12, -31]]]) this.line(c, l.map((p) => p.map((v, i) => (i % 2 || v > 0 ? v : v * (1 - 0.34 * down)))), "#51485c", 2);
        this.ball(c, -17, -10, 5, "#c4b399", 3.2);                           // knot of the cloth
        this.shape(c, [[-15, -10], [2, -22, 20, -12], [25, -4], [23, 9], [16, 19, 4, 19], [-13, 15, -15, -10]], this.cel(-15, 0, 24, 0, COAL, SOOT, 0.34));
        this.shape(c, [[-11, -4], [-20, -9], [-31, -8], [-24, 0], [-20, 8, -11, 8]], COAL, 3.2); this.line(c, [[-24, -5], [-17, -3, -14, 3]], INK, 1.8);
        // beard, singed at the ends
        const tips = [[-19, 19], [-15, 30], [-5, 33], [3, 41], [12, 33], [21, 30], [26, 19]], gaps = [[-15, 21], [-10, 25], [-1, 28], [8, 29], [15, 25], [21, 20]], beard = [[-15, 2]];
        tips.forEach((p, i) => { beard.push([p[0] + sway * (i % 2 ? 1 : 0.6), p[1]]); if (gaps[i]) beard.push(gaps[i]); });
        this.shape(c, [...beard, [23.5, 4], [17, 9, 7, 7], [-7, 9, -15, 2]], "#1f161f", 3.4);
        tips.forEach((p, i) => { const q = [p[0] + sway * (i % 2 ? 1 : 0.6), p[1]], g0 = gaps[i - 1] || [p[0] + 3, p[1] - 9], g1 = gaps[i] || [p[0] - 3, p[1] - 9]; this.flat(c, [q, mid(q, g0, 0.62), mid(q, [5, 8], 0.17), mid(q, g1, 0.62)], out ? "#6f6470" : flick(i) > 0.4 ? HOT : "#c4430f"); });
        for (const l of [[[-9, 12], [-10, 18, -8, 22]], [[0, 21], [0, 25, 2, 29]], [[13, 20], [14, 23, 13, 26]]]) this.line(c, l, "#565a78", 2);
        // mouth: there is a fire in there
        const fang = (x, y, l, t) => this.flat(c, [[x - 2.6, y], [x + 2.6, y], [x + t, y - l]], "#e9e0cf"), fire = out ? "#1c1218" : "#d8430f", heart = out ? "#3a2a34" : "#ffc04a";
        if (roar || ouch) { this.flat(c, [[-6, 11], [0, 9], [7, 10], [14, 8.6], [19, 11], [17, 22], [7, 24], [-4, 22]], "#2a0a0c"); this.flat(c, [[-4, 12.5], [7, 11, 17, 12], [15.6, 20.5], [7, 22, -2.6, 20.6]], fire); this.flat(c, [[0, 15], [7, 13, 13.6, 15], [12.4, 20], [7, 21, 1.4, 20]], heart); fang(-1.4, 21.6, 8.6, -1); fang(14.6, 21.6, 8.6, 1); for (const k of [3, 10]) this.flat(c, [[k - 2.2, 10], [k + 2.2, 9.6], [k, 14.4]], "#e9e0cf"); }
        else { const g = smug ? 3 : 0; this.flat(c, [[-6, 12 - g], [7, 11.6 + g, 19, 11 - g], [16.6, 17], [7, 19, -3, 17.4]], "#2a0a0c"); this.flat(c, [[-3.6, 13.4 - g * 0.6], [7, 13 + g, 17, 12.4 - g * 0.6], [15.4, 16], [7, 17.4, -2, 16.2]], fire); fang(-0.6, 17, 9, -1.4); fang(14.4, 16.6, 8.6, 1.4); if (!smug) fang(7, 17.8, 3.6, 0); }
        // the eye, bleached by the furnace, in its ring of old burns
        this.flat(c, [[-8, -3], [-6, -14, 8, -14], [21, -14, 22.5, -3], [20, 8, 8, 8], [-6, 8, -8, -3]], "#8a3216");
        crack(this, c, [[-7, 2], [-11, 5], [-9, 9]], 2, flick(8)); crack(this, c, [[20.5, 2], [22.4, 6]], 1.8, flick(9));
        if (out || ouch || blink) { this.flat(c, [[-5.5, -3], [0, -12, 8, -12], [16, -12, 20.5, -3], [16, 6, 8, 6], [0, 6, -5.5, -3]], out ? "#9ba0ba" : "#6f7490"); this.flat(c, [[-5.5, -3], [0, -12, 8, -12], [2, -8, 1, -2], [2, 4, 5, 6], [-1, 4, -5.5, -3]], SOOT); }
        if (out) { this.line(c, [[-4.5, -3], [8, 7, 19.5, -3]], INK, 3.4); for (const [k, m] of [[0, 1.4], [8, 3], [15.5, 1]]) this.line(c, [[k, m], [k + (k - 8) * 0.2, m + 4]], INK, 2.2); }
        else if (ouch) { this.line(c, [[-3, -8], [14, -2.5], [-3, 3]], INK, 3.6); this.line(c, [[19, -5.5], [17, -2.5], [19, 0.5]], INK, 2.4); }
        else if (blink) this.line(c, [[-5, -2], [8, 3, 20, -2]], INK, 3.2);
        else {
          const wide = roar ? 2 : 0, lid = smug ? 5.5 : 0;
          if (this.mode === "ink") {
            const ball = [[-5.5, -3], [0, -11.5 - wide, 8, -11.5 - wide], [16, -11.5 - wide, 20.5, -3], [16, 5.5 + wide, 8, 5.5 + wide], [0, 5.5 + wide, -5.5, -3]];
            this.flat(c, ball, "#fff6dc"); this.flat(c, [[-5.5, -3], [0, -11.5 - wide, 8, -11.5 - wide], [2, -8, 1, -2], [2, 4, 5, 5.5 + wide], [-1, 4, -5.5, -3]], "#d9c6ad");
            dot(this, c, 9.5, -3, 6, "#ffb45e"); dot(this, c, 9.5, -3, 4.2, "#ffe0ac"); dot(this, c, 10, -3, roar ? 1.7 : 2.5, INK); dot(this, c, 7.4, -5.6, 1.5, "#ffffff");
            this.line(c, [[-3, -1], [-0.5, -2.4], [1, -0.6]], "#d8501c", 1.2); this.line(c, [[19, -1.5], [17, -2], [16.6, 0]], "#d8501c", 1.2);
            if (lid) { this.flat(c, [[-6, -3], [0, -13, 8, -13], [16, -13, 21, -3], [8, -6, -6, -3]], COAL); this.line(c, [[-6, -3], [8, -6, 21, -3]], INK, 2.4); }
            this.path(c, ball); c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke();
          }
        }
        // one brow is enough
        this.flat(c, ouch ? [[-11, -16], [8, -11, 25, -15], [22, -9], [8, -6, -8, -10]] : [[-13, -14], [-2, -15, 8.5, -9], [17, -15, 26, -13], [22, -8], [15, -9, 8.5, -4], [0, -9.5, -9, -8.5]], "#1a121a");
        this.shape(c, [[6, 4], [9.6, 3.4], [15, 9.6], [9.6, 11.2], [4.6, 9.4]], SOOT, 2.4); this.line(c, [[8, 9.4], [10.4, 8.4]], INK, 1.8);
        // twisted cloth round his head
        this.shape(c, [[-17, -13], [3, -25, 24, -16], [26, -8], [4, -17, -17, -4]], this.cel(-17, 0, 25, 0, "#b8a78f", ASH, 0.34), 3.6);
        for (const [k, m] of [[-11, -13], [-3, -17], [5, -18.6], [13, -17.4], [20, -14.4]]) this.line(c, [[k + 2, m - 1.6], [k - 1.6, m + 4]], "#4a5a94", 3.2);
      });
      c.restore();
      /* fire and weight */
      if (this.mode === "ink" && !still && held) {
        const hx = r.wx + ax * 68 - ay * 24, hy = r.wy + ay * 68 + ax * 24 - up;
        for (let i = 0; i < 4; i++) { const e = (now * 0.6 + i * 0.25) % 1; spark(this, c, hx + ((i * 23) % 30) - 15 + Math.sin(e * 6 + i) * 5, hy - 10 - e * 44, 5 * (1 - e), e * 3 + i); }
        if (on && beat > 0.72) thump(this, c, x, (beat - 0.72) / 0.28, 0.6);
        if (atk > 0.21 && atk < 0.55) {
          const e = (atk - 0.21) / 0.34, cx = 156, cy = -72;
          thump(this, c, x, e, 1.4);
          for (let i = 0; i < 13; i++) { const a = -2.9 + i * 0.29, v = 34 + (30 + (i * 31) % 52) * easeOut(e); spark(this, c, cx + Math.cos(a) * v * 1.2, cy + Math.sin(a) * v + e * e * 62, (9 + (i * 5) % 7) * (1 - e * 0.85), i + e * 5); }
        }
      }
    },
    weapon(c, x, y, a) {
      const dead = this.state === "defeat" && this.t > 0.3, hot = !dead, t = this.t;
      this.at(c, x, y, a, () => {
        if (hot && this.mode === "ink") for (const [w, al] of [[30, 0.14], [21, 0.2]]) { c.globalAlpha = this.alpha * al; c.beginPath(); c.arc(68, 20, w, 0, Math.PI * 2); c.fillStyle = HOT; c.fill(); c.globalAlpha = this.alpha; }
        this.shape(c, [[-30, -3.8], [89, -4.2], [89, 4.2], [-30, 3.8]], this.cel(0, -4, 0, 4, "#6b3a1c", "#b5763c", 0.45), 3.6);
        for (const k of [-24, -17, 26, 33]) this.line(c, [[k, -3], [k + 3, 3]], ASH, 2.4);
        this.shape(c, [[50, -25], [54, -30], [82, -30], [86, -25], [86, 12], [50, 12]], this.cel(50, 0, 86, 0, "#8d93ae", "#4d5170", 0.42), 4);
        this.shape(c, [[48, 9], [88, 9], [90, 26], [86, 32], [50, 32], [46, 26]], hot ? this.cel(0, 9, 0, 32, HOT, WHITEHOT, 0.45) : this.cel(0, 9, 0, 32, "#4a4454", "#332c3c", 0.5), 4);
        if (hot) { this.flat(c, [[52, -2], [58, 3], [63, -4], [69, 4], [75, -3], [80, 3], [84, -1], [84, 10], [52, 10]], "#b23a10"); this.line(c, [[54, 28], [82, 28]], "#ffffff", 2.2); }
        this.shape(c, [[48, -21], [88, -21], [88, -14], [48, -14]], "#a9b0c8", 3);
        this.line(c, [[60, -8.5], [76, -8.5]], hot ? WHITEHOT : "#2a2434", 3);                                       // 一, his only signature
      });
      if (dead && !calm()) for (let i = 0; i < 2; i++) wisp(this, c, x + Math.cos(a) * 68 + i * 14 - 8, y + Math.sin(a) * 68 - 26, (t * 0.5 + i * 0.5) % 1, 1, "#c9bfd0");
    },
  });
  /* dust and cracks where the foot comes down; e = 0-1 */
  function thump(f, c, x, e, k) {
    for (const s of [-1, 1]) for (const over of [0, 1]) for (const [d, w] of [[50, 8], [36, 10], [62, 5]]) { const q = w * k * (1 - e) * 0.9; const p = [x + s * (d - 12 + 34 * easeOut(e)), -q * 0.6 - (d % 7) * e], col = s > 0 ? "#d8b496" : "#b08c78"; if (q > 1.5) { if (over) dot(f, c, p[0], p[1], q - 0.4, col); else f.ball(c, p[0], p[1], q, col, 3.2); } }
    if (k > 1) for (const l of [[[x - 20, 3], [x - 38, 5], [x - 46, 2], [x - 66, 6]], [[x + 26, 3], [x + 44, 6], [x + 54, 3], [x + 76, 7]]]) f.line(c, l, INK, 3 * (1 - e));
  }

  /* ===== Goemon: king of thieves, hair like a thundercloud, a pipe as long as a man ===== */
  const TEAL = "#1cb09f", DEEP = "#0c5f62", GOLD = "#f2bd45", DULL = "#a8752a", NIGHT = "#1c1a33", SILVER = "#e4ebf6", STEEL = "#8391b4", FLESH = "#efb489", SHADE = "#b5735a";
  const soft = (l) => l.slice(1).map((p, j) => (j === l.length - 2 ? p : [...p, ...mid(p, l[j + 2])]));
  /* chequers on a patch q(u, v), nx by ny fields */
  const chequer = (f, c, q, nx, ny, col) => { if (f.mode === "ink") for (let i = 0; i < nx; i++) for (let j = i % 2; j < ny; j += 2) f.flat(c, [q(i / nx, j / ny), q((i + 1) / nx, j / ny), q((i + 1) / nx, (j + 1) / ny), q(i / nx, (j + 1) / ny)], col); };
  /* gold cloud woven into the cloth */
  const puff = (f, c, x, y, k, a = 0, col = GOLD) => f.at(c, x, y, a, () => { f.flat(c, [[-11 * k, 4 * k], [-14 * k, -3 * k, -7 * k, -4 * k], [-5 * k, -11 * k, 1 * k, -7 * k], [8 * k, -10 * k, 8 * k, -3 * k], [14 * k, -2 * k, 11 * k, 4 * k]], col); f.line(c, [[-5 * k, 1 * k], [-4 * k, -5 * k, 0, -2.5 * k], [1.5 * k, 0.5 * k, -1.5 * k, 0.6 * k]], DEEP, 1.8); });
  const coin = (f, c, x, y, a, w = 7, h = 4.6) => f.at(c, x, y, a, () => { c.beginPath(); c.ellipse(0, 0, w, Math.max(1, Math.abs(h)), 0, 0, Math.PI * 2); f.shape(c, null, "#ffd65e", 2.8); if (Math.abs(h) > 2.5) f.line(c, [[-w * 0.45, 0], [w * 0.45, 0]], "#a8752a", 1.6); });
  const comb = (f, c, x, y, a, k = 1) => f.at(c, x, y, a, () => { c.scale(k, k); f.shape(c, [[-12, 2], [-11, -9, 0, -10], [11, -9, 12, 2], [10, 8], [-10, 8]], f.cel(0, -10, 0, 8, "#ffe08a", GOLD, 0.45), 3.2); f.line(c, [[-9, 1], [9, 1]], "#c22a3c", 2.2); for (const x1 of [-6, -2, 2, 6]) f.line(c, [[x1, 3], [x1, 7]], "#7a4a1c", 1.6); });
  /* burning petals: he sees blossom, others see sparks */
  const petal = (f, c, x, y, a, k, col) => { if (k > 0.1) f.at(c, x, y, a, () => f.flat(c, [[-5 * k, 0], [-1 * k, -5 * k, 5 * k, -2.4 * k], [3 * k, 0], [5 * k, 2.4 * k], [-1 * k, 5 * k, -5 * k, 0]], col)); };
  const PIPE = 114;
  /* the pipe from the hand outwards; half: 0 whole, 1 bowl end, 2 mouth end */
  const pipe = (f, c, x, y, a, half, lit) => f.at(c, x, y, a, () => {
    const s = Math.cos(a) * 3; c.scale(1, Math.abs(s) < 0.12 ? 0.12 : clamp(s, -1, 1));                    // the bowl always opens upwards
    const metal = (y0, y1) => f.cel(0, y0, 0, y1, SILVER, STEEL, 0.5), l = half === 1 ? 16 : -58, r = half === 2 ? 12 : 98;
    if (half !== 1) f.shape(c, [[-60, -2.4], [-32, -4.6], [-32, 4.6], [-60, 2.4]], metal(-4, 4), 3.4);
    const cut = [[r, -5.4], [r - 5, -1.5], [r + 3, 1], [r - 3, 5.4]], cut0 = [[l, 5.4], [l + 6, 2], [l - 3, -1], [l + 3, -5.4]];
    f.shape(c, [...(half === 1 ? cut0 : [[-36, 5.4], [-36, -5.4]]), ...(half === 2 ? cut : [[r, -5.4], [r, 5.4]])], metal(-5, 5), 3.6);
    if (half !== 1) for (const k of [-34, -22]) f.shape(c, [[k, -6.4], [k + 5, -6.4], [k + 5, 6.4], [k, 6.4]], GOLD, 2.8);
    if (half === 2) return;
    for (const k of [28, 41, 54]) f.line(c, [[k, 3], [k + 3, -4, k + 6, 0], [k + 8, 3, k + 10, -2]], "#5f6d94", 1.8);
    c.translate(16, 0);
    f.shape(c, [[64, -6.6], [69, -6.6], [69, 6.6], [64, 6.6]], GOLD, 2.8);
    f.shape(c, [[78, -7], [84, -8, 86, -16], [111, -16], [113, 2, 102, 8], [92, 12, 78, 7]], metal(-16, 10), 3.8);
    f.shape(c, [[80, -30], [116, -30], [112, -13], [84, -13]], f.cel(80, 0, 116, 0, STEEL, SILVER, 0.36), 3.8);
    f.shape(c, [[77, -35], [119, -35], [119, -28], [77, -28]], f.cel(77, 0, 119, 0, DULL, GOLD, 0.36), 3.4);
    f.shape(c, [[82, -35], [85, -42, 92, -39], [97, -46, 103, -40], [111, -43, 114, -35]], lit ? "#ff7a1f" : "#4a4454", 3); if (lit) f.flat(c, [[88, -35], [92, -39, 97, -37], [101, -41, 107, -35]], "#ffe58a");
    f.line(c, [[90, -25], [90, -17]], "#5f6d94", 1.8); f.line(c, [[98, -25], [98, -17]], "#5f6d94", 1.8); f.line(c, [[106, -25], [106, -17]], "#5f6d94", 1.8);
  });
  const bowlAt = (r) => { const s = clamp(Math.cos(r.wa) * 3, -1, 1), h = -38 * s; return [r.wx + Math.cos(r.wa) * PIPE - Math.sin(r.wa) * h, r.wy + Math.sin(r.wa) * PIPE + Math.cos(r.wa) * h]; };
  defineFoe({
    id: "tozoku", level: "n2", temper: "steady", name: "盗賊", sub: "GOEMON · THE BANDIT KING", call: "HIM", size: 1.05,
    intro: "He admires the burning castle like a cherry tree in bloom. Its gold is his already. Next he steals every kanji you have not nailed down.",
    colors: { foe: "#22c7b0", deep: "#0c5a5e", glow: "#d8fff2", slab: "#0a464c", under: "#171428", name: "#ffd873" },
    palette: { robe: "#1cb09f", trim: "#f2bd45", skin: "#efb489", helm: "#1c1a33", crest: "#f2bd45", cloth: "#f2bd45" },
    crest: [
      { fill: "#1c1a33", stroke: "#0d0a1c", "stroke-width": "3", d: "M28.7 70Q18.8 74 7.4 70 13.9 62 13.9 54 4.1 54-4.1 46 5.7 42 7.4 34-2.5 30-7.4 18 4.1 20 9 14 2.4 4 2.4-8 13.9-2 20.5 0 20.5-12 27-22 32-12 38.5-10 43.4-20 50-26 56.6-20 61.5-10 68-12 73-22 79.5-12 79.5 0 86.1-2 97.6-8 97.6 4 91 14 95.9 20 107.4 18 102.5 30 92.6 34 94.3 42 104.1 46 95.9 54 86.1 54 86.1 62 92.6 70 81.2 74 71.3 70Z" },
      { fill: "#5a67a8", d: "M7.4 45Q15.6 44 20.5 48 13.9 50 7.4 45ZM2.4 24Q12.3 24 19.7 32 10.6 32 2.4 24ZM10.6 0Q20.5 4 25.4 14 15.6 10 10.6 0ZM92.6 45Q84.4 44 79.5 48 86.1 50 92.6 45ZM97.6 24Q87.7 24 80.3 32 89.4 32 97.6 24ZM89.4 0Q79.5 4 74.6 14 84.4 10 89.4 0ZM28.7-12Q35.2-4 36.9 6 30.3 0 28.7-12ZM71.3-12Q64.8-4 63.1 6 69.7 0 71.3-12Z" },
      { fill: "#f2bd45", stroke: "#0d0a1c", "stroke-width": "2.5", d: "M34 12Q36-4 50-4 64-4 66 12L62 20H38Z" },
      { fill: "#efb489", d: "M22 34Q50 14 78 34L77 62Q72 84 50 92 28 84 23 62Z" },
      { fill: "#b5735a", d: "M50 24Q66 24 78 34L77 62Q72 84 50 92Z", opacity: ".55" },
      { fill: "#2a3f7a", d: "M23 60Q32 70 50 66 68 70 77 60 72 84 50 92 28 84 23 60Z", opacity: ".32" },
      { fill: "#1c1a33", d: "M20 32Q50 14 80 32L74 34 62 28 50 36 38 28 26 34ZM16 40 24 42 27 64 20 62ZM84 40 76 42 73 64 80 62Z" },
      { fill: "#2f7fd0", d: "M20 28 30 36 26 40ZM80 28 70 36 74 40Z" },
      { fill: "#0d0a1c", d: "M14 26Q34 32 47 46L46 53Q34 44 22 44L27 39ZM86 26Q66 32 53 46L54 53Q66 44 78 44L73 39Z" },
      { fill: "#fffaf0", d: "M28 51Q38 46 45 55 36 61 30 57ZM72 51Q62 46 55 55 64 61 70 57Z" },
      { fill: "#0d0a1c", d: "M38 50A4 4 0 1 0 38 58 4 4 0 1 0 38 50ZM62 50A4 4 0 1 0 62 58 4 4 0 1 0 62 50Z" },
      { fill: "#5a0d14", d: "M30 70Q50 76 72 66 70 84 52 84 36 84 30 70Z" },
      { fill: "#fffaf0", d: "M34 73Q52 78 69 69L67 76Q52 82 37 77Z" },
    ],
    build: { leg: [31, 32], arm: [34, 34], spine: 53, neck: 15, chains: [[0.08, -26, 7, 8, 0.6]], gap: 182, size: 1, hop: 20, drop: [142, -9, 3.13] },
    poses: {
      idle:   pose(-6, -76, -0.06, -0.02, 37, -102, -2.9, 32, 0, -32, 0, -46, -80),
      coil:   pose(-20, -66, -0.22, 0.12, 6, -160, -3.04, 30, 0, -46, 0, -58, -96),
      dash:   pose(10, -74, 0.22, -0.1, 34, -172, -2.1, 46, -16, -44, -12, -62, -126),
      strike: pose(14, -64, 0.46, -0.26, 78, -110, 0.14, 56, 0, -50, 0, -52, -136),
      follow: pose(16, -58, 0.58, -0.32, 78, -80, 0.32, 56, 0, -50, 0, -56, -124),
      hit:    pose(-18, -72, -0.34, -0.24, 34, -114, -2.05, 28, -5, -42, 0, -62, -126),
      win:    pose(-6, -82, -0.1, -0.1, 37, -109, -2.88, 34, -32, -30, 0, -84, -96),
      fall:   pose(15, -72, -0.1, -0.3, 35, -92, 0, 34, -2, 6, 0, 38, -140),
    },
    draw(c, S) {
      const { r, B, spine } = S, still = calm(), now = still ? 0 : this.clock, atk = this.state === "attack" ? this.t : -1, held = this.holds(), down = fallen(this, r), won = this.state === "win", out = this.state === "defeat" && this.t > 0.4, two = busy(this);
      const b = (x) => (x < 0 ? x * (1 - 0.35 * down) : x), breeze = still ? 0 : Math.sin(now * 2.1);
      if (this.mode === "ink" && !still && held) for (let i = 0; i < 6; i++) {          // sparks drift by like petals
        const e = (now * 0.16 + i * 0.173) % 1; c.globalAlpha = this.alpha * Math.min(1, e * 6, (1 - e) * 6); petal(this, c, 92 - e * 190 + Math.sin(e * 11 + i) * 9, -196 + ((i * 47) % 90) + e * 74, e * 9 + i, 1 + (i % 3) * 0.25, i % 2 ? "#ff9d4a" : "#ffb8a8"); }
      c.globalAlpha = this.alpha;
      if (won) world(this, c, S, () => loot(this, c, 32, clamp(this.t / 0.16, 0, 1)));
      if (this.state === "defeat") world(this, c, S, () => {
        const q = clamp((this.t - 0.1) / 0.5, 0, 1), fall = (x0, y0, x, y) => [lerp(x0, x, q), lerp(y0, y, q * q) - Math.sin(q * Math.PI) * 34];
        const m = fall(20, -90, 74, 1); pipe(this, c, m[0], m[1], 0.05 - (1 - q) * 6, 2);
      });
      /* arms */
      const armTo = (sx, h, near) => {
        const arm = this.arm(c, S, sx, h, 15, 9, near ? TEAL : DEEP, near ? FLESH : SHADE, h[0] < -48 ? -1 : 1), g = [Math.sin(r.tilt), Math.cos(r.tilt)], { sh, el } = arm, w = 17, k = (near ? 25 : 29) - 9 * down;
        const L = Math.hypot(arm.h[0] - el[0], arm.h[1] - el[1]) || 1, u = [(arm.h[0] - el[0]) / L, (arm.h[1] - el[1]) / L];
        const t = near ? 1 : clamp(u[0] * 3, -1, 1); let o = [-u[1] * t * 0.85 + g[0] * 0.5, u[0] * t * 0.85 + g[1] * 0.5]; const ol = Math.hypot(o[0], o[1]) || 1; o = [o[0] / ol, o[1] / ol];
        const e = [arm.h[0] - u[0] * 11, arm.h[1] - u[1] * 11], a = [e[0] - o[0] * w * 0.62, e[1] - o[1] * w * 0.62], z = [e[0] + o[0] * k - u[0] * 5, e[1] + o[1] * k - u[1] * 5];
        this.shape(c, [[sh[0] - o[0] * w - u[0] * 4, sh[1] - o[1] * w - u[1] * 4], [el[0] - o[0] * w * 1.15, el[1] - o[1] * w * 1.15, a[0], a[1]], z, [el[0] + o[0] * k * 1.05, el[1] + o[1] * k * 1.05, sh[0] + o[0] * w * 1.3, sh[1] + o[1] * w * 1.3], [sh[0] - w, sh[1] + 2]], near ? TEAL : DEEP);
        const q = (p, v) => [lerp(a[0], z[0], p) - u[0] * v * 13, lerp(a[1], z[1], p) - u[1] * v * 13];
        this.shape(c, [q(0, 0), q(1, 0), q(1, 1), q(0, 1)], near ? GOLD : DULL, 3); chequer(this, c, q, 5, 2, NIGHT);
        const m = mid(mid(a, z, 0.56), mid(sh, el, 0.8), 0.52); puff(this, c, m[0], m[1], near ? 1.05 : 0.9, 0, near ? GOLD : DULL);
        this.ball(c, arm.h[0], arm.h[1], 8.6, near ? FLESH : SHADE, 3.8);
        return arm;
      };
      const far = armTo(-22, [r.ox, r.oy], false);
      if (won) this.at(c, far.h[0], far.h[1], Math.atan2(far.h[1] - far.el[1], far.h[0] - far.el[0]), () => { for (const k of [-0.7, -0.25, 0.2]) this.limb(c, [4, k * 9], [15, k * 20], 3.4, 2.8, SHADE, 1); this.limb(c, [0, 5], [7, 14], 3.2, 2.8, SHADE, 1); this.ball(c, 1, 0, 7.6, SHADE, 0.1); });
      /* high clogs, white socks, bare shins */
      const leg = (fx, fy, side) => {
        const hip = [r.hx + side * 9, r.hy], kn = joint(hip[0], hip[1], fx, fy - 24, B.leg[0], B.leg[1], -1), sk = side > 0 ? FLESH : SHADE, wood = side > 0 ? "#3a2a4a" : "#241a33";
        this.limb(c, kn, [fx, fy - 22], 11, 7.4, sk, 1.2); this.limb(c, hip, kn, 15, 11.5, side > 0 ? "#3b3f77" : "#262852", 1.1);
        for (const k of [-10, 9]) this.shape(c, [[fx + k - 4, fy - 13], [fx + k + 4, fy - 13], [fx + k + 5, fy], [fx + k - 5, fy]], wood, 3.4);
        this.shape(c, [[fx - 11, fy - 27], [fx - 14, fy - 17], [fx + 19, fy - 17], [fx + 19, fy - 24, fx + 8, fy - 27]], side > 0 ? "#fdf6e6" : "#b9b0c8", 3.6);
        this.line(c, [[fx + 2, fy - 28], [fx + 9, fy - 20], [fx + 15, fy - 18]], "#d8324a", 3.4);
        this.shape(c, [[fx - 18, fy - 18], [fx + 23, fy - 18], [fx + 22, fy - 11], [fx - 17, fy - 11]], this.cel(0, 0, 1, 0, wood, wood), 3.6); this.line(c, [[fx - 15, fy - 15.6], [fx + 20, fy - 15.6]], side > 0 ? "#7a5f92" : "#4a3a5e", 2);
      };
      leg(r.bx, r.by, -1);
      /* the gown: back half, front leg, front half kicked open */
      this.at(c, r.hx, r.hy, 0, () => {
        const f = r.fx - r.hx, bk = b(r.bx - r.hx - 24), y = lerp(-r.hy - 17, -r.hy - 26, down), w = breeze * 2 - two * 7, p0 = [bk + w, y - 3], p1 = [f * 0.42, y], q = (u, v) => { const x = lerp(p0[0], p1[0], u), k = lerp(p0[1], p1[1], u) + Math.sin(u * Math.PI) * 5; return [x + (v - 1) * 1.5, k - 11 + v * 11]; };
        this.shape(c, [[b(-26), -10], [b(-40), y * 0.3, ...q(0, 0)], [lerp(p0[0], p1[0], 0.5), y + 1, ...q(1, 0)], [f * 0.4, y * 0.4, 16, -8]], this.cel(-50, 0, 16, 0, DEEP, TEAL, 0.5));
        puff(this, c, lerp(-30, -8, down), y * 0.42, 1.3, -0.1); puff(this, c, lerp(-9, 4, down), y * 0.62, 1.15, 0.1); if (down < 0.4) puff(this, c, -40, y * 0.68, 0.95, 0.1);
        this.shape(c, [q(0, 0), [lerp(p0[0], p1[0], 0.5), y + 0, ...q(1, 0)], q(1, 1), [lerp(p0[0], p1[0], 0.5), y + 11, ...q(0, 1)]], GOLD, 3.4); chequer(this, c, q, 10, 2, NIGHT);
      });
      leg(r.fx, r.fy, 1);
      this.at(c, r.hx, r.hy, 0, () => {
        const f = clamp(r.fx - r.hx, 10, 50), y = clamp(r.fy - r.hy - 40, 12, 40), w = breeze * 1.4 - two * 4, q = (u, v) => [lerp(-2 + w, f * 0.62 + 17 + w, u) + v * 1.5, y - u * 5 + v * 10 + Math.sin(u * Math.PI) * 3];
        this.shape(c, [[-6, -10], [-6, y * 0.6, ...q(0, 0)], q(1, 0), [f * 0.5 + 24, y * 0.4, 27, -10]], this.cel(-6, 0, 34, 0, DEEP, TEAL, 0.24));
        puff(this, c, 15, y * 0.42, 1.2, -0.08);
        this.shape(c, [q(0, 0), q(1, 0), q(1, 1), q(0, 1)], GOLD, 3.4); chequer(this, c, q, 6, 2, NIGHT);
      });
      /* padded shoulders, open chest */
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[b(-27), 0], [b(-50), -26, b(-44), -50], [b(-30), -70, 2, -66], [40, -66, 47, -44], [44, -18, 29, 0]], this.cel(-44, 0, 46, 0, DEEP, TEAL, 0.38));
        puff(this, c, b(-29), -34, 1.15, -0.2); puff(this, c, b(-24), -16, 0.95, 0.1); puff(this, c, 35, -20, 0.9, 0.1);
        this.shape(c, [[-10, -64], [27, -63], [30, -40, 14, -8], [2, -8], [-14, -34, -10, -64]], this.cel(-10, 0, 28, 0, SHADE, FLESH, 0.36), 3.2);
        this.line(c, [[-5, -39], [3, -32, 11, -38], [18, -32, 25, -39]], "#8a4a3e", 2.4); this.line(c, [[11, -37], [10, -14]], "#8a4a3e", 2);
        this.line(c, [[4, -26], [8, -24]], "#8a4a3e", 2); this.line(c, [[14, -24], [18, -26]], "#8a4a3e", 2);
        // collar as thick as an arm, crimson lining
        const roll = (l, side) => {
          const q = (u, v) => { const k = u * (l.length - 1), i = Math.min(l.length - 2, Math.floor(k)), p = mid(l[i], l[i + 1], k - i); return [p[0] + side * v * 11, p[1] + v * 1.5]; }, n = 8, A = [], C = [];
          for (let i = 0; i <= n; i++) { A.push(q(i / n, 0)); C.unshift(q(i / n, 1)); }
          this.shape(c, [A[0], ...soft(A), C[0], ...soft(C)], GOLD, 3.6); chequer(this, c, q, 8, 2, NIGHT); this.line(c, A, "#d8324a", 3);
        };
        roll([[-7, -66], [-10, -52], [-9, -36], [-2, -20], [5, -6]], -1); roll([[24, -65], [30, -52], [29, -36], [22, -20], [13, -6]], 1);
        // gold rope for a belt
        this.shape(c, [[b(-30), -12], [0, -7, 32, -12], [36, -5, 32, 3], [0, 8, b(-30), 3], [b(-34), -5, b(-30), -12]], this.cel(0, -12, 0, 6, "#ffd96e", DULL, 0.6), 3.8);
        for (let k = -24; k < 30; k += 9) this.line(c, [[k + 5, -9], [k + 3, -2, k - 3, 4]], "#8a5a1c", 2.4);
      });
      // knot and tassels
      this.at(c, ...spine(14, -1), r.torso * 0.4, () => {
        const w = breeze * 1.6 - two * 8;
        for (const [x, l] of [[-6, 25], [7, 21]]) { this.line(c, [[0, 2], [x * 0.6, l * 0.4, x + w, l]], INK, 8.6); this.line(c, [[0, 2], [x * 0.6, l * 0.4, x + w, l]], GOLD, 4.6); this.shape(c, [[x + w - 3.5, l - 2], [x + w + 3.5, l - 2], [x + w * 1.3 + 6, l + 13], [x + w * 1.3 - 6, l + 13]], "#ffd96e", 3); this.line(c, [[x + w - 3, l + 2], [x + w + 3, l + 2]], "#d8324a", 2.4); this.line(c, [[x + w * 1.2, l + 5], [x + w * 1.3, l + 12]], DULL, 1.6); }
        for (const s of [-1, 1]) this.shape(c, [[0, 0], [s * 8, -13, s * 18, -9], [s * 23, 0, s * 17, 6], [s * 8, 9, 0, 0]], this.cel(0, -11, 0, 8, "#ffd96e", DULL, 0.6), 3.4);
        this.ball(c, 0, 0, 6.6, "#ffd96e", 3.4);
      });
      if (atk > 0.21 && atk < 0.36 && !still) { const e = 1 - (atk - 0.21) * 5, k = [r.wx + Math.cos(r.wa) * PIPE, r.wy + Math.sin(r.wa) * PIPE]; this.at(c, k[0], k[1] - 2, 0.3, () => { this.flat(c, star(9, 60 * e, 0.52), "#ff7a1f"); this.flat(c, star(9, 44 * e, 0.52), "#fff0a0"); }); }
      if (held) this.weapon(c, r.wx, r.wy, r.wa);
      /* hair, head */
      this.limb(c, spine(4, B.spine - 5), [S.head[0] + 3, S.head[1] + 7], 11.5, 10.5, SHADE, 1);
      const headAt = (draw) => this.at(c, S.head[0] + 9, S.head[1] - 3, r.torso * 0.3 + r.head, () => { c.scale(1.12, 1.12); draw(); });
      headAt(() => {
        // a wild mass, every tuft swept up and back: [reach, angle of its tip, depth of the gap behind it]
        const tips = [[31, 0.3, 0.86], [33, -0.18, 0.8], [40, -0.56, 0.78], [41, -0.9, 0.84], [50, -1.3, 0.74], [49, -1.58, 0.82], [57, -2, 0.72], [50, -2.24, 0.84], [66, -2.62, 0.68], [52, -2.9, 0.82], [55, -3.24, 0.72], [49, -3.5, 0.84], [58, -3.86, 0.68], [45, -4.16, 0.8], [43, -4.52, 0.7]];
        const mass = (k, cx, cy, n0, n1, wave) => {
          const on = (R, a) => [cx + Math.cos(a) * R * k * (Math.cos(a) < 0 ? 1 - 0.38 * down : 1), cy + Math.sin(a) * R * k], P = [[6, 14]];
          for (let i = n0; i < n1; i++) { const [R, a0, gap] = tips[i], a = a0 + (still ? 0 : Math.sin(now * 2.3 + i * 1.3) * wave), nx = tips[i + 1]; P.push([...on(R * 0.98, a + 0.36), ...on(R, a)]); if (nx) P.push([...on(R * 0.8, a + 0.1), ...on(Math.min(R, nx[0]) * gap, a - 0.02)]); }
          return P;
        };
        this.shape(c, mass(1, -3, -8, 0, 15, 0.035), NIGHT, 4.2);
        this.flat(c, mass(0.74, -5, -7, 1, 14, 0.05), "#30346a"); this.flat(c, mass(0.56, -4, -5, 1, 14, 0.05), NIGHT);
        for (const l of [[[2, -38], [-3, -45, -10, -48]], [[-14, -37], [-23, -43, -32, -43]], [[-28, -25], [-38, -28, -46, -26]], [[-31, -9], [-41, -8, -48, -3]], [[-28, 7], [-35, 11, -39, 17]], [[14, -34], [13, -39, 9, -43]]]) this.line(c, l.map((p) => (down > 0.5 ? p.map((v, i) => (i % 2 ? v : v * 0.66)) : p)), "#7280c4", 2.6);
      });
      const near = armTo(21, [r.wx, r.wy], true);
      if (held) this.at(c, near.h[0], near.h[1], r.wa, () => { for (const k of [-3.8, 0.2, 4.2]) this.line(c, [[k, -5.6], [k + 0.5, 2]], "#8a4a3e", 1.8); });
      headAt(() => {
        const ouch = this.state === "hit" || (this.state === "defeat" && !out), roar = atk > 0.1 && atk < 0.5, blink = !still && this.state === "idle" && now % 4.3 < 0.12, paint = "#2f7fd0", cut = "#7a3f36";
        this.shape(c, [[-15, -10], [2, -21, 20, -12], [24.5, -4], [22.5, 9], [16, 19, 5, 20], [-12, 15, -15, -10]], this.cel(-15, 0, 24, -3, SHADE, FLESH, 0.34));
        if (this.mode === "ink") { c.globalAlpha = this.alpha * 0.3; this.flat(c, [[-12, 3], [-6, 9, 2, 8.4], [9, 7, 15, 7], [20, 6, 22.6, 3], [21, 15, 13, 17.4], [5, 20, -4, 15], [-10, 11, -12, 3]], "#2a3f7a"); c.globalAlpha = this.alpha; }            // shaved this morning, dark again by noon
        this.flat(c, [[-13.6, -10], [-4, -14, -4, -6], [-6, 2, -5, 9], [-11, 6, -13.6, -10]], NIGHT);
        this.shape(c, [[-10, -3], [-18, -7, -17, 3], [-15, 10, -8, 7]], SHADE, 3.2); this.ball(c, -13, 11, 3.4, GOLD, 2.6);
        // hairline with a peak
        this.shape(c, [[-17, -5], [-19, -24, 3, -25], [22, -25, 26, -6], [20, -11], [13, -14], [8, -8], [1, -14.5], [-7, -13]], NIGHT, 3); this.line(c, [[-10, -17], [2, -22, 14, -19]], "#5a67a8", 2.4);
        if (held) comb(this, c, 5, -25, 0.06, 0.86);
        // mouth
        if (roar || ouch) { this.flat(c, [[-3, 9.5], [8, 7, 18.6, 9], [18, 19, 8, 19], [-1, 18.6, -3, 9.5]], "#5a0d14"); this.flat(c, [[-1.6, 10], [8, 7.8, 17.4, 9.6], [16.6, 12.4], [8, 11, -0.6, 13]], "#fffaf0"); if (roar) this.flat(c, [[3, 18], [8, 13.5, 13, 17.6], [8, 19, 3, 18]], "#e8506a"); }
        else if (out) this.flat(c, [[2, 12], [8, 9, 14, 12], [13, 17, 8, 17], [3, 17, 2, 12]], "#5a0d14");
        else { this.flat(c, [[-4, 9], [8, 13.5, 20, 6.4], [18, 17, 8, 17.4], [0, 17.4, -4, 9]], "#5a0d14"); this.flat(c, [[-2.4, 10.6], [8, 14.6, 18.6, 8.4], [17, 13.6, 8, 15.2], [1, 15.4, -2.4, 10.6]], "#fffaf0"); for (const k of [3, 7.6, 12]) this.line(c, [[k, 12.4], [k, 15]], "#a08f88", 1.1); this.line(c, [[-5.6, 7.4], [-4.4, 9.6, -5.4, 11.4]], cut, 2); }
        // eyes, near one larger
        if (out) { this.line(c, [[-6, 0], [-0.5, 4.4, 5, 0.6]], INK, 2.6); this.line(c, [[12, 0.6], [16, 4, 20, 0]], INK, 2.6); }
        else if (ouch) { this.line(c, [[-6, -2], [3, 1.4], [-6, 4.4]], INK, 2.6); this.line(c, [[20.4, -2], [13, 1.4], [20, 4]], INK, 2.6); }
        else if (blink) { this.line(c, [[-6, 1], [5.6, 2]], INK, 2.6); this.line(c, [[11.6, 2], [20, 1]], INK, 2.6); }
        else {
          const g = roar ? 1.2 : 0; this.flat(c, [[-6.6, -1.6], [0, -4 - g, 6, 1.6], [2, 5.4 + g, -5, 3.6]], "#fffaf0"); this.flat(c, [[20.8, -1.6], [15, -4 - g, 11.2, 1.6], [14, 5.2 + g, 19.6, 3.2]], "#fffaf0");
          dot(this, c, 1.2, 0.8, 2.5, INK); dot(this, c, roar ? 13.6 : 15.8, 0.7, 2.2, INK); dot(this, c, 0.4, 0, 0.8, "#ffffff"); dot(this, c, roar ? 13 : 15.2, 0, 0.7, "#ffffff");
          this.line(c, [[-7, -1.4], [0, -4.4 - g, 6.6, 1.8]], INK, 2.4); this.line(c, [[10.8, 1.8], [15, -4.4 - g, 21.2, -1.4]], INK, 2.4);
        }
        // brows painted on for the back row
        c.save(); if (out) c.translate(-1, -4);
        const lift = ouch ? 2 : 0;
        this.flat(c, [[-15, -13.6], [-5, -12, 0, -7], [-7, -8, -12, -8]], paint); this.flat(c, [[25.5, -12.6], [18, -11.6, 14.6, -7], [19, -8, 23.6, -8]], paint);
        this.flat(c, [[-14, -10.6 + lift], [-3, -10.6, 7.6, -2.4 - lift], [6.8, 1 - lift], [-1, -4.6, -8, -4], [-10.6, -1], [-10.6, -5], [-15, -5.4], [-11.4, -7.6]], INK);
        this.flat(c, [[25, -10.4 + lift], [17, -10.6, 9.8, -2.4 - lift], [10.6, 1 - lift], [16, -4.6, 21, -4.2], [23, -1.4], [23.2, -5.2], [26.6, -5.6], [23.6, -7.6]], INK);
        c.restore(); this.line(c, [[8.6, 0], [13.4, 5, 8.6, 6.4]], cut, 2.3);
      });
      if (this.state === "defeat") world(this, c, S, () => {                              // his fortune, on the floor again
        const q = clamp((this.t - 0.1) / 0.52, 0, 1);
        [[-20, 5, 0.1], [-62, 8, -0.2], [26, 7, 0.3], [-104, 7, 0], [6, 9, -0.1], [-34, 10, 0.2], [48, 4, -0.2]].forEach(([x, y, a], i) => coin(this, c, lerp(-10, x, q), lerp(-80, y, q * q) - Math.sin(q * Math.PI) * (22 + i * 7), a + (1 - q) * 9, 7.4, lerp(6, 3.2, q)));
        comb(this, c, lerp(-10, -84, q), lerp(-160, 1, q * q) - Math.sin(q * Math.PI) * 18, -0.12 - (1 - q) * 8, 1);
      });
      if (this.mode === "ink" && !still && held) {
        const p = bowlAt(r);
        if (atk < 0) for (let i = 0; i < 2; i++) wisp(this, c, p[0], p[1] - 4, (now * 0.42 + i * 0.5) % 1, 0.9, "#f0e2e8");
        else if (atk > 0.12) world(this, c, S, () => {                                      // what was in the bowl follows the curve of the swing
          for (let i = 0; i < 18; i++) {
            const t0 = 0.115 + i * 0.0075, e = (atk - t0) / 0.42; if (e <= 0 || e >= 1) continue;
            const g = this.rig(t0), k = bowlAt(g), v = easeOut(e), a = -2.2 + i * 0.13;
            petal(this, c, this.offset(g) + k[0] + Math.cos(a) * v * (16 + (i * 13) % 26), g.lift + k[1] + Math.sin(a) * v * (18 + (i * 7) % 20) + e * e * 70, i + e * 7, (1.6 + (i % 3) * 0.35) * (1 - e * 0.8), i % 3 === 0 ? "#fff0a0" : i % 3 === 1 ? "#ff9d28" : "#ff5a2a");
          }
        });
        if (atk > 0.16 && atk < 0.6) for (let i = 0; i < 4; i++) { const e = clamp((atk - 0.16 - i * 0.03) / 0.36, 0, 1); if (e > 0 && e < 1) coin(this, c, far.h[0] - 8 - e * (18 + i * 10), far.h[1] + 12 - Math.sin(e * 2.4) * 20 + e * e * 96, e * 6 + i, 6.4, 4.4 * Math.cos(e * 9 + i)); }
      }
    },
    weapon(c, x, y, a) { pipe(this, c, x, y, a, this.state === "defeat" ? 1 : 0, this.state !== "defeat"); },
  });
  /* the castle's money chest under his foot */
  function loot(f, c, x, k) {
    f.at(c, x, -2 - (1 - k) * 60, 0, () => {
      const wood = f.cel(-30, 0, 34, 0, "#7a2434", "#b8364a", 0.36);
      f.shape(c, [[-30, -22], [32, -22], [32, 2], [-30, 2]], wood, 4);
      f.shape(c, [[-33, -30], [35, -30], [34, -19], [-32, -19]], wood, 4);
      for (const x1 of [-24, 0, 24]) f.shape(c, [[x1 - 4, -30], [x1 + 4, -30], [x1 + 4, 2], [x1 - 4, 2]], GOLD, 2.8);
      f.shape(c, [[-7, -23], [7, -23], [7, -10], [0, -5, -7, -10]], "#ffd96e", 3); dot(f, c, 0, -17, 2.4, INK); f.line(c, [[0, -17], [0, -11]], INK, 2.4);
    });
    if (k === 1) for (const [x1, y1, a] of [[x + 44, -3, 0.1], [x - 40, -2, -0.1], [x + 56, 0, 0], [x + 47, -9, -0.15]]) coin(f, c, x1, y1, a, 7.4, 3.4);
  }
}
