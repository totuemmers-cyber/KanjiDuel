/* ============================================================
   Kanji Duel — two more N4 enemies on the bridge in the rain: the puppet without a player, the monk of the sea
   ============================================================ */
"use strict";
{
  const lerp = (a, b, e) => a + (b - a) * e;
  const wave = (f, speed, shift = 0) => (calm() ? 0 : Math.sin(f.clock * speed + shift));
  /* paint inside a shape only */
  const within = (f, c, pts, draw) => { if (f.mode !== "ink") return; c.save(); f.path(c, pts); c.clip(); draw(); c.restore(); };
  /* the falling body is turned; both of these fall in their own way, so they are drawn upright */
  const upright = (f, c, S, draw) => { c.save(); if (!f.holds()) { c.rotate(-S.r.tilt); c.translate(0, -S.r.lift); } draw(); c.restore(); };

  /* ===== Kugutsu: a theatre doll whose player went home long ago ===== */
  const WOOD = "#d9a066", WOOD2 = "#9a6238", BRASS = "#efbf4a", CREAM = "#fff3df", GLAZE = "#fffaf2", GREY = "#c5b2c6";
  const checks = (f, c, pts, x0, y0, nx, ny, s, col) => within(f, c, pts, () => {      // the chequered cloth of the stage
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < nx; i++) for (let j = i % 2; j < ny; j += 2) c.rect(x0 + i * s, y0 + j * s, s, s);
    c.fill();
  });
  /* where every loose part ends up: x, y, angle, delay */
  const HEAP = {
    thighB: [-26, -13, 0.16, 0.05], shinB: [2, -7, 0.04, 0.1], thighF: [-56, -14, -0.95, 0.05], shinF: [-34, -42, 0.86, 0.12],
    upperB: [-96, -13, 0.25, 0.12], foreB: [-98, -8, 3.05, 0.2], body: [-44, -15, -1.32, 0], wing: [-90, -17, -1.25, 0.1], head: [30, -23, 0.5, 0.3], upperN: [-70, -34, 0.35, 0.18], foreN: [-4, -7, 0.02, 0.26],
  };
  const TURN = [0, 0, 0.42, 0.42, 0, 0, -0.24, 0.12, 0, 0, 0.62, 0];      // the head clicks from one of these to the next
  defineFoe({
    id: "kugutsu", level: "n4", temper: "steady", name: "傀儡", sub: "KUGUTSU · THE PUPPET", call: "IT", size: 1.06,
    intro: "The puppeteer went home years ago. Nobody told the puppet. It knows its script by heart and waits, politely clicking, for you to misread yours.",
    colors: { foe: "#e2574c", deep: "#7c1d22", glow: "#ffe2cf", slab: "#7d1a24", under: "#150f22", name: "#fff6e6" },
    palette: { robe: "#d93a35", trim: "#efbf4a", skin: "#fffaf2", helm: "#1b1424", crest: "#efbf4a", cloth: "#d93a35" },
    crest: [
      { fill: "#d93a35", d: "M-6 100 10 78H90L106 100Z" },
      { fill: "#4b3a5c", d: "M42 8 26-14 40-9 47-22 54-9 70-16 58 8ZM50 4Q90 4 88 46V76H12V46Q10 4 50 4Z" },
      { fill: "#1b1424", d: "M50 14Q82 14 82 48V76H18V48Q18 14 50 14Z" },
      { fill: "#efbf4a", d: "M39 2H61V9H39Z" },
      { fill: "#fffaf2", d: "M26 32H74L76 54 66 64H34L24 54Z" },
      { fill: "#c5b2c6", d: "M50 32H74L76 54 66 64H50Z", opacity: ".7" },
      { fill: "#5a0f1c", d: "M31 60H69V76H31Z" },
      { fill: "#efbf4a", d: "M35 64 40 69 45 64 50 69 55 64 60 69 65 64Z" },
      { fill: "#fffaf2", stroke: "#1b1424", "stroke-width": "2.4", d: "M31 72H69L64 86 50 92 36 86Z" },
      { fill: "#d93a35", d: "M40 73H60L56 79H44ZM25 52 40 57 28 61ZM75 52 60 57 72 61ZM47 28H53L51 39H49Z" },
      { fill: "#1b1424", d: "M27 37 46 44V48L28 42ZM73 37 54 44V48L72 42Z" },
      { fill: "#1b1424", d: "M28 46Q38 43 46 51 36 56 28 46ZM72 46Q62 43 54 51 64 56 72 46Z" },
      { fill: "#ffcf3f", d: "M36 46.5 42 49.5 37 52ZM64 46.5 58 49.5 63 52Z" },
    ],
    build: { leg: [32, 33], arm: [25, 26], spine: 46, neck: 21, chains: [[0.18, -12, 9, 9, 0.5]], gap: 192, size: 1.02, hop: 12 },
    poses: {
      idle:   pose(-4, -67, 0.05, 0.02, 45, -100, 1.0, 21, 0, -25, 0, -54, -122),
      coil:   pose(-18, -56, -0.2, 0.16, -42, -82, -2.5, 28, 0, -42, 0, 30, -116),
      dash:   pose(8, -58, 0.3, -0.16, -14, -72, -0.05, 40, -6, -42, -8, -44, -112),
      strike: pose(12, -52, 0.42, -0.3, 150, -76, 0.04, 48, 0, -48, 0, -40, -108),
      follow: pose(14, -51, 0.46, -0.32, 152, -74, 0.06, 48, 0, -48, 0, -42, -102),
      hit:    pose(-14, -58, -0.36, -0.3, 24, -128, -1.2, 27, -4, -38, 0, -62, -120),
      win:    pose(-3, -65, -0.05, 0, 46, -128, -0.75, 18, 0, -22, 0, -54, -132),
      fall:   pose(3, -38, 0, 0, 10, -40, 0, 60, 0, -8, 0, 0, -40),
    },
    draw(c, S) {
      const { P, B } = S, dead = !this.holds(), t = this.t, loose = dead && t > 0.1, r = loose ? { ...POSES.kugutsu.hit, px: S.r.px } : S.r, down = dead ? clamp((t - 0.12) / 0.6, 0, 1) : 0;
      const red = P.robe, dark = "#8e1f2e", hair = P.helm, hurt = this.state === "hit" || dead, idle = this.state === "idle", go = this.state === "attack" ? clamp(Math.min(t / 0.08, (this.dur - t) / 0.2), 0, 1) : 0;
      const spine = (x, up) => [r.hx + Math.sin(r.torso) * up + Math.cos(r.torso) * x, r.hy - Math.cos(r.torso) * up + Math.sin(r.torso) * x];
      const q = calm() ? 0 : this.clock * 1.5, n = Math.floor(q), snap = clamp((q - n) * 10, 0, 1), click = lerp(TURN[(n + 11) % 12], TURN[n % 12], snap);
      const rage = this.state === "win" ? 1 : go, clack = this.state === "win" ? (calm() ? 1 : Math.floor(this.clock * 7) % 2) : idle ? (TURN[n % 12] > 0.5 ? 1 - Math.abs(((q - n) * 4) % 2 - 1) : 0) : go, jaw = dead ? 0.7 : hurt ? 0.8 : clack;
      const put = (name, p, a, draw) => {
        const [X, Y, A, wait] = HEAP[name], e = clamp((down * 1.4 - wait) / 0.9, 0, 1);
        this.at(c, lerp(p[0], X, e), lerp(p[1], Y, e * e) - Math.sin(e * Math.PI) * 5, lerp(a, A, e), draw);
      };
      const dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
      const joinBall = (x, y, rad, dim) => { this.ball(c, x, y, rad, dim ? hexTint(BRASS, -0.35) : BRASS, 3.4); if (!dim) this.flat(c, [[x - rad * 0.5, y - rad * 0.1], [x - rad * 0.3, y - rad * 0.8, x + rad * 0.4, y - rad * 0.6], [x, y - rad * 0.4, x - rad * 0.5, y - rad * 0.1]], "#fff2b8"); };

      const leg = (key, fx, fy, side, dim) => {
        const hip = [r.hx + side * 7, r.hy + 2], an = [fx - 1, fy - 8], kn = joint(hip[0], hip[1], an[0], an[1], B.leg[0], B.leg[1], -1), a = dir(kn, an), L = Math.hypot(an[0] - kn[0], an[1] - kn[1]);
        const wood = dim ? WOOD2 : WOOD;
        put("shin" + key, kn, a, () => {
          this.at(c, L, 0, loose ? -1.35 : -a, () => {
            this.shape(c, [[-7, -4], [-8, 8], [15, 8], [15, 3, 5, -4]], dim ? GREY : CREAM, 3.6);
            this.line(c, [[-8, 7.4], [15, 7.4]], dim ? dark : red, 3.4); this.line(c, [[8, 1], [8.6, 6]], "#a48a94", 1.6);
          });
          this.limb(c, [0, 0], [L, 0], 6.8, 4.6, wood, 1.25);
          this.line(c, [[10, -2], [18, -3, 27, -1]], tint(wood, -0.35), 1.6);
          this.line(c, [[L - 5, -5], [L - 5, 5]], dim ? hexTint(BRASS, -0.35) : BRASS, 3);
          joinBall(0, 0, 7.4, dim);
        });
        put("thigh" + key, hip, dir(hip, kn), () => {                        // short puffed trousers, tied above the knee
          const puff = [[-9, -9], [10, -20, 26, -12], [31, -8], [31, 8], [26, 13], [8, 20, -9, 11], [-14, 0, -9, -9]];
          this.shape(c, puff, dim ? dark : red);
          checks(this, c, puff, -14, -20, 6, 5, 8.4, dim ? "#b89cae" : CREAM);
          this.flat(c, [[-10, 3], [10, 6, 28, 2], [31, 8], [26, 13], [8, 20, -9, 11]], "rgba(50,10,48,0.4)");
          this.shape(c, [[26, -9], [32, -7.6], [32, 7.6], [26, 9]], dim ? "#9a7a2c" : BRASS, 3);
        });
      };
      const blade = (x, y, a, dim) => this.at(c, x, y, a, () => {
        this.shape(c, [[0, -4], [28, -5, 52, 3], [28, 6, 0, 4]], dim ? "#a9b2cc" : "#f1f6fd", 3.4);
        this.flat(c, [[2, 0], [28, 0, 48, 2.6], [28, 5, 2, 3]], dim ? "#7f89a8" : "#a3b2d0");
        this.ball(c, 0, 0, 4.4, dim ? hexTint(BRASS, -0.35) : BRASS, 3);
      });
      /* one arm: sleeve, elbow, forearm with its blade; between elbow and forearm the lazy tongs when it shoots out */
      const arm = (key, sx, goal, bend, aim, dim) => {
        const sh = spine(sx, B.spine - 6), [l1, l2] = B.arm, m = dim || dead ? Math.min(1, (l1 + l2 - 0.6) / Math.hypot(goal[0] - sh[0], goal[1] - sh[1])) : 1, to = [lerp(sh[0], goal[0], m), lerp(sh[1], goal[1], m)], d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), far = d > l1 + l2 - 0.5;
        const el = joint(sh[0], sh[1], to[0], to[1], l1, l2, bend), a = far ? dir(sh, to) : dir(el, to), base = [to[0] - Math.cos(a) * l2, to[1] - Math.sin(a) * l2], D = Math.hypot(base[0] - el[0], base[1] - el[1]);
        const wood = dim ? WOOD2 : WOOD, skin = dim ? GREY : GLAZE;
        if (D > 3 && !dim && !dead) this.at(c, el[0], el[1], dir(el, base), () => {
          const N = 5, s = D / N, w = lerp(11, 7.5, clamp(D / 80, 0, 1)), bar = (x0, y0, x1, y1, col) => { const m = Math.hypot(x1 - x0, y1 - y0) || 1, u = -(y1 - y0) / m * 1.9, v = (x1 - x0) / m * 1.9; this.shape(c, [[x0 + u, y0 + v], [x1 + u, y1 + v], [x1 - u, y1 - v], [x0 - u, y0 - v]], col, 3.2); };
          for (let i = 0; i < N; i++) bar(i * s, w, i * s + s, -w, WOOD2);
          for (let i = 0; i < N; i++) bar(i * s, -w, i * s + s, w, WOOD);
          for (let i = 0; i < N; i++) this.ball(c, i * s + s / 2, 0, 2.7, BRASS, 2.2);
        });
        put("fore" + key, base, a, () => {
          blade(l2 - 5, 3, dead ? (dim ? 3.05 : 0.04) : aim === null ? 2.75 : aim - a, dim);
          this.limb(c, [0, 0], [l2 - 1, 0], 6.6, 5, wood, 1.2);
          this.line(c, [[7, 1.4], [l2 - 6, 1.4]], INK, 2.2); this.line(c, [[9, -3], [l2 - 8, -2.6]], tint(wood, 0.35), 1.4);
          // glazed hand, always hanging from the wrist
          this.at(c, l2, 0, dead ? 0.5 : clamp(1.35 - a, -1.4, 1.7), () => {
            for (const [y, k, l] of [[4, 0.3, 9], [1.4, 0.1, 12], [-1.6, -0.08, 12.6]]) this.at(c, 6, y, k, () => this.limb(c, [0, 0], [l, 0], 2.6, 2, skin, 1));
            this.limb(c, [2, -4], [9, -9], 2.5, 2, skin, 1);
            this.shape(c, [[-3, -4.6], [6, -6, 9, -3], [10, 3, 7, 5], [0, 6, -3, 4.6]], skin, 3.2);
          });
          joinBall(l2, 0, 4.6, dim); joinBall(0, 0, 7, dim);
        });
        put("upper" + key, sh, dir(sh, el), () => {                          // short stiff sleeve
          const cloth = [[-8, -9], [8, -14, 21, -12], [23, 12], [18, 18, 4, 14], [-10, 12, -8, -9]];
          this.shape(c, cloth, dim ? GREY : CREAM);
          checks(this, c, [[12, -20], [30, -20], [30, 24], [12, 24]].map(([x, y]) => [x, clamp(y, -11.4, 14)]), 13, -12.4, 2, 6, 5.4, dim ? dark : red);
          this.flat(c, [[-9, 3], [8, 6, 22, 4], [23, 12], [18, 18, 4, 14], [-6, 12, -9, 3]], "rgba(60,20,70,0.28)");
        });
        return to;
      };
      const thread = (p, lean, cut) => {                                     // strings: some end in the dark, some are cut
        if (this.mode !== "ink" || down > 0.35) return;
        const k = 1 - down / 0.35, top = cut || -236, sway = wave(this, 1.7, p[0]) * 3, X = (e) => p[0] + (lean + sway) * e * e, Y = (e) => lerp(p[1], top, e * k);
        for (let i = 0; i < 5; i++) { c.globalAlpha = this.alpha * (cut ? 0.95 : 0.95 - i * 0.2); this.line(c, [[X(i / 5), Y(i / 5)], [X((i + 1) / 5), Y((i + 1) / 5)]], "#ffe9c6", 1.7); }
        c.globalAlpha = this.alpha;
        if (cut) this.line(c, [[X(1) - 5, Y(1) - 3], [X(1), Y(1) - 5, X(1), Y(1)], [X(1) + 5, Y(1) - 2, X(1) + 4, Y(1) - 7]], "#ffe9c6", 1.7);
      };
      // tail of the sash; follows the heap
      const own = this.cloth[0][0], at = down ? [lerp(spine(-12, 8)[0], -46, down), lerp(spine(-12, 8)[1], -12, down)] : null;
      c.save(); if (at) { c.rotate(-S.r.tilt); c.translate(at[0] - (own.x - this.offset(S.r)), Math.min(0, at[1] - own.y)); c.rotate(S.r.tilt); }
      this.ribbon(c, S, 0, 11, 15, BRASS, "#b07f24", false); c.restore();
      upright(this, c, S, () => {
        const nk = spine(1, B.spine + 2), hd = [spine(2, B.spine + B.neck)[0] + Math.sin(r.head) * 8, spine(2, B.spine + B.neck)[1] - (hurt ? 5 : 0)], farH = [r.ox, r.oy], nearH = [r.wx, r.wy];
        hd[0] += rage * 5; hd[1] -= rage * 9;                                // the neck slides out when it means it
        thread([hd[0] - 4, hd[1] - 40], -go * 40);
        thread(arm("B", -9, farH, -1, this.state === "win" ? -2.3 : null, true), 8 - go * 26, -190);
        leg("B", r.bx, r.by, -1, true);
        if (!loose) this.limb(c, nk, [hd[0] - 2, hd[1] + 8], 5.4, 5, WOOD, 1);
        put("body", [r.hx, r.hy], r.torso, () => {
          const fold = lerp(1, 0.45, down);
          // far wing of the stiff stage vest
          this.shape(c, [[-3, -50], [-38 * fold, -57], [-42 * fold, -46], [-14, -20], [-6, -6]], dark);
          this.line(c, [[-7, -50], [-37 * fold, -54], [-39 * fold, -46], [-15, -23]], BRASS, 2);
          this.shape(c, [[-13, 2], [-15, -22, -14, -42], [0, -50, 13, -42], [17, -24, 13, 2]], this.cel(-15, 0, 17, 0, GREY, CREAM, 0.42));
          this.shape(c, [[-14, -4], [14, -4], [19, 13], [8, 10], [3, 17], [-4, 11], [-17, 15]], this.cel(-16, 0, 18, 0, dark, red, 0.42), 3.6);
          this.line(c, [[-15.6, 11.4], [-4, 8], [3, 13.6], [8, 7], [17.4, 10]], BRASS, 2);
          this.flat(c, [[1, -47], [12, -43], [7, -30]], WOOD);
          this.line(c, [[0, -47], [7, -28], [-4, -14]], red, 3.6); this.line(c, [[13, -42], [7, -28]], red, 3.6);
          this.shape(c, [[-14, -15], [15, -15], [14.4, 0], [-14, 0]], hair, 3.4);
          this.line(c, [[-13, -7.6], [14, -7.6]], red, 3); this.shape(c, [[4, -12], [11, -12], [11, -3], [4, -3]], BRASS, 2.4);
        });
        leg("F", r.fx, r.fy, 1, false);
        if (loose) arm("N", 8, nearH, 1, r.wa, false); else thread(nearH, -go * 46);
        put("head", hd, r.torso * 0.3 + r.head + (idle ? click * 0.8 : this.state === "win" ? 0.42 + (clack - 0.5) * 0.1 : 0), () => {
          c.scale(1.28, 1.28);
          const gloss = this.cel(-6, -20, 6, 0, "#4b3a5c", hair, 0.3);
          this.shape(c, [[-7, -18], [-20, -36], [-10, -33], [-8, -44], [-2, -34], [8, -41], [2, -18]], gloss, 3.4);           // brush of hair on top
          this.shape(c, [[-8, -23], [3, -23], [2, -17.6], [-7, -17.6]], BRASS, 2.8);
          this.shape(c, [[-2, 13], [-19, 13], [-20, -6], [-17, -21, -1, -21], [16, -20, 15, -4]], gloss, 3.6);
          if (rage > 0.05) for (const x of [3, 11]) this.shape(c, [[x - 3, -14], [x + 1, -16 - 13 * rage], [x + 3, -14]], BRASS, 2.6);   // little horns fold out
          // throat behind the jaw, then the jaw on its hinge
          const drop = jaw * 7;
          this.flat(c, [[0, 3], [14, 3], [13, 9 + drop], [2, 11 + drop]], "#5a0f1c");
          if (this.mode !== "ink" || jaw) this.shape(c, [[0, 3], [14.6, 3], [13, 8 + drop], [1, 9 + drop]], "#5a0f1c", 3);
          if (jaw > 0.1) this.flat(c, [[1, 5], [14, 5], [13.6, 10.6], [11.6, 7.4], [9.6, 11], [7.6, 7.6], [5.4, 11.2], [3.6, 7.8], [1.8, 11]], BRASS);
          this.at(c, 0, drop, jaw * 0.12, () => {
            this.shape(c, [[0.4, 7], [14, 6.4], [13, 13], [8, 16.4], [3, 15]], this.cel(0, 0, 14, 0, GREY, GLAZE, 0.36), 3);
            this.flat(c, [[5, 7.2], [12.4, 6.8], [11, 10], [7.6, 10.4]], red);
          });
          this.shape(c, [[-8, -12], [11, -13], [15.4, -5], [15.6, 2], [15, 6], [0, 7], [-4, 11], [-8, 4]], this.cel(-8, 0, 15, -2, GREY, GLAZE, 0.36), 3.4);
          this.line(c, [[0.4, 7], [1, 0]], INK, 1.6); this.line(c, [[14.2, 6], [13.6, 1.6]], INK, 1.4);                    // the split cheeks
          this.flat(c, [[8, -11.6], [11, -11.6], [10.4, -5.4], [9.4, -5.4]], red);
          this.flat(c, [[-6, 0], [3, 2], [-5, 4.4]], red); this.flat(c, [[15.4, 0.6], [12, 2], [15, 3.6]], red);
          if (hurt) for (const [x, y] of [[4, -2.4], [12.4, -2.4]]) { this.line(c, [[x - 2.8, y - 2.6], [x + 2.8, y + 2.6]], INK, 2); this.line(c, [[x + 2.8, y - 2.6], [x - 2.8, y + 2.6]], INK, 2); }
          else {
            this.flat(c, [[-2, -9], [7.4, -6], [7.4, -4], [-2, -6.4]], INK); this.flat(c, [[15, -8.4], [11, -6], [11, -4], [15.2, -6]], INK);
            this.flat(c, [[-1, -3.6], [5, -5, 8, -0.4], [4, 2, -1, -3.6]], INK); this.flat(c, [[15.4, -3.4], [12, -4, 10.8, -0.4], [13, 1, 15.4, -1]], INK);
            const iris = rage ? "#ffcf3f" : "#ff6a4a"; this.flat(c, [[2.6, -3], [6.2, -1], [3.4, 0]], iris); this.flat(c, [[14.6, -2.6], [12, -1], [14, -0.2]], iris);
          }
          this.flat(c, [[-5, -9], [-3, -11, -1, -11], [-3, -8, -4, -4]], "#ffffff");
          // blunt doll's fringe and side lock
          this.shape(c, [[-10, -17], [2, -24, 15, -12], [15.6, -8], [9, -11, 2, -11.4], [-2, -11], [-3, 9], [-11, 9.6], [-13, -6, -10, -17]], gloss, 3.2);
          this.line(c, [[-8, -8], [-7.6, 6]], "#5d4868", 1.8);
        });
        if (!loose) arm("N", 8, nearH, 1, r.wa, false);
        put("wing", spine(3, 41), r.torso, () => {                          // near wing lies over the shoulder
          this.shape(c, [[0, 38], [-5, 18, -2, -1], [10, -3, 30, 0], [37, 10], [13, 24]], this.cel(-3, 0, 36, 0, dark, red, 0.2));
          this.line(c, [[1, 2], [12, 0, 29, 3], [33, 10], [11, 22]], BRASS, 2);
          this.flat(c, [[8, 5], [14, 5], [14, 11], [8, 11]], CREAM); this.flat(c, [[8, 5], [11, 5], [11, 11], [14, 11], [14, 8], [8, 8]], hair);
        });
        if (loose && this.mode === "ink") {                                  // the strings lie among it
          c.globalAlpha = this.alpha * clamp(down * 3 - 2, 0, 1);
          this.line(c, [[24, -48], [4, -62, -14, -30], [-30, -14, -50, -44], [-76, -66, -112, -12]], "#ffe9c6", 1.8);
          this.line(c, [[34, -8], [48, -22, 58, -4], [66, 2, 72, -5], [70, -14, 60, -8]], "#ffe9c6", 1.8);
          c.globalAlpha = this.alpha;
        }
        if (this.state === "attack" && t > 0.2 && t < 0.36 && this.mode === "ink" && !calm()) {        // sparks where the blade lands
          const e = (t - 0.2) / 0.16; c.globalAlpha = this.alpha * (1 - e);
          for (const k of [-1.1, -0.4, 0.3, 1]) { const x = 178, y = -74, a = Math.PI + k; this.line(c, [[x + Math.cos(a) * (8 + e * 16), y + Math.sin(a) * (8 + e * 16)], [x + Math.cos(a) * (18 + e * 26), y + Math.sin(a) * (18 + e * 26)]], "#fff0b0", 3.4); }
          c.globalAlpha = this.alpha;
        }
      });
    },
  });

  /* ===== Umibōzu: the sea itself, with a shaved head and two moons for eyes ===== */
  /* a boneless limb: one bend from a over k to b, round at the shoulder; returns both edges for shading */
  const tube = (f, c, a, k, b, wid, fill, ink) => {
    const L = [], R = [], N = 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t, p = [0, 1].map((j) => u * u * a[j] + 2 * u * t * k[j] + t * t * b[j]), v = [0, 1].map((j) => u * (k[j] - a[j]) + t * (b[j] - k[j])), d = Math.hypot(v[0], v[1]) || 1, w = lerp(wid[0], wid[1], Math.pow(t, 0.8));
      L.push([p[0] - v[1] / d * w, p[1] + v[0] / d * w]); R.push([p[0] + v[1] / d * w, p[1] - v[0] / d * w]);
    }
    const d = Math.hypot(k[0] - a[0], k[1] - a[1]) || 1, x = -(k[0] - a[0]) / d * wid[0], y = -(k[1] - a[1]) / d * wid[0], l = L[0], r = R[0];
    f.shape(c, [...L, ...R.slice().reverse(), [r[0] + x, r[1] + y, a[0] + x, a[1] + y], [l[0] + x, l[1] + y, l[0], l[1]]], fill, ink);
    return { L, R };
  };
  const between = (A, B, k) => A.map((a, i) => [lerp(a[0], B[i][0], k), lerp(a[1], B[i][1], k)]);
  const NIGHT = "#0f1a42", DEEP = "#1b3a80", BODY = "#2753a6", SEA = "#2f6cc4", WET = "#9ddcff", FOAM = "#f1fbff";
  /* a rolled-up crest of foam, curling towards +x */
  const curl = (f, c, x, y, k, flip = 1) => f.at(c, x, y, 0, () => {
    c.scale(k * flip, k); const ink = 3.6 / k;
    f.shape(c, [[-24, 8], [-20, -16, -2, -23], [16, -28, 22, -12], [24, -3, 16, 1], [17, -8, 8, -9], [-1, -8, 4, 8]], f.cel(0, -24, 0, 8, "#5fb2ee", SEA, 0.5), ink);
    f.shape(c, [[-13, -14], [-3, -31, 14, -26], [30, -20, 25, -5], [22, 0], [20, -5], [15, 3], [13, -4], [8, 0], [9, -9], [2, -15, -13, -14]], FOAM, 3 / k);
    f.line(c, [[-14, 6], [-12, -5, -4, -10]], WET, 2.4 / k); f.line(c, [[4, -20], [14, -21, 18, -12]], "#a9cdea", 2 / k);
  });
  defineFoe({
    id: "umibozu", level: "n4", temper: "heavy", name: "海坊", sub: "UMIBŌZU · THE SEA MONK", call: "IT", size: 1.04,
    intro: "It has no mouth, so it never asks. It just leans over your page and drips, until every kanji on it has grown a water radical.",
    colors: { foe: "#3f7fd9", deep: "#14306e", glow: "#fdf6c0", slab: "#15316f", under: "#070d20", name: "#eef8ff" },
    palette: { robe: "#2f6cc4", trim: "#e9d6a4", skin: "#2f6cc4", helm: "#12214f", crest: "#9ddcff", cloth: "#d8432f" },
    crest: [
      { fill: "#12214f", d: "M50-14Q88-14 90 40L100 100H0L10 40Q12-14 50-14Z" },
      { fill: "#2753a6", d: "M50-10Q84-10 86 40L94 96H62Q74 50 60 14 50-4 34-6 40-10 50-10Z" },
      { fill: "#9ddcff", d: "M60-5Q78 0 81 26 72 8 58 1Z" },
      { fill: "#fdf6c0", stroke: "#0a1230", "stroke-width": "3", d: "M31 20A16 16 0 1 0 31 52 16 16 0 1 0 31 20ZM69 20A16 16 0 1 0 69 52 16 16 0 1 0 69 20Z" },
      { fill: "#fff", d: "M27 25A6 6 0 1 0 27 37 6 6 0 1 0 27 25ZM65 25A6 6 0 1 0 65 37 6 6 0 1 0 65 25Z" },
      { fill: "#e9d6a4", stroke: "#0a1230", "stroke-width": "2.4", d: "M14 52A7 7 0 1 0 14 66 7 7 0 1 0 14 52ZM86 52A7 7 0 1 0 86 66 7 7 0 1 0 86 52ZM26 60A7 7 0 1 0 26 74 7 7 0 1 0 26 60ZM74 60A7 7 0 1 0 74 74 7 7 0 1 0 74 60ZM38 65A7 7 0 1 0 38 79 7 7 0 1 0 38 65ZM62 65A7 7 0 1 0 62 79 7 7 0 1 0 62 65Z" },
      { fill: "#d8432f", stroke: "#0a1230", "stroke-width": "2.4", d: "M50 65A9 9 0 1 0 50 83 9 9 0 1 0 50 65Z" },
    ],
    build: { leg: [30, 30], arm: [46, 46], spine: 74, neck: 24, chains: [], gap: 164, size: 1, hop: 3 },
    // hips under water · head: how far the skull leans
    poses: {
      idle:   pose(-8, -40, 0.06, 0.04, 80, -66, 0.3, 52, 0, -62, 0, 60, -128),
      coil:   pose(-20, -46, -0.16, -0.08, 26, -186, -1.4, 48, 0, -66, 0, 2, -190),
      dash:   pose(-4, -46, 0.1, 0.05, 52, -182, -1.0, 56, 0, -72, 0, 34, -188),
      strike: pose(6, -40, 0.3, 0.2, 128, -94, 0.35, 70, 0, -68, 0, 112, -122),
      follow: pose(8, -36, 0.38, 0.24, 130, -74, 0.6, 70, 0, -68, 0, 116, -100),
      hit:    pose(-22, -40, -0.3, -0.3, 36, -146, -0.8, 48, 0, -66, 0, -12, -168),
      win:    pose(-6, -46, -0.02, 0.06, 60, -142, -0.9, 52, 0, -62, 0, -78, -140),
      fall:   pose(0, -40, 0, 0, 60, -20, 0, 86, 0, -10, 0, 40, -20),
    },
    draw(c, S) {
      const { P, B } = S, dead = !this.holds(), t = this.t, K = POSES.umibozu, hurt = this.state === "hit" || dead, still = calm();
      const m = dead ? easeInOut(clamp((t - 0.14) / 0.66, 0, 1)) : 0;                  // how far it has melted
      const r = dead && t > 0.1 ? mix({ ...K.hit, px: S.r.px }, { ...K.hit, px: S.r.px, hx: -28, hy: -4, torso: -0.05, head: 0, wx: 62, wy: -13, ox: -108, oy: -13, wa: 0.05 }, m) : S.r;
      const cs = Math.cos(r.torso), sn = Math.sin(r.torso), up = lerp(1, 0.36, m), wide = lerp(1, 1.42, m), spine = (x, y) => [r.hx + sn * y * up + cs * x, r.hy - cs * y * up + sn * x];
      const strike = this.state === "attack", grow = strike ? clamp((t - 0.08) / 0.14, 0, 1) : 0, over = strike ? clamp((t - 0.36) / 0.26, 0, 1) : 0, cx = lerp(-6, -28, m), bob = (s) => wave(this, 2.1, s) * 2.4;
      /* smooth arm that comes out of the shoulder without a seam */
      const arm = (sx, to, side, dim, a) => {
        const sh = spine(sx * lerp(1, 1.86, m), B.spine - 14 - m * 26), [l1, l2] = B.arm, d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), k = Math.min(1, (l1 + l2 - 2) / d), h = [lerp(sh[0], to[0], k), lerp(sh[1], to[1], k)];
        const el = joint(sh[0], sh[1], h[0], h[1], l1, l2, side), light = dim ? DEEP : BODY, dark = dim ? NIGHT : "#16306e", half = [(sh[0] + h[0]) / 2, (sh[1] + h[1]) / 2];
        const bend = [lerp(half[0] + (el[0] - half[0]) * 1.5, half[0], m), lerp(half[1] + (el[1] - half[1]) * 1.5, half[1] - 6, m)];
        for (const [y, q, l] of [[-7.4, -0.34, 17], [-2.6, -0.1, 21], [2.8, 0.12, 20], [7.4, 0.38, 15]]) this.at(c, h[0], h[1], a, () => this.at(c, 5, y, q * (1 - m * 0.8), () => this.limb(c, [0, 0], [l, 0], 4.6, 3.4, light, 1.05)));
        const T = tube(this, c, sh, bend, h, [18, 9.6], light);
        this.flat(c, [...T.L, ...between(T.L, T.R, 0.42).reverse()], dark);
        if (!dim) this.line(c, between(T.R, T.L, 0.18).slice(3, 13), WET, 2.6);
        this.at(c, h[0], h[1], a, () => {
          this.limb(c, [0, 6], [10, 15 - m * 8], 4.4, 3.4, light, 1);
          this.ball(c, 1, 0, 11.4, light, 3.8); this.flat(c, [[-9, -9], [4, -12, 9, -4], [11, 6, 2, 10], [-8, 10, -9, -9]], light);
          this.line(c, [[-3, 6], [4, 6, 7, 0]], dark, 2.2); if (!dim) this.line(c, [[-4, -7], [2, -9, 7, -5]], WET, 2.2);
        });
      };
      c.save(); if (!dead) c.translate(0, -r.lift);                                    // the sea does not hop
      upright(this, c, S, () => {
        // far side of the whirl it stands in
        this.at(c, cx, 0, 0, () => {
          const y = lerp(-20, -10, m), w = lerp(66, 92, m);
          this.shape(c, [[-w, -2], [-w * 0.9, y - 8 + bob(1), -w * 0.5, y + bob(1)], [-w * 0.2, y - 12 + bob(2), w * 0.15, y - 2 + bob(2)], [w * 0.5, y - 14 + bob(3), w * 0.7, y + 2], [w * 0.95, y, w, -2]], this.cel(0, -26, 0, 0, "#2a62b0", NIGHT, 0.6));
          if (m < 0.6) curl(this, c, -w + 8, -18 + bob(4), lerp(0.98, 0.5, m), -1);
        });
        arm(-24, [r.ox, r.oy], this.state === "win" ? -1 : 1, true, dead ? lerp(r.wa, Math.PI, m) : strike ? r.wa : this.state === "win" ? -2.2 : -0.35 + wave(this, 1.6) * 0.12);
        // trunk and skull are one wet hill
        this.at(c, r.hx, r.hy, r.torso, () => {
          const v = (x, y) => [x * wide, -y * up], q = (a, b, x, y) => [...v(a, b), ...v(x, y)], low = (x) => (-5 - r.hy - x * wide * sn) / cs, f = r.head * 26;
          const L = [-50 * wide, low(-50)], R = [54 * wide, low(54)], hill = [L, [-44 * wide, -30 * up, ...v(-43, 58)], q(-44, 82, -26, 90), q(-37 + f * 0.6, 146, 4 + f, 148), q(43 + f, 146, 36 + f * 0.4, 100), q(34, 88, 42, 78), [...v(52, 40), ...R]];
          this.shape(c, hill, this.cel(-46, 0, 48, -8, NIGHT, BODY, 0.44), 4.6);
          this.flat(c, [v(-27, 88), q(-36 + f * 0.6, 144, 4 + f, 146), q(-14 + f, 132, -13, 104), q(-12, 94, -6, 84), q(-16, 80, -27, 88)], NIGHT);
          this.flat(c, [v(8 + f, 144), q(37 + f, 142, 33 + f * 0.5, 108), q(30 + f, 132, 8 + f, 138)], WET);
          this.flat(c, [v(38, 78), q(47, 44, 48, 6), q(38, 30, 34, 64)], SEA);
          // water running down
          for (const [x, y, l, s] of [[-14, 66, 34, 0], [6, 50, 26, 0.4], [22, 58, 36, 0.7], [-30, 60, 30, 0.2]]) { const e = still ? 0.3 : (this.clock * 0.55 + s) % 1; this.line(c, [v(x, y - e * 16), v(x + 1, y - e * 16 - l * 0.6)], x < -8 ? SEA : WET, 2.6); }
          // prayer beads
          for (let i = 0; i < 11; i++) { const g = Math.PI * (0.03 + i * 0.094), x = Math.cos(g) * -37 + 3, y = 90 - Math.sin(g) * 22; if (i !== 6) this.ball(c, x * wide, -y * up, 6.6, i < 4 ? "#a08a78" : P.trim, 3.2); }
          if (this.mode === "ink") for (let i = 4; i < 11; i++) { const g = Math.PI * (0.03 + i * 0.094); if (i !== 6) { c.beginPath(); c.arc((Math.cos(g) * -37 + 4.6) * wide, -(92 - Math.sin(g) * 22) * up, 1.9, 0, Math.PI * 2); c.fillStyle = "#fffbe6"; c.fill(); } }
          const g = Math.PI * (0.03 + 6 * 0.094), bx = (Math.cos(g) * -37 + 3) * wide, by = -(90 - Math.sin(g) * 22) * up;
          if (m < 0.5) this.at(c, bx, by + 6, -r.torso + wave(this, 1.8) * 0.12, () => this.shape(c, [[-2, 0], [2, 0], [5, 17], [-5, 17]], P.cloth, 3));
          this.ball(c, bx, by, 8, P.cloth, 3.2);
          // two moons
          const blink = still || hurt ? 1 : clamp(Math.abs(((this.clock + 1.2) % 3.7) - 0.12) / 0.09, 0.08, 1), rage = strike ? grow * (1 - over) : 0;
          for (const [x, y, w] of [[1, 116, 11.6], [26, 116, 9.8]]) {
            const X = (x + f * 0.9) * wide, Y = -y * up;
            if (hurt) { const s = w * 0.62, k = lerp(1, 0.62, m); for (const [col, z] of [["#0a1230", 7.4], ["#fdf6c0", 3.6]]) { this.line(c, [[X - s, Y - s * k], [X + s, Y + s * k]], col, z); this.line(c, [[X + s, Y - s * k], [X - s, Y + s * k]], col, z); } continue; }
            if (this.mode === "ink") for (const [z, al] of [[2, 0.12], [1.5, 0.2]]) { c.globalAlpha = this.alpha * al * blink; c.beginPath(); c.arc(X, Y, w * z + wave(this, 3) * 0.8, 0, Math.PI * 2); c.fillStyle = "#fdf0a0"; c.fill(); }
            c.globalAlpha = this.alpha;
            c.beginPath(); c.ellipse(X, Y, w, w * blink, 0, 0, Math.PI * 2); this.shape(c, null, "#fdf6c0", 3.4);
            if (this.mode === "ink" && blink > 0.6) { c.beginPath(); c.arc(X - w * 0.24, Y - w * 0.28, w * 0.38, 0, Math.PI * 2); c.fillStyle = "#ffffff"; c.fill(); }
            if (this.mode === "ink" && (rage > 0.3 || this.state === "win")) {      // lids like closing shells
              const z = x < 10 ? 1 : -1, lid = this.state === "win" ? 0.35 : 0.05; c.save(); c.beginPath(); c.arc(X, Y, w, 0, Math.PI * 2); c.clip();
              this.shape(c, [[X - w * 1.4, Y - w * 1.6], [X + w * 1.4, Y - w * 1.6], [X + w * 1.4, Y - w * (z > 0 ? lid : 1)], [X - w * 1.4, Y - w * (z > 0 ? 1 : lid)]], BODY, 3.2); c.restore();
            }
          }
          // the mouth that is not there, until it is
          if (rage > 0.05) this.shape(c, [v(4 + f, 100), q(15 + f, 104, 27 + f, 100), q(28 + f, 100 - 20 * rage, 16 + f, 100 - 20 * rage), q(3 + f, 100 - 20 * rage, 4 + f, 100)], "#fdf6c0", 3);
          if (this.state === "win") this.shape(c, [v(0 + f, 101), q(15 + f, 90, 31 + f, 102), q(17 + f, 80, 0 + f, 101)], "#fdf6c0", 3);
        });
        // the breaking wave
        if (grow > 0.05 && over < 0.95) {
          const g = grow * (1 - over * over), X = (x) => lerp(34, x, Math.min(1, 0.3 + grow * 0.7)) + over * 8, Y = (y) => y * g, tip = 170;
          this.shape(c, [[X(20), -1], [X(56), Y(-34), X(76), Y(-76)], [X(96), Y(-122), X(136), Y(-116)], [X(tip + 6), Y(-110), X(tip), Y(-74)], [X(154), Y(-96), X(136), Y(-80)], [X(116), Y(-58), X(142), Y(-24)], [X(156), Y(-8), X(188), -1]], SEA, 4.4);
          this.flat(c, [[X(136), Y(-78)], [X(114), Y(-56), X(142), Y(-22)], [X(156), Y(-8), X(184), -2], [X(116), -2], [X(90), Y(-44), X(136), Y(-78)]], DEEP);
          for (const [a, b] of [[36, 0], [50, 6], [64, 12]]) this.line(c, [[X(a), Y(-8)], [X(a + 30), Y(-38 + b), X(a + 42), Y(-76 + b * 2)], [X(a + 54), Y(-100 + b * 2), X(a + 70), Y(-100 + b * 2)]], WET, 3.4);
          this.shape(c, [[X(84), Y(-90)], [X(102), Y(-134), X(140), Y(-126)], [X(184), Y(-116), X(tip + 4), Y(-62)], [X(tip - 4), Y(-80)], [X(tip - 8), Y(-54)], [X(tip - 13), Y(-84)], [X(tip - 22), Y(-62)], [X(tip - 24), Y(-90)], [X(tip - 36), Y(-74)], [X(tip - 36), Y(-98)], [X(118), Y(-108), X(84), Y(-90)]], FOAM, 4);
          this.line(c, [[X(104), Y(-108)], [X(130), Y(-122), X(154), Y(-100)]], "#a9cdea", 2.6);
          // foam boiling up where it lands
          if (grow === 1) for (const [x, y, z] of [[190, -8, 9], [176, -7, 11], [160, -6, 8], [200, -5, 6]]) this.ball(c, x, y, z * (1 - over), FOAM, 3.4);
          if (this.mode === "ink" && !still && g > 0.3) for (const [x, y, z] of [[182, -112, 4.4], [192, -86, 3], [158, -140, 3.6], [128, -146, 2.6], [194, -50, 3.4]]) { c.beginPath(); c.arc(X(x) + over * 14, Y(y) - over * 10, z, 0, Math.PI * 2); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(X(x) + over * 14, Y(y) - over * 10, z - 1, 0, Math.PI * 2); c.fillStyle = FOAM; c.fill(); }
        }
        arm(34, [r.wx, r.wy], 1, false, r.wa + (this.state === "idle" ? wave(this, 1.6, 1) * 0.14 : 0));
        // near side of the whirl: water, a bright band, foam
        this.at(c, cx, 0, 0, () => {
          const w = lerp(74, 98, m), y = lerp(-22, -9, m), n = 5, x = (k) => -w + 2 * w * k, crest = (o) => { const pts = [[-w, -1 + o * 0.2]]; for (let i = 0; i < n; i++) { const h = y * (0.6 + 0.4 * Math.sin((i + 0.5) / n * Math.PI)) + bob(i * 1.7) * (1 - m * 0.6) + o * (1 - m * 0.5); pts.push([x((i + 0.12) / n), h - 7, x((i + 0.55) / n), h - 3], [x((i + 0.95) / n), h + 1, x((i + 1) / n), i === n - 1 ? -1 + o * 0.2 : Math.min(h + 5, 1)]); } return pts; };
          if (m < 0.6) curl(this, c, w - 16, -16 + bob(2.4), lerp(0.9, 0.5, m), 1);
          this.shape(c, [...crest(0), [w * 0.6, 5, 0, 5], [-w * 0.6, 5, -w, -1]], FOAM);
          this.flat(c, [...crest(6), [w * 0.6, 3.4, 0, 3.4], [-w * 0.6, 3.4, -w, -1]], "#5fb2ee");
          this.flat(c, [...crest(12), [w * 0.6, 3.4, 0, 3.4], [-w * 0.6, 3.4, -w, -1]], SEA);
          const s = still ? 0 : (this.clock * 14) % 30;
          for (const k of [-46, -16, 14, 38]) this.line(c, [[k + s * 0.5 - 8, -2], [k + s * 0.5, -5, k + s * 0.5 + 10, -2]], WET, 2.4);
        });
      });
      c.restore();
    },
  });
}
