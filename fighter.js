/* ============================================================
   Kanji Duel — the fighters: skeleton, movement, cloth and brush
   The samurai is drawn here; every enemy brings its own drawing in foes/*.js through defineFoe().
   ============================================================ */
"use strict";

/* The five fights of a run, easiest first. Every enemy of a level shares these numbers.
   alike: how many of the two wrong answers belong to kanji that share a component with the asked one */
const LEVELS = [
  { id: "n5", hits: 3, dmg: 15, timer: 9.0, alike: 0 },
  { id: "n4", hits: 3, dmg: 18, timer: 8.5, alike: 1 },
  { id: "n3", hits: 4, dmg: 21, timer: 8.0, alike: 1 },
  { id: "n2", hits: 4, dmg: 24, timer: 7.5, alike: 2 },
  { id: "n1", hits: 5, dmg: 28, timer: 7.0, alike: 2 },
];
/* Temper changes them a little: a quick enemy leaves less time, a heavy one hits harder but slower. */
const TEMPER = { steady: { dmg: 0, timer: 0 }, quick: { dmg: -3, timer: -1 }, heavy: { dmg: 4, timer: 1 } };
const FOES = [];
function defineFoe(foe) { POSES[foe.id] = foe.poses; BUILDS[foe.id] = foe.build; FOES.push(foe); }

/* A figure is a small skeleton: a pose names where hips, hands and feet are (units; 150 = a man's height, x points at
   the opponent, y is up when negative) and the limbs are worked out from that. States move between poses. */
const pose = (hx, hy, torso, head, wx, wy, wa, fx, fy, bx, by, ox, oy, out = 1) =>
  ({ hx, hy, torso, head, wx, wy, wa, fx, fy, bx, by, ox, oy, out, dash: 0, px: 0, lift: 0, tilt: 0 });
// hip x,y · torso, head lean · weapon hand x,y, angle · front foot · back foot · other hand · 1 = blade drawn
const POSES = {
  samurai: {
    idle:   pose(-5, -58, 0.14, 0.02, 25, -76, -0.72, 31, 0, -38, 0, 0, 0),
    coil:   pose(-18, -50, -0.12, 0.1, -8, -122, -2.45, 27, 0, -44, 0, 0, 0),
    dash:   pose(16, -52, 0.75, -0.35, 12, -116, -2.7, 50, -10, -56, -12, 0, 0),
    strike: pose(10, -44, 0.62, -0.3, 58, -62, 0.42, 56, 0, -56, 0, 0, 0),
    follow: pose(12, -42, 0.7, -0.3, 44, -46, 0.95, 57, 0, -58, 0, 0, 0),
    hit:    pose(-14, -54, -0.5, -0.3, 14, -92, -1.7, 34, -5, -40, 0, 0, 0),
    win:    pose(-2, -66, -0.06, -0.08, 14, -134, -1.35, 19, 0, -21, 0, -20, -66),
    fall:   pose(0, -62, 0.02, -0.1, 20, -84, 0, 12, -4, 2, 0, 24, -128),
  },
};
/* leg, arm: upper and lower length · spine, neck: length · chains of cloth: [anchor on the spine 0-1, x, points, segment, float]
   gap: units between the two when the blow lands · size · hop: height of the leap · drop: where a lost weapon ends */
const BUILDS = {
  samurai: { leg: [35, 35], arm: [25, 25], spine: 47, neck: 13, chains: [[1, -8, 12, 9.5, 1.15], [1, -10, 9, 9.5, 0.95]], gap: 132, size: 1.04 },
};
const INK = "#140d1c";
const mix = (a, b, e) => { const o = {}; for (const k in b) o[k] = a[k] + (b[k] - a[k]) * e; o.out = b.out; return o; };
const joint = (ax, ay, bx, by, l1, l2, bend) => {      // the knee or elbow between two points
  const dx = bx - ax, dy = by - ay, d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.1);
  const a = Math.atan2(dy, dx) + bend * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [ax + Math.cos(a) * l1, ay + Math.sin(a) * l1];
};
const hexTint = (hex, k) => "#" + tint(hex, k).match(/\d+/g).map((v) => Number(v).toString(16).padStart(2, "0")).join("");
const tint = (hex, k) => {                              // k < 0 towards ink, k > 0 towards warm white
  const n = parseInt(hex.slice(1), 16), to = k < 0 ? [18, 10, 34] : [255, 240, 214], m = Math.abs(k);
  return "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (to[i] - v) * m)).join() + ")";
};

class Fighter {
  constructor(side) {
    this.side = side;                 // "L" (player) or "R" (enemy)
    this.facing = side === "L" ? 1 : -1;
    this.scale = 1;
    this.palette = { robe: "#2f55a4", trim: "#e9dcb8", skin: "#e8c39a", helm: "#22315f", crest: "#f0c04a", cloth: "#ee3f35" };
    this.foe = null;                  // the enemy it plays (foes/*.js); null = the samurai
    this.state = "idle";
    this.t = 0; this.dur = 1;
    this.flash = 0;                   // white hit flash
    this.alpha = 1;
    this.clock = rand(0, Math.PI * 2);  // breath and wind; stands still when dt is 0
    this.reach = 0;                   // units to the opponent, known once drawn
    this.from = null;                 // the pose a new state starts from
    this.fills = new Map();
  }
  get kind() { return this.foe ? this.foe.id : "samurai"; }
  trigger(state, dur) {
    this.from = this.rig();
    this.state = state; this.t = 0;
    this.dur = dur || ({ attack: 0.86, hit: 0.55, win: 1.2, defeat: 0.95, idle: 1 }[state] || 0.6);
    if (state === "hit") this.flash = 1;
  }
  update(dt) {
    this.t += dt; this.clock += dt;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.2);
    if ((this.state === "attack" || this.state === "hit") && this.t >= this.dur) this.trigger("idle");
    this.moveCloth(dt);
  }

  /* where every joint is at this moment */
  rig(t = this.t) {
    const K = POSES[this.kind], still = calm(), now = this.clock;
    const breath = still ? 0 : Math.sin(now * 2.6), sway = still ? 0 : Math.sin(now * 1.3);
    const idle = { ...K.idle };
    idle.hy += breath * 1.3; idle.wy += breath * 2.4 + sway; idle.wx += sway * 1.5; idle.oy += breath * 2; idle.hx += sway * 1.6;
    idle.torso += breath * 0.018; idle.head -= breath * 0.02; if (idle.out) idle.wa += sway * 0.035;
    let r = idle;
    const go = still ? 0.12 : 1;      // reduced motion: a step instead of the dash
    if (this.state === "attack") {
      const I = PACE.impact / 1000, end = this.dur;
      const hop = BUILDS[this.kind].hop || 6;
      r = this.track(t, [
        [0, idle],
        [I * 0.38, { ...K.coil, px: -10 }, easeOut],
        [I * 0.82, { ...K.dash, dash: 0.88 * go, lift: still ? 0 : -hop }, (e) => e * e],
        [I, { ...K.strike, dash: go }, easeOut],
        [I + 0.17, { ...K.follow, dash: go, px: 5 }, easeOut],
        [I + 0.27, { ...K.follow, dash: go, px: 4 }],
        [end - 0.12, { ...mix(K.coil, K.idle, 0.75), out: idle.out, dash: 0.03 * go, lift: 0 }, easeInOut],
        [end, idle, easeOut]]);
      const back = clamp((t - I - 0.27) / (end - I - 0.39), 0, 1);
      if (!still) r.lift -= Math.sin(back * Math.PI) * 20;    // springs back to its place
    } else if (this.state === "hit") {
      const far = still ? 0 : -26;
      r = this.track(t, [[0, { ...K.hit, px: far * 0.3 }], [0.07, { ...K.hit, px: far }, easeOut], [0.2, { ...K.hit, px: far * 1.1 }], [this.dur, idle, easeInOut]]);
    } else if (this.state === "win") {
      r = { ...K.win }; r.wy += breath * 2.5; r.hy += breath;
    } else if (this.state === "defeat") {
      const knees = { ...K.hit, hy: K.hit.hy + 16, px: -8, tilt: -0.12 };
      r = this.track(t, [[0, idle], [0.1, K.hit, easeOut], [0.38, knees, easeInOut], [this.dur, { ...K.fall, px: -6, lift: -10, tilt: -1.45 }, (e) => e * e]]);
    }
    const blend = this.state === "attack" ? 0.03 : this.state === "hit" ? 0.04 : 0.16;
    return this.from && t < blend ? mix(this.from, r, clamp(t / blend, 0, 1)) : r;
  }
  track(t, keys) {
    for (let i = 1; i < keys.length; i++) {
      const [end, b, ease] = keys[i], [start, a] = keys[i - 1];
      if (t < end) { const e = clamp((t - start) / (end - start), 0, 1); return mix(a, b, ease ? ease(e) : e); }
    }
    return { ...keys[keys.length - 1][1] };
  }
  offset(r) { return r.dash * this.reach + r.px; }

  /* scarf, cape and mane: chains of points that trail behind the body */
  anchors(r) {
    const B = BUILDS[this.kind], c = Math.cos(r.tilt), s = Math.sin(r.tilt), ox = this.offset(r);
    return B.chains.map(([up, x]) => {
      const l = B.spine * up, ax = r.hx + Math.sin(r.torso) * l + Math.cos(r.torso) * x, ay = r.hy - Math.cos(r.torso) * l + Math.sin(r.torso) * x;
      return [ox + ax * c - ay * s, r.lift + ax * s + ay * c];
    });
  }
  moveCloth(dt) {
    const B = BUILDS[this.kind], at = this.anchors(this.rig());
    if (!this.cloth || this.cloth.kind !== this.kind) {
      this.cloth = B.chains.map(([, , n, seg], i) => Array.from({ length: n }, (_, j) => ({ x: at[i][0] - j * seg * 0.7, y: at[i][1] + j * seg * 0.7, vx: 0, vy: 0 })));
      this.cloth.kind = this.kind; dt = 1;
    }
    const steps = Math.min(120, Math.max(1, Math.round(dt * 120))), h = 1 / 120, still = calm();
    const old = this.cloth.map((pts) => [pts[0].x, pts[0].y]);
    for (let k = 1; k <= steps; k++) {
      const time = this.clock - (steps - k) * h;
      this.cloth.forEach((pts, i) => {
        const [, , , seg, float] = B.chains[i];
        pts[0].x = old[i][0] + (at[i][0] - old[i][0]) * k / steps; pts[0].y = old[i][1] + (at[i][1] - old[i][1]) * k / steps;
        for (let j = 1; j < pts.length; j++) {
          const p = pts[j], q = pts[j - 1], wave = still ? 0 : Math.sin(time * 5.2 - j * 0.85 + i * 1.7);
          p.vx += (-1150 * float + wave * 130) * h; p.vy += (640 + wave * 780 * float) * h;
          p.vx *= 0.965; p.vy *= 0.965;
          let nx = p.x + p.vx * h, ny = Math.min(p.y + p.vy * h, -3);
          const dx = nx - q.x, dy = ny - q.y, d = Math.hypot(dx, dy) || 1;
          // 0 = straight back, positive = hanging. Cloth bends but does not fold, and never curls round to the front.
          let a = Math.atan2(Math.sin(Math.PI - Math.atan2(dy / d, dx / d)), Math.cos(Math.PI - Math.atan2(dy / d, dx / d)));
          if (j > 1) {
            const b = pts[j - 2], along = Math.atan2(q.y - b.y, b.x - q.x);
            a = clamp(a, along - 0.45, along + 0.45);
          }
          const ripple = wave * 0.22;      // at the limit it ripples instead of standing stiff, and the tip droops
          a = Math.PI - clamp(a, Math.min(0.5, -0.75 + j * 0.13) + ripple, 1.5 + ripple);
          nx = q.x + Math.cos(a) * seg; ny = q.y + Math.sin(a) * seg;
          p.vx = clamp((nx - p.x) / h, -1500, 1500); p.vy = clamp((ny - p.y) / h, -1500, 1500);
          p.x = nx; p.y = ny;
        }
      });
    }
  }

  draw(ctx, x, groundY) {
    const B = BUILDS[this.kind], s = this.scale * B.size;
    this.reach = Math.max(0, Math.abs(W - 2 * x) / s - B.gap);      // the opponent stands mirrored on the other side
    const r = this.rig(), down = Math.min(1, -r.tilt / 1.4), off = this.offset(r);
    if (!this.cloth || this.cloth.kind !== this.kind) this.moveCloth(0);
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(x, groundY);
    ctx.scale(this.facing * s, s);
    // ground shadow
    const air = clamp(1 + r.lift / 70, 0.5, 1);
    ctx.fillStyle = "rgba(8,4,16,0.42)";
    ctx.beginPath(); ctx.ellipse(off + (r.fx + r.bx) / 2 - down * 66, 4, ((r.fx - r.bx) / 2 + 20) * air + down * 50, 8.5 * air, 0, 0, Math.PI * 2); ctx.fill();
    if (this.state === "attack" && this.t < 0.4 && !calm()) this.drawRush(ctx, off);
    const hit = this.flash > 0.72;
    if (!hit) {                       // light from the sun behind: the whole figure once, a little up and forward
      ctx.save(); ctx.translate(2.1, -2.1); this.drawPose(ctx, r, "rim"); ctx.restore();
    }
    this.drawPose(ctx, r, hit ? "white" : "ink");
    ctx.restore();
  }
  /* streaks left by the dash */
  drawRush(ctx, off) {
    const long = off - this.offset(this.rig(Math.max(0, this.t - 0.075)));
    if (long < 14) return;
    const P = this.palette, cols = [P.cloth || P.crest, P.robe, "#fff3d6", P.robe, P.crest];
    [-118, -92, -70, -44, -16].forEach((y, i) => {
      const l = long * (0.75 + 0.5 * ((i * 37) % 10) / 10), w = 3 + (i * 5) % 6;
      ctx.fillStyle = cols[i]; ctx.globalAlpha = this.alpha * 0.8;
      ctx.beginPath(); ctx.moveTo(off + 6, y - w / 2); ctx.quadraticCurveTo(off - l * 0.4, y - w * 0.8, off - l, y); ctx.quadraticCurveTo(off - l * 0.4, y + w * 0.6, off + 6, y + w / 2); ctx.fill();
    });
    ctx.globalAlpha = this.alpha;
  }

  /* --- brush: every shape is an ink line with a flat two-tone fill --- */
  drawPose(c, r, mode) {
    this.mode = mode;
    c.save();
    c.lineJoin = "round"; c.lineCap = "round";
    c.translate(this.offset(r), r.lift);
    c.rotate(r.tilt);
    const B = BUILDS[this.kind], l = B.spine;
    const spine = (x, up) => [r.hx + Math.sin(r.torso) * up + Math.cos(r.torso) * x, r.hy - Math.cos(r.torso) * up + Math.sin(r.torso) * x];
    const S = { r, B, P: this.palette, spine, neck: spine(0, l), head: [spine(2, l + B.neck)[0] + Math.sin(r.head) * 8, spine(2, l + B.neck)[1]] };
    if (this.foe) this.foe.draw.call(this, c, S); else this.drawSamurai(c, S);
    if (this.state === "defeat") this.dropWeapon(c, r);
    c.restore();
  }
  cel(x0, y0, x1, y1, light, dark, at = 0.56, shine) {  // hard-edged gradient, kept for the next frame
    const key = [x0, y0, x1, y1, light, dark, at, shine].join();
    let g = this.fills.get(key);
    if (!g) {
      g = ctx.createLinearGradient(x0, y0, x1, y1);
      if (shine) { g.addColorStop(0, shine); g.addColorStop(0.16, shine); g.addColorStop(0.17, light); } else g.addColorStop(0, light);
      g.addColorStop(at, light); g.addColorStop(Math.min(1, at + 0.01), dark); g.addColorStop(1, dark);
      this.fills.set(key, g);
    }
    return g;
  }
  path(c, pts, open) {                // [x,y] = line, [cx,cy,x,y] = curve
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length > 2) c.quadraticCurveTo(p[0], p[1], p[2], p[3]); else c.lineTo(p[0], p[1]); }
    if (!open) c.closePath();
  }
  shape(c, pts, fill, ink = 4) {
    if (pts) this.path(c, pts);
    const m = this.mode;
    c.strokeStyle = m === "ink" ? INK : m === "rim" ? "#ffd48a" : "#ffffff"; c.lineWidth = ink; c.stroke();
    if (m !== "rim") { c.fillStyle = m === "ink" ? fill : "#ffffff"; c.fill(); }
  }
  flat(c, pts, fill) { if (this.mode === "ink") { if (pts) this.path(c, pts); c.fillStyle = fill; c.fill(); } }
  line(c, pts, col, w) { if (this.mode === "ink") { this.path(c, pts, true); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } }
  at(c, x, y, a, draw) { c.save(); c.translate(x, y); c.rotate(a); draw(); c.restore(); }
  ball(c, x, y, rad, fill, ink) { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); this.shape(c, null, fill, ink); }
  limb(c, a, b, w0, w1, col, bulge = 1.12) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(w0, w1) * bulge;
    this.at(c, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
      c.beginPath(); c.arc(0, 0, w0, Math.PI / 2, -Math.PI / 2); c.quadraticCurveTo(L * 0.4, -m, L, -w1); c.arc(L, 0, w1, -Math.PI / 2, Math.PI / 2); c.quadraticCurveTo(L * 0.4, m, 0, w0); c.closePath();
      this.shape(c, null, this.cel(0, -w0, 0, w0, col, tint(col, -0.42), 0.6));
    });
  }
  arm(c, S, sx, to, w0, w1, sleeve, skin, bend = 1) {
    const sh = S.spine(sx, S.B.spine - 7), [l1, l2] = S.B.arm;
    const d = Math.hypot(to[0] - sh[0], to[1] - sh[1]), max = l1 + l2 - 0.5, k = d > max ? max / d : 1;
    const h = [sh[0] + (to[0] - sh[0]) * k, sh[1] + (to[1] - sh[1]) * k], el = joint(sh[0], sh[1], h[0], h[1], l1, l2, bend);
    this.limb(c, el, h, w1 * 1.1, w1 * 0.82, skin); this.limb(c, sh, el, w0, w1 * 1.2, sleeve);
    return { sh, el, h };
  }
  /* wide trouser leg with foot */
  hakama(c, S, fx, fy, col, side) {
    const { r, B } = S, hip = [r.hx + side * 5, r.hy], kn = joint(hip[0], hip[1], fx, fy - 7, B.leg[0], B.leg[1], -1);
    const drift = clamp(-(((this.cloth[0] || [])[3] || {}).vx || 0) * 0.004, -7, 7), hem = fy - 9;
    this.shape(c, [[fx - 7, fy - 9], [fx - 8, fy], [fx + 13, fy], [fx + 13, fy - 4, fx + 4, fy - 10]], "#efe3c8");
    this.line(c, [[fx - 8, fy - 0.5], [fx + 13, fy - 0.5]], "#5a3a22", 3);
    const w = 12;
    this.shape(c, [[hip[0] + 12, hip[1] - 4], [kn[0] + 17, kn[1] - 4, fx + w + drift * 0.3, hem + 2], [fx, hem + 6, fx - w - 5 - drift, hem - 1], [kn[0] - 13, kn[1] + 2, hip[0] - 13, hip[1] - 2]],
      this.cel(-30, 0, 30, 0, tint(col, -0.35), col, side > 0 ? 0.42 : 0.6));
    const ink = tint(col, -0.6);
    this.line(c, [[hip[0] + 3, hip[1] + 8], [kn[0] + 5, kn[1], fx + 3, hem]], ink, 1.6);
    this.line(c, [[hip[0] - 4, hip[1] + 12], [kn[0] - 3, kn[1] + 2, fx - 6 - drift * 0.6, hem - 1]], ink, 1.6);
  }
  /* cloth along a chain; torn = ragged end */
  ribbon(c, S, i, w0, w1, col, back, torn) {
    const pts = this.cloth[i], L = [], R = [], n = pts.length;
    for (let j = 0; j < n; j++) {
      const a = pts[Math.max(0, j - 1)], b = pts[Math.min(n - 1, j + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = (w0 + (w1 - w0) * j / (n - 1)) / 2;
      const nx = -(b.y - a.y) / d * w, ny = (b.x - a.x) / d * w;
      L.push([pts[j].x + nx, pts[j].y + ny]); R.push([pts[j].x - nx, pts[j].y - ny]);
    }
    const soft = (list) => list.slice(1).map((p, j) => (j === list.length - 2 ? p : [p[0], p[1], (p[0] + list[j + 2][0]) / 2, (p[1] + list[j + 2][1]) / 2]));
    const end = [], e0 = L[n - 1], e1 = R[n - 1], bx = pts[n - 2].x - pts[n - 1].x, by = pts[n - 2].y - pts[n - 1].y;
    if (torn) for (let k = 1; k < 6; k++) { const m = k / 6, cut = k % 2 ? 0.75 : -0.15; end.push([e0[0] + (e1[0] - e0[0]) * m + bx * cut, e0[1] + (e1[1] - e0[1]) * m + by * cut]); }
    const rr = R.slice().reverse();
    c.save(); c.rotate(-S.r.tilt); c.translate(-this.offset(S.r), -S.r.lift);
    this.shape(c, [L[0], ...soft(L), ...end, rr[0], ...soft(rr)], col);
    // the shaded underside
    const M = pts.map((p, j) => [(p.x + R[j][0] * 2) / 3, (p.y + R[j][1] * 2) / 3]);
    if (back) this.flat(c, [M[0], ...soft(M), rr[0], ...soft(rr)], back);
    c.restore();
    return { L, R };
  }
  /* long blade pointing along +x; edge 1 = cutting side down */
  katana(c, x, y, a, len, o = {}) {
    this.at(c, x, y, a, () => {
      if (o.edge === -1) c.scale(1, -1);
      const w = o.wide || 1;
      if (o.glow && this.mode === "ink") for (const [lw, al] of [[22, 0.13], [13, 0.2]]) { c.globalAlpha = al; this.line(c, [[14, 0], [len * 0.6, 1, len, -8]], o.glow, lw); c.globalAlpha = this.alpha; }
      this.shape(c, [[9, -3 * w], [len * 0.6, -2 * w, len + 2, -11], [len * 0.92, 1 * w, len * 0.6, 4.4 * w], [len * 0.3, 5 * w, 9, 3.4 * w]], o.steel || "#eef4fb", 3.4);
      this.line(c, [[11, -1.4 * w], [len * 0.6, -0.4 * w, len - 4, -8]], o.spine || "#8b9bb8", 2.4 * w);
      this.shape(c, [[-17, -3.2], [6, -3.2], [6, 3.2], [-17, 3.2]], o.grip || "#2a2036", 3.4);
      if (this.mode === "ink") for (let i = -13; i < 5; i += 6) this.line(c, [[i, -2.4], [i + 3, 2.4]], o.wrap || "#d9c9a0", 1.5);
      this.shape(c, [[6, -7], [10, -7], [10, 7], [6, 7]], o.guard || "#f0c04a", 3);
    });
  }
  weapon(c, x, y, a) {
    if (this.foe) { if (this.foe.weapon) this.foe.weapon.call(this, c, x, y, a); }
    else this.katana(c, x, y, a, 86, { guard: this.palette.crest });
  }
  /* the weapon flies off and stays where build.drop says: [x, y, angle] */
  dropWeapon(c, r) {
    const e = clamp(this.t / 0.62, 0, 1), [ex, ey, ea] = BUILDS[this.kind].drop || [48, -81, 1.72];
    const x = 14 + (ex - 14) * e, y = -80 + (ey + 80) * e * e - Math.sin(e * Math.PI) * 46;
    c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift);
    this.weapon(c, x, y, ea - (1 - e) * 7.2);
    c.restore();
  }
  holds() { return this.state !== "defeat"; }
  handOn(c, h, col, rad = 5.4) { this.ball(c, h[0], h[1], rad, col, 3.6); }

  /* ===== Player: horned-moon helmet, armour, long scarf ===== */
  drawSamurai(c, S) {
    const { r, P, spine } = S, a = [Math.cos(r.wa), Math.sin(r.wa)], one = this.state === "win" || !this.holds();
    const w1 = [r.wx + a[0] * 2, r.wy + a[1] * 2], w2 = one ? [r.ox || -20, r.oy || -70] : [r.wx - a[0] * 11, r.wy - a[1] * 11];
    this.ribbon(c, S, 1, 7, 12, tint(P.cloth, -0.3), null);
    this.ribbon(c, S, 0, 8, 15, P.cloth, tint(P.cloth, -0.34));
    const far = this.arm(c, S, -9, w2, 8.5, 6, tint(P.robe, -0.3), tint(P.helm, -0.1));
    this.hakama(c, S, r.bx, r.by, hexTint(P.robe, -0.28), -1);
    this.sheath(c, S, "#1d1730", P.crest);
    this.hakama(c, S, r.fx, r.fy, P.robe, 1);
    this.handOn(c, far.h, P.skin);
    this.at(c, r.hx, r.hy, r.torso, () => {
      // skirt plates
      for (const [x, k] of [[-13, -0.25], [12, 0.22], [0, 0]]) this.at(c, x, -5, -k, () => {
        this.shape(c, [[-8.5, 0], [8.5, 0], [11, 19], [-11, 19]], this.cel(-9, 0, 11, 0, tint(P.helm, -0.25), P.helm, 0.45));
        this.line(c, [[-9, 8], [9.5, 8]], P.cloth, 2); this.line(c, [[-10, 15], [10.5, 15]], P.crest, 2);
      });
      // breastplate
      this.shape(c, [[-13, -3], [-17, -30, -17, -44], [0, -51, 15, -43], [21, -24, 13, -3]], this.cel(-17, 0, 19, 0, tint(P.helm, -0.3), P.helm, 0.42));
      this.flat(c, [[14, -42], [19.5, -25, 12.5, -5], [9, -5], [15, -25, 10, -43]], tint(P.helm, 0.28));
      for (const y of [-13, -21, -29]) this.line(c, [[-14.5, y], [2, y + 4, 16, y]], P.crest, 1.8);
      this.shape(c, [[-14, -7], [14, -7], [14, 0], [-14, 0]], P.cloth, 3.4);
    });
    this.helmet(c, S);
    // scarf round the neck
    this.at(c, S.neck[0], S.neck[1], r.torso, () => this.shape(c, [[-12, -5], [0, 1, 12, -6], [14, 1, 10, 5], [-2, 10, -13, 4]], this.cel(0, -4, 0, 8, P.cloth, tint(P.cloth, -0.34), 0.5)));
    if (this.holds()) this.weapon(c, r.wx, r.wy, r.wa);
    const near = this.arm(c, S, 7, w1, 9.5, 6.4, P.robe, P.helm);
    this.handOn(c, near.h, P.skin);
    this.plate(c, near, P.helm, P.crest, P.cloth, 1);
  }
  /* shoulder plate that follows the upper arm */
  plate(c, arm, col, trim, lace, k) {
    this.at(c, arm.sh[0], arm.sh[1], (Math.atan2(arm.el[1] - arm.sh[1], arm.el[0] - arm.sh[0]) - Math.PI / 2) * 0.6, () => {
      c.scale(k, k);
      this.shape(c, [[-11, -9], [0, -14, 11, -8], [15, 8, 13, 17], [0, 21, -13, 17], [-15, 6, -11, -9]], this.cel(-13, 0, 14, 0, tint(col, -0.3), col, 0.42));
      this.line(c, [[-12, -1], [0, 3, 12.5, -1]], lace, 2.2); this.line(c, [[-13, 6], [0, 10, 13.5, 6]], lace, 2.2); this.line(c, [[-12.5, 14], [0, 18, 12.5, 14]], trim, 2.4);
    });
  }
  sheath(c, S, col, trim) {
    const r = S.r;
    this.at(c, r.hx + 6, r.hy - 6, Math.PI - 0.34 + r.torso * 0.6, () => {
      this.shape(c, [[-6, -3.6], [40, -2, 74, -9], [75, -2], [40, 6, -6, 4]], col, 3.6);
      this.line(c, [[4, -3], [4, 4]], trim, 3); this.line(c, [[68, -7], [69, -2]], trim, 3);
    });
  }
  helmet(c, S) {
    const { P, r } = S;
    this.at(c, S.head[0], S.head[1], r.torso * 0.45 + r.head, () => {
      this.shape(c, [[-7, -4], [11, -4], [12.5, 2], [9, 11], [0, 14, -7, 8]], this.cel(-8, 0, 13, 0, tint(P.skin, -0.45), P.skin, 0.5));
      this.flat(c, [[0, 4], [12.6, 3], [9, 11], [1, 13, -5, 8]], "#2b1f3c");                                   // half mask
      this.flat(c, [[3, -1], [11, -2.4], [11, 0.8], [5, 1.4]], "#fff"); this.flat(c, [[7, -2], [10, -2.4], [10, 1], [7.4, 1.2]], INK);
      // neck guard, dome, brim
      this.shape(c, [[2, -8], [-14, -8], [-20, 2, -25, 9], [-14, 13, -5, 8], [-3, 0, 2, -8]], this.cel(0, -8, 0, 12, P.helm, tint(P.helm, -0.4), 0.5));
      this.line(c, [[-16, -2], [-9, 1, -3, -1]], P.cloth, 2); this.line(c, [[-20, 5], [-12, 8, -5, 4]], P.crest, 2);
      this.shape(c, [[-15, -6], [-16, -23, 0, -23], [14, -22, 14, -7], [0, -3, -15, -6]], this.cel(-8, -22, 4, -2, P.helm, tint(P.helm, -0.35), 0.62, tint(P.helm, 0.4)));
      this.shape(c, [[-2, -8], [14, -11, 20, -4], [12, -3, -2, -4]], P.crest, 3.2);
      // crescent
      this.shape(c, [[5, -16], [-8, -27, -4, -44], [2, -27, 11, -23], [21, -25, 27, -39], [28, -20, 13, -13]], this.cel(0, -44, 0, -13, "#ffe08a", P.crest, 0.6), 3.6);
    });
  }
}
