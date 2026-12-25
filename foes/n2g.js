/* Kanji Duel — more N2 enemies: Oboroguruma, Tomoe. The place: a burning castle at night. */
"use strict";
{
  /* poses may carry more numbers than the usual ones; they are blended the same way
     jaw: how far the mouth gapes · roll: turn of the wheels · near, far: height of the two wheels · tusk: angle of the shafts · jut: the face bursts out of its frame
     edge: 1 = the blade cuts downwards, -1 = upwards · turn: twist of the chest, -1 away, 1 into the blow · two: both hands on the shaft */
  const more = (extra, ...n) => ({ ...pose(...n), ...extra });
  const lerp = (a, b, e) => a + (b - a) * e;
  const to = (a, b, e) => [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
  const step = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const dot = (f, c, x, y, rad, col) => { if (f.mode === "ink") { c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } };
  const fading = (f, c, k, draw) => { if (f.mode !== "ink" || k <= 0) return; c.globalAlpha = f.alpha * Math.min(1, k); draw(); c.globalAlpha = f.alpha; };
  const oval = (f, c, x, y, rx, ry, fill, ink) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (ink) f.shape(c, null, fill, ink); else f.flat(c, null, fill); };

  /* ===== Oboroguruma: a nobleman's ox carriage that lost a quarrel over a parking space ===== */
  const LACQ = "#46365f", DEEP = "#271c3b", SHEEN = "#7d68a6", GOLD = "#d3ac55", OLD = "#8f7038", HAZE = "#b388ff";
  /* a lacquered cart wheel, seen at a slant; tx, ty: where its thickness shows */
  const wheel = (f, c, x, y, rx, ry, turn, o = {}) => f.at(c, x, y, o.a || 0, () => {
    const p = (a, q) => [Math.cos(a) * rx * q, Math.sin(a) * ry * q], n = 7, dim = o.dim;
    oval(f, c, o.tx || 0, o.ty || 0, rx, ry, dim ? "#1d1430" : DEEP, 4);
    oval(f, c, 0, 0, rx, ry, dim ? "#33264a" : LACQ, 4);
    if (f.mode !== "ink") return;
    c.beginPath(); c.ellipse(0, 0, rx * 0.93, ry * 0.93, 0, 2.7, 4.9); c.strokeStyle = dim ? "#54437a" : SHEEN; c.lineWidth = 2.6; c.stroke();
    oval(f, c, 0, 0, rx * 0.76, ry * 0.76, "#1a1129", 3.4); oval(f, c, 0, 0, rx * 0.7, ry * 0.7, dim ? "#2a1c44" : "#3a2560");
    for (let i = 0; i < n; i++) {                                                            // joints of the rim, two spokes to each
      const a = turn + i * Math.PI * 2 / n;
      for (const k of [0.23, 0.67]) { if (o.broken && i === 2) continue; const u = a + k * Math.PI * 2 / n; f.line(c, [p(u, 0.12), p(u, 0.77)], INK, 8.4); f.line(c, [p(u, 0.12), p(u, 0.76)], dim ? "#5b4a7c" : "#8b76b3", 3.8); }
      f.flat(c, [p(a - 0.13, 0.77), p(a - 0.13, 0.98), p(a + 0.13, 0.98), p(a + 0.13, 0.77)], dim ? OLD : GOLD); f.line(c, [p(a, 0.79), p(a, 0.97)], INK, 1.8);
    }
    oval(f, c, 0, 0, rx * 0.25, ry * 0.25, dim ? OLD : GOLD, 3.4); oval(f, c, 1, 1, rx * 0.12, ry * 0.12, DEEP, 2.4);
  });
  /* one shaft for the ox that ran away, bent up like a tusk; root at 0,0 */
  const shaft = (f, c, x, y, a, near, snapped) => f.at(c, x, y, a, () => {
    const L = near ? LACQ : "#33264a", g = near ? GOLD : OLD;
    if (snapped) f.shape(c, [[-4, -5], [40, -1, 70, -6], [62, -1], [74, 1], [64, 4], [70, 8], [34, 10, -4, 6]], L);
    else f.shape(c, [[-4, -5.4], [48, 4, 88, -5], [106, -10, 113, -27], [118, -3, 97, 5], [52, 18, -4, 6]], L);
    f.line(c, [[4, -2], [48, 6, snapped ? 60 : 84, snapped ? -2 : -1]], near ? SHEEN : "#54437a", 2.2);
    if (!snapped) { f.shape(c, [[94, -8], [107, -14, 113, -27], [118, -3, 97, 5]], g, 3.2); f.line(c, [[86, -4], [89, 7]], g, 3.6); }
    f.line(c, [[22, -2], [21, 9]], g, 3.4); f.line(c, [[50, 0], [50, 11]], g, 3.4);
  });
  /* silk cord with a tassel, hanging from 0,0 */
  const tassel = (f, c, x, y, a, l, col) => f.at(c, x, y, a, () => {
    f.line(c, [[0, 0], [0, l]], INK, 4.6); f.line(c, [[0, 0], [0, l]], col, 2.2);
    f.shape(c, [[-3.4, l], [3.4, l], [6, l + 17], [2, l + 14.6], [0, l + 18], [-2.4, l + 14.6], [-6, l + 17]], col, 2.8);
    f.shape(c, [[-4, l - 3], [4, l - 3], [4, l + 2.6], [-4, l + 2.6]], GOLD, 2.4);
  });
  /* mist: a low bank of curls */
  const bank = (f, c, x, y, w, h, now, col, top) => {
    const s = (k) => Math.sin(now * 1.3 + k) * 2.4;
    f.flat(c, [[x - w, y], [x - w * 1.02, y - h * 0.7 + s(0), x - w * 0.62, y - h * 0.62], [x - w * 0.5, y - h * 1.5 + s(1), x - w * 0.12, y - h * 0.9], [x + w * 0.14, y - h * 1.7 + s(2), x + w * 0.42, y - h * 0.7], [x + w * 0.8, y - h * 1.1 + s(3), x + w, y], [x, y + h * 0.35, x - w, y]], col);
    f.line(c, [[x - w * 0.5, y - h * 0.5], [x - w * 0.34, y - h * 1.05 + s(1), x - w * 0.16, y - h * 0.6], [x - w * 0.14, y - h * 0.25, x - w * 0.28, y - h * 0.36]], top, 2.4);
    f.line(c, [[x + w * 0.14, y - h * 0.44], [x + w * 0.32, y - h * 1.1 + s(2), x + w * 0.5, y - h * 0.5], [x + w * 0.5, y - h * 0.16, x + w * 0.36, y - h * 0.3]], top, 2.4);
  };
  /* the face that fills the front; three-quarter view, nose line at x 32 */
  const mug = (f, c, o) => {
    const skin = "#e2d8e8", dim = "#9c8bb6", cut = "#6c5988", hair = "#1b1428", j = o.jaw * 23;
    f.shape(c, [[-15, -86], [61, -82], [64, -40, 62, -10], [60, 4 + j * 0.8, 47, 10 + j], [30, 15 + j, 10, 11 + j], [-8, 6 + j * 0.8, -14, -14], [-19, -40, -15, -86]], f.cel(-17, 0, 63, 0, dim, skin, 0.2));
    f.flat(c, [[62, -58], [63, -30, 60, -8], [56, 4 + j * 0.7, 48, 7 + j], [56, -18, 54, -34]], "#c3b4d2");
    // flakes of white powder have come off
    f.flat(c, [[-12, -26], [-5, -29], [-2, -23], [-7, -20], [-6, -14], [-13, -15]], "#8a6fb5"); f.flat(c, [[55, -29], [60, -31], [60.6, -22], [56, -23]], "#8a6fb5");
    // jaws: teeth dyed black, as was the fashion
    f.shape(c, [[-7, -17], [4, -25, 22, -23], [32, -20, 41, -23], [54, -24, 59, -16], [60, -2 + j * 0.8, 51, 4 + j], [30, 8 + j, 9, 4 + j], [-6, 0 + j * 0.8, -7, -17]], "#a11d3c", 3.8);
    if (o.jaw > 0.3) f.flat(c, [[8, 1 + j], [16, -10 + j * 0.8, 30, -5 + j * 0.8], [42, -10 + j * 0.8, 50, 0 + j], [30, 5 + j, 8, 1 + j]], "#e0506e");
    const top = [[-5, 8], [3.6, 10.6], [14.8, 10.8], [26.2, 10], [36.8, 8.8], [46.2, 7.4], [54, 4]];
    top.forEach(([x, l], i) => { const y = -20.6 - Math.sin(i / 6 * Math.PI) * 1.6, h = i === 1 || i === 5 ? 12.4 : 8.6; f.flat(c, [[x, y], [x + l, y], [x + l - 0.6, y + h - 1.6], [x + l * 0.5, y + h + 1, x + 0.6, y + h - 1.6]], hair); f.line(c, [[x + 2.2, y + 2.4], [x + 2.6, y + h - 3.4]], "#a596c8", 1.9); });
    [[1, 10], [11.6, 10.6], [22.8, 10], [33.4, 9.2], [43.2, 7.6]].forEach(([x, l], i) => { const y = 3 + j + Math.sin((i + 0.5) / 5 * Math.PI) * 2, h = (i === 0 || i === 4 ? 10.5 : 11) - o.jaw * 2.4; f.flat(c, [[x + 0.6, y - h], [x + l * 0.5, y - h - 2, x + l - 0.6, y - h], [x + l, y], [x, y]], hair); f.line(c, [[x + 2.4, y - h + 2], [x + 2.2, y - 2]], "#a596c8", 1.7); });
    f.line(c, [[-8, -30], [-13, -20, -9.6, -6 + j * 0.5]], cut, 2.6); f.line(c, [[59, -30], [62, -20, 60.6, -8 + j * 0.5]], cut, 2.2);
    // eyes, wide open for nine hundred years
    for (const [x, y, rx, ry, k] of [[9, -48, 13, 12.4, -1], [48, -48, 9.8, 11.4, 1]]) {
      f.flat(c, [[x - rx - 4, y - 3], [x, y - ry - 6, x + rx + 4, y - 3], [x + rx + 2, y + ry + 2, x, y + ry + 5], [x - rx - 2, y + ry + 2, x - rx - 4, y - 3]], "#7a5f9e");
      if (o.dizzy) {
        oval(f, c, x, y, rx, ry, "#fff6dc", 3.2); if (f.mode === "ink") { c.beginPath(); for (let i = 0; i <= 30; i++) { const a = i * 0.46 * -k + o.spin, q = i / 30; c.lineTo(x + Math.cos(a) * rx * 0.86 * q, y + Math.sin(a) * ry * 0.86 * q); } c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); }
      } else if (o.hurt) { f.line(c, [[x - rx * k * 0.9, y - 8], [x + rx * k * 0.7, y], [x - rx * k * 0.9, y + 8]], INK, 4); }
      else if (o.blink) { f.line(c, [[x - rx, y - 1], [x, y + 8, x + rx, y - 1]], INK, 3.6); }
      else {
        oval(f, c, x, y, rx, ry, "#fff6dc", 3.4);
        for (const [a, b, d] of [[-0.95, -0.1, -0.5], [-0.8, 0.5, -0.45], [-0.6, 0.78, -0.3]]) f.line(c, [[x + a * rx * 0.95, y + b * ry], [x + d * rx, y + b * ry * 0.5]], "#d8415a", 1.5);
        const px = x + 2.6 + o.look, py = y + 0.6; dot(f, c, px, py, 5.6, "#7a2fd6"); dot(f, c, px, py, 2.9, INK); dot(f, c, px - 2.2, py - 2.4, 1.6, "#ffffff");
      }
      f.line(c, [[x - rx + 1, y + ry + 5], [x, y + ry + 9, x + rx - 1, y + ry + 4]], cut, 2.2);
    }
    // nose: broad, flared, breathing hard
    f.shape(c, [[27, -52], [26, -40, 19, -35], [13, -27, 22, -25], [27, -22, 33, -23], [39, -22, 43, -25.6], [49, -29, 43, -36], [38, -41, 38, -52]], f.cel(15, 0, 47, 0, "#bba9cc", "#f2eaf4", 0.35), 3.2);
    f.flat(c, [[20, -27], [23, -32], [28, -26.4]], INK); f.flat(c, [[36, -26.4], [41, -32], [43, -27.6]], INK);
    f.flat(c, [[25, -54], [40, -54], [38, -44], [28, -44]], skin); f.line(c, [[29.4, -58], [31, -52], [29, -46]], cut, 2.6); f.line(c, [[37, -58], [35.6, -52], [37.4, -46]], cut, 2.6);
    // brows like two brooms
    const up = o.hurt || o.dizzy ? 1 : 0, b = (l) => l.map((p) => p.map((v, i) => (i % 2 ? v - 4 * up : v)));
    f.shape(c, b([[30, -46 - up * 6], [18, -56, 4, -59.6], [-7, -61, -12, -53 + up * 5], [-13, -58], [-20, -58], [-15, -63], [-20, -69], [-10, -68], [-6, -74], [0, -68.6], [7, -73], [11, -66.6], [19, -68], [21, -61], [30, -58]]), hair, 3.2);
    f.shape(c, b([[35, -46 - up * 6], [43, -56, 50, -58.6], [58, -59, 61, -53 + up * 5], [62, -58], [68, -59], [64, -63.6], [67, -69], [60, -67.6], [56, -73], [51, -68], [46, -71], [43, -65.4], [37, -66], [36, -58]]), hair, 3.2);
    f.line(c, b([[21, -56.4], [10, -63, -4, -64]]), "#5d4c80", 2.4); f.line(c, b([[42, -58.6], [49, -64, 57, -63.6]]), "#5d4c80", 2.4);
  };
  /* the box of the carriage round 0,0, the middle of its axle */
  const box = (f, c, o) => {
    // side wall of woven strips, between lacquered posts
    const W4 = (u, v) => [lerp(lerp(-18, -78, u), lerp(-16, -76, u), v), lerp(lerp(-88, -82, u), lerp(3, -2, u), v)];
    f.shape(c, [W4(0, 0), W4(1, 0), W4(1, 1), W4(0, 1)], f.cel(0, -88, 0, 0, "#a98a4a", "#6e5630", 0.42));
    if (f.mode === "ink") for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { const u = 0.08 + i * 0.145, v = 0.05 + j * 0.09, k = (i + j) % 2; f.line(c, [W4(u, v + (k ? 0.08 : 0)), W4(u + 0.13, v + (k ? 0 : 0.08))], k ? "#4d3a26" : "#d6b970", 2.2); }
    f.shape(c, [W4(0.3, 0.14), W4(0.74, 0.14), W4(0.74, 0.4), W4(0.3, 0.4)], "#1d1230", 3.6);                 // a window nobody looks out of any more
    f.flat(c, [W4(0.34, 0.29), W4(0.7, 0.27), W4(0.7, 0.38), W4(0.34, 0.38)], "#6a41ad"); for (const u of [0.42, 0.52, 0.62]) f.line(c, [W4(u, 0.14), W4(u, 0.4)], GOLD, 2.4);
    f.shape(c, [W4(0.92, 0), W4(1.04, 0), W4(1.04, 1.03), W4(0.92, 1.03)], DEEP, 3.4);
    f.shape(c, [W4(-0.02, 0.92), W4(1.06, 0.94), W4(1.06, 1.05), W4(-0.02, 1.05)], LACQ, 3.4);
    // roof: the long slope behind the gable
    f.shape(c, [[-40, -90], [-22, -90, -8, -105], [4, -128, 22, -129], [-36, -124], [-54, -122, -66, -100], [-80, -85, -100, -84], [-101, -75], [-40, -79]], f.cel(-10, -126, -34, -84, LACQ, DEEP, 0.46));
    for (const k of [0.25, 0.5, 0.75]) f.line(c, [[lerp(20, -36, k), lerp(-127, -122, k)], [lerp(3, -54, k), lerp(-125, -119, k), lerp(-9, -66, k), lerp(-104, -99, k)], [lerp(-22, -80, k), lerp(-89, -84, k), lerp(-39, -98, k), lerp(-88, -82, k)]], INK, 2.2);
    f.line(c, [[6, -121], [-6, -112], [-16, -101]], SHEEN, 3.4); f.line(c, [[-42, -83], [-99, -78]], GOLD, 3);
    f.flat(c, [[-32, -112], [-24, -116], [-26, -109], [-17, -108], [-28, -103], [-37, -102]], "#120b1e"); f.line(c, [[-34, -106], [-22, -114]], OLD, 2.4);               // a hole knocked by the rival's men
    f.shape(c, [[24, -136], [-40, -131], [-44, -124], [22, -128]], LACQ, 3.4); f.ball(c, -42, -127.6, 5, OLD, 3);
  };
  const front = (f, c, o) => {
    f.shape(c, [[-22, -88], [-14, -88], [-12, 5], [-20, 5]], f.cel(-22, 0, -12, 0, LACQ, DEEP, 0.5), 3.4); f.line(c, [[-19.6, -60], [-14.6, -60]], GOLD, 3.4); f.line(c, [[-18.6, -8], [-13.4, -8]], GOLD, 3.4);
    f.shape(c, [[60, -84], [67, -84], [67, 1], [60, 1]], DEEP, 3.2); f.line(c, [[61, -8], [66, -8]], OLD, 3);
    f.at(c, 1 + o.jut * 15, 1 + o.jut * 5, 0, () => { c.scale(0.95 + o.jut * 0.09, 1 + o.jut * 0.06); mug(f, c, o); });
    // what the quarrel left of the bamboo blind
    const sw = o.sway, slats = (x0, x1, y0, n, k) => { for (let i = 0; i < n; i++) f.line(c, [[x0 + sw * i * k, y0 + i * 4.4], [x1 + sw * i * k, y0 + i * 4.4 - 0.4]], i % 2 ? "#8c7a35" : "#e0cd7a", 2); };
    f.shape(c, [[-20, -90], [65, -86], [65, -76], [60, -70], [55, -77], [47, -73], [42, -79], [34, -74], [27, -80], [19, -75], [13, -80], [5, -74], [-1, -79], [-9, -72], [-20, -74]], "#b7a350", 3.2);
    for (const y of [-85, -81]) f.line(c, [[-18, y], [64, y + 3]], y < -83 ? "#e0cd7a" : "#7d6b2c", 2);
    f.shape(c, [[-20, -84], [-6, -84], [-5 + sw * 6, -52], [-9 + sw * 7, -48], [-12 + sw * 7, -53], [-16 + sw * 7, -44], [-21 + sw * 7, -49]], "#b7a350", 3.2); slats(-18.6, -7.4, -80, 7, 0.95);
    f.line(c, [[-13, -84], [-13 + sw * 6.4, -52]], "#7b3fc4", 4);
    f.shape(c, [[57, -82], [68, -82], [69 + sw * 5, -58], [64 + sw * 5, -52], [62 + sw * 5, -58], [58 + sw * 5, -55]], "#b7a350", 3); slats(59, 67, -78, 5, 0.95); f.line(c, [[63, -82], [63.6 + sw * 4.6, -58]], "#7b3fc4", 3.4);
    // the curved gable with its crest
    f.shape(c, [[-22, -84], [-14, -100, 2, -112], [22, -124, 42, -112], [58, -100, 66, -84], [22, -90, -22, -84]], "#1f1530", 3.4);
    f.shape(c, [[-42, -93], [-24, -91, -9, -106], [4, -131, 22, -132], [41, -131, 52, -108], [61, -93, 80, -96], [81, -86], [60, -80, 45, -95], [36, -112, 22, -112], [7, -112, -3, -95], [-18, -78, -42, -81]], f.cel(0, -132, 0, -82, LACQ, DEEP, 0.6), 4);
    f.line(c, [[-39, -84.6], [-18, -82, -5, -98], [6, -115.6, 22, -115.6], [37, -115.6, 47, -98], [60, -84, 78, -89.6]], GOLD, 3.2);
    f.line(c, [[-6, -109], [6, -127.4, 21, -128]], SHEEN, 3);
    f.at(c, 22, -101, 0, () => { f.ball(c, 0, 0, 8.6, GOLD, 3); for (let i = 0; i < 5; i++) dot(f, c, Math.sin(i * 1.2566) * 4.6, -Math.cos(i * 1.2566) * 4.6, 2, DEEP); dot(f, c, 0, 0, 1.5, DEEP); });
    f.shape(c, [[14, -133], [30, -133], [27, -142], [22, -146], [17, -142]], GOLD, 3.4); f.line(c, [[22, -142], [22, -135]], OLD, 2);
    tassel(f, c, -37, -83, sw * 0.5 - o.pitch, 9, "#c23a6e"); tassel(f, c, 77, -87, sw * 0.6 - o.pitch, 7, "#c23a6e");
  };
  const CHIPS = [[-2.9, 60, 6], [-2.3, 88, 5], [-1.9, 66, 7], [-1.3, 92, 5], [-0.8, 70, 6], [-0.3, 84, 5], [0.2, 62, 6], [2.7, 74, 5]];
  defineFoe({
    id: "oboro", level: "n2", temper: "heavy", name: "朧車", sub: "OBORO-GURUMA · THE GHOST COACH", call: "IT", size: 1.04,
    intro: "Nine hundred years ago it lost a quarrel over a parking space. It has not calmed down, and you are standing exactly where it wants to park.",
    colors: { foe: "#b388ff", deep: "#4a2f80", glow: "#eadcff", slab: "#38245f", under: "#c79a3e", name: "#f3eaff" },
    palette: { robe: "#5b4585", trim: "#d3ac55", skin: "#e2d8e8", helm: "#271c3b", crest: "#d3ac55", cloth: "#b388ff" },
    crest: [
      { fill: "#8a5fe0", d: "M10 74Q-14 72-6 54 -16 36 4 28L96 28Q116 36 106 54 114 72 90 74Z" },
      { fill: "#e6dcec", stroke: "#140d1c", "stroke-width": "3", d: "M10 10H90L91 56Q86 74 68 82L50 92 32 82Q14 74 9 56Z" },
      { fill: "#8f7dac", d: "M12 10H22Q16 50 34 81 14 74 10 56Z", opacity: ".8" },
      { fill: "#2c2042", stroke: "#140d1c", "stroke-width": "3", d: "M-9 6Q14 8 25-6 36-20 50-20 64-20 75-6 86 8 109 6L107 19Q84 20 71 6 61-6 50-6 39-6 29 6 16 20-7 19Z" },
      { fill: "none", stroke: "#e0b95c", "stroke-width": "3.6", d: "M-5 15Q18 16 29 2 40-10 50-10 60-10 71 2 82 16 105 15" },
      { fill: "#e0b95c", stroke: "#140d1c", "stroke-width": "2.4", d: "M50-2A7 7 0 1 1 49.9-2Z" },
      { fill: "#fff6dc", stroke: "#140d1c", "stroke-width": "3", d: "M30 29A11 11 0 1 1 29.9 29ZM70 29A11 11 0 1 1 69.9 29Z" },
      { fill: "#7a2fd6", d: "M32 36A5 5 0 1 1 31.9 36ZM68 36A5 5 0 1 1 67.9 36Z" },
      { fill: "#1b1428", d: "M49 39Q34 27 14 33L5 29 12 24 7 16 20 19 28 13 35 20 46 22ZM51 39Q66 27 86 33L95 29 88 24 93 16 80 19 72 13 65 20 54 22Z" },
      { fill: "#c4b2d6", stroke: "#140d1c", "stroke-width": "2.2", d: "M45 38H55L57 47 62 53 57 57H43L38 53 43 47Z" },
      { fill: "#a11d3c", stroke: "#140d1c", "stroke-width": "3", d: "M19 68Q26 58 50 58 74 58 81 68 76 74 64 78 50 82 36 78 24 74 19 68Z" },
      { fill: "#1b1428", d: "M25 66 34 62.6 34 74 27 71ZM36 62 49 61 49 78 37 75ZM51 61 64 62 63 75 51 78ZM66 62.6 75 66 73 71 66 74Z" },
    ],
    build: { leg: [20, 20], arm: [20, 20], spine: 60, neck: 10, chains: [], gap: 150, size: 1, hop: 16 },
    poses: {
      idle:   more({ jut: 0, jaw: 0.04, roll: 0, near: 0, far: 0, tusk: 0 }, -6, -47, 0, 0, 40, -60, 0, 44, 0, -56, 0, -40, -60),
      coil:   more({ jut: -0.1, jaw: 0, roll: -1.1, near: 0, far: 15, tusk: -0.1 }, -26, -52, -0.3, 0, 30, -60, 0, 24, 0, -76, 0, -50, -60),
      dash:   more({ jut: 0.4, jaw: 0.7, roll: 2.2, near: 8, far: 26, tusk: -0.1 }, 2, -58, -0.26, 0, 50, -60, 0, 50, 0, -50, 0, -30, -60),
      strike: more({ jut: 1, jaw: 1, roll: 3.6, near: 26, far: 0, tusk: -0.13 }, 18, -56, 0.13, 0, 60, -60, 0, 64, 0, -40, 0, -20, -60),
      follow: more({ jut: 1, jaw: 1, roll: 3.8, near: 20, far: 0, tusk: -0.13 }, 20, -53, 0.15, 0, 60, -60, 0, 66, 0, -40, 0, -20, -60),
      hit:    more({ jut: 0, jaw: 0.6, roll: -0.8, near: 0, far: 18, tusk: 0.12 }, -20, -52, -0.2, 0, 20, -60, 0, 30, 0, -66, 0, -50, -60),
      win:    more({ jut: 0.2, jaw: 0.75, roll: 0.3, near: 0, far: 4, tusk: -0.1 }, -6, -49, -0.1, 0, 40, -60, 0, 44, 0, -56, 0, -40, -60),
      fall:   more({ jut: 0, jaw: 0.45, roll: 0, near: 0, far: 0, tusk: 0 }, 0, -47, 0, 0, 20, -60, 0, 62, 0, -50, 0, -20, -60),
    },
    draw(c, S) {
      const { r } = S, still = calm(), now = still ? 0 : this.clock, t = this.t, defeat = this.state === "defeat", atk = this.state === "attack" ? t : -1;
      const e = defeat ? step(t, 0.16, 0.58) : 0, d = e * e, thud = defeat ? Math.sin(step(t, 0.58, 0.8) * Math.PI) * 4 : 0, flat = defeat ? step(t, 0.5, 0.86) : 0;
      const idle = this.state === "idle", creak = idle ? Math.sin(now * 1.3) * 0.07 : 0, laugh = this.state === "win" && !still ? Math.abs(Math.sin(now * 7)) : 0;
      c.save();
      if (defeat) { c.rotate(-r.tilt); c.translate(0, -r.lift); }
      const X = lerp(r.hx, -48, d), Y = lerp(r.hy, -36, d) - thud - laugh * 3, tip = lerp(r.torso, 0.33, d) + creak * 0.25, spin = r.roll + creak * 2 + (this.state === "win" ? now * 0.6 : 0);
      const o = { jut: r.jut * (1 - d), jaw: clamp(r.jaw + (idle ? Math.sin(now * 2.6) * 0.05 : 0) - laugh * 0.35, 0, 1), dizzy: defeat && t > 0.45, hurt: this.state === "hit" || defeat, spin: now * 2, pitch: tip,
        blink: idle && !still && (now * 0.23) % 1 > 0.972, look: idle ? Math.sin(now * 0.8) * 1.6 : 1.6, sway: Math.sin(now * 1.7) * 0.14 - clamp(r.torso, -0.3, 0.3) * 0.9 + (defeat ? -0.3 * d : 0) };
      // the haze it brings along
      if (d < 0.9) {
        fading(this, c, 0.5 * (1 - d), () => { for (const [x, y, l, w, k] of [[-84, -60, 74, 15, 0], [-70, -112, 58, 12, 2], [-102, -34, 52, 11, 4], [60, -112, 44, 10, 1]]) this.at(c, X + x, Y + 47 + y, -1.95 + Math.sin(now * 0.8 + k) * 0.08, () => { const b = Math.sin(now * 1.6 + k) * 5; this.flat(c, [[-6, 0], [l * 0.1, -w - 4, l * 0.42, -w * 0.5 + b], [l * 0.7, w * 0.1 + b, l, -w * 0.9 - b], [l * 0.86, w * 0.9 + b, l * 0.5, w * 0.9 + b * 0.5], [l * 0.1, w * 1.1, -6, 0]], HAZE); }); });
        fading(this, c, 0.75 * (1 - d), () => { bank(this, c, X - 66, -3, 56, 20, now, "#7d55cc", "#c9adff"); bank(this, c, X + 58, -5, 46, 17, now + 2, "#7d55cc", "#c9adff"); });
      }
      // far wheel, far shaft, axle
      wheel(this, c, lerp(X + 42, X + 30, d), -45 - r.far + d * 9, lerp(27, 31, d), lerp(39, 35, d), spin + 0.4, { tx: 7, ty: 0, dim: true, a: d * -0.3 });
      if (defeat && d > 0.2) shaft(this, c, X + 58, lerp(-40, -20, d), 0, false, false); else this.at(c, X, Y, tip, () => { c.translate(58, -1); c.rotate(r.tusk * 0.8 - 0.05); c.scale(0.72, 0.86); shaft(this, c, 0, 0, 0, false); });
      this.at(c, X, Y, tip, () => {
        this.shape(c, [[-60, 0], [40, -4], [40, 4], [-60, 9]], DEEP, 3.6);
        box(this, c, o);
        if (d > 0.3) { this.shape(c, [[-46, -2], [-64, -5], [-58, 0], [-68, 3], [-59, 5], [-64, 10], [-46, 9]], "#c89a5a", 3.4); this.line(c, [[-48, 2], [-58, 2.4]], "#7a4f2a", 1.8); }          // the splintered axle
      });
      // near wheel: sits on the axle, or goes its own way
      if (!defeat) wheel(this, c, X - 50, -43 - r.near, 34, 42, spin, { tx: 7, ty: 0 });
      if (d > 0.2) shaft(this, c, X + 34, -12, lerp(-0.1, 0.02, d), true, true); else this.at(c, X, Y, tip, () => shaft(this, c, -17, 5, r.tusk + 0.05, true));
      this.at(c, X, Y, tip, () => front(this, c, o));
      if (defeat) {
        const k = 1 - (1 - step(t, 0.1, 0.8)) ** 2, f2 = flat * flat;
        wheel(this, c, lerp(X - 50, -142, k), lerp(-43, -17, f2) - Math.sin(step(t, 0.1, 0.45) * Math.PI) * 16, lerp(34, 41, f2), lerp(42, 12, f2), spin - k * 5, { tx: lerp(7, 0, f2), ty: lerp(0, 6, f2), broken: true });
      }
      // mist round the wheels, in front
      if (d < 0.9) fading(this, c, 0.86 * (1 - d), () => { bank(this, c, X - 40, 1, 52, 14, now + 1, "#a37cf0", "#ecdfff"); bank(this, c, X + 34, 0, 40, 11, now + 3, "#a37cf0", "#ecdfff"); });
      else fading(this, c, 0.55, () => { bank(this, c, -96, 1, 40, 8, now, "#7d55cc", "#c9adff"); });
      // the blow: splinters, dust and a ring of cold light
      if (atk > 0.2 && atk < 0.56 && !still) {
        const k = step(atk, 0.2, 0.56), q = 0.25 + 0.75 * (1 - (1 - k) ** 2), x = 124, y = -66;
        fading(this, c, 1.5 - k * 4, () => { const p = []; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9, l = (i % 2 ? 0.5 : 1) * (22 + q * 34); p.push([x + Math.cos(a) * l, y + Math.sin(a) * l]); } this.flat(c, p, HAZE); this.flat(c, p.map((v) => to([x, y], v, 0.6)), "#f6eeff"); });
        CHIPS.forEach(([a, l, w], i) => fading(this, c, 2 - k * 2, () => this.at(c, x + Math.cos(a) * l * q, y + Math.sin(a) * l * q + k * k * 60, a + k * 8, () => this.shape(c, [[-w * 1.8, -w * 0.4], [w * 1.8, -w * 0.5], [w * 1.2, w * 0.5], [-w * 1.6, w * 0.4]], i % 2 ? GOLD : LACQ, 2.6))));
        fading(this, c, 1.1 - k * 1.2, () => { for (const [u, v] of [[-66, 1], [-96, 0.7]]) bank(this, c, X + u - k * 34, -2 - k * 6, 24 * v * (0.8 + k), 20 * v * (0.8 + k * 0.5), 1, "#cdb6e6", "#fbf4ff"); });
      }
      if (defeat && t > 0.56 && t < 1.1 && !still) { const k = step(t, 0.56, 1.1); fading(this, c, 1.2 - k * 1.2, () => { for (const [u, v] of [[36, 1], [-92, 0.9]]) bank(this, c, u + Math.sign(u) * k * 26, -1 - k * 5, 24 * v * (0.7 + k), 18 * v * (0.8 + k * 0.4), 1, "#cdb6e6", "#fbf4ff"); }); }
      // stars round a dizzy head
      if (o.dizzy && t > 0.7) for (let i = 0; i < 3; i++) { const a = now * 2.4 + i * 2.1, x = -30 + Math.cos(a) * 44, y = -176 + Math.sin(a) * 10; this.at(c, x, y, a, () => this.shape(c, [[0, -7], [2, -2], [7, 0], [2, 2], [0, 7], [-2, 2], [-7, 0], [-2, -2]], "#ffe08a", 2.8)); }
      c.restore();
    },
  });

  /* ===== Tomoe: no horns, no curse; she is simply better at this than you ===== */
  const RED = "#d9203f", WINE = "#7f1230", WHITE = "#fbf4ec", GREY = "#b9a9c4", HAIR = "#191325";
  /* three commas chasing each other */
  const commas = (f, c, q, col) => { if (f.mode === "ink") for (let i = 0; i < 3; i++) f.at(c, 0, 0, i * Math.PI * 2 / 3, () => {
    dot(f, c, 0, -q * 0.5, q * 0.36, col); f.flat(c, [[-q * 0.3, -q * 0.7], [q * 0.1, -q * 1.12, q * 0.62, -q * 0.74], [q * 0.98, -q * 0.4, q * 0.92, q * 0.14], [q * 0.72, -q * 0.34, q * 0.24, -q * 0.3]], col); }); };
  /* laced rows of plates: top width, bottom width, height, rows; the last row is white */
  const lames = (f, c, w0, w1, h, n, near) => {
    const a = near ? RED : WINE, b = near ? WHITE : GREY, s = h / n;
    for (let i = n - 1; i >= 0; i--) {
      const p = lerp(w0, w1, i / n), q = lerp(w0, w1, (i + 1) / n), y = i * s, last = i === n - 1;
      f.shape(c, [[-p, y], [p, y], [q, y + s + 1], [0, y + s + 4, -q, y + s + 1]], last ? b : near ? f.cel(-14, 0, 14, 0, "#a3163a", RED, 0.36) : a, 3);
      f.line(c, [[-q + 2.4, y + s - 2.4], [0, y + s + 0.4, q - 2.4, y + s - 2.4]], last ? a : b, 2);
      for (const u of [-0.5, 0, 0.5]) f.line(c, [[u * p, y + 2], [u * q, y + s - 4]], last ? a : near ? "#ff8295" : "#b23a55", 1.6);
    }
  };
  /* the naginata: near hand at 0,0; k shortens it when it swings towards us */
  const naginata = (f, c, x, y, a, short, edge) => f.at(c, x, y, a, () => {
    const k = short * 0.93;
    const X = (l) => l.map((p) => p.map((v, i) => (i % 2 ? v : v * k)));
    f.shape(c, X([[-74, -3], [62, -3], [62, 3], [-74, 3]]), "#3a2440", 3.6); f.line(c, X([[-70, -1], [60, -1]]), "#7a5a80", 1.8);
    f.shape(c, X([[-79, -4], [-68, -4], [-68, 4], [-79, 4]]), "#e0b24a", 3);
    f.shape(c, X([[38, -3.8], [62, -3.8], [62, 3.8], [38, 3.8]]), RED, 3); for (const u of [43, 48, 53, 58]) f.line(c, X([[u, -3.4], [u + 2.6, 3.4]]), WHITE, 1.6);
    c.save(); c.scale(1, Math.abs(edge) < 0.12 ? 0.12 : edge);
    f.shape(c, X([[66, -5], [84, -5, 99, -11], [112, -17, 121, -29], [122, -8, 107, 3], [93, 13, 74, 8.4], [66, 6.6]]), f.cel(0, -16, 0, 8, "#97a3c4", "#f4f8ff", 0.42), 3.6);
    f.line(c, X([[72, 0.6], [92, 0, 105, -9], [113, -14, 117.6, -22]]), "#6f7ea6", 1.8);
    c.restore();
    f.shape(c, X([[60, -7], [66, -7], [66, 7], [60, 7]]), "#e0b24a", 3);
  });
  /* never into the ground: seen from the front the shaft looks shorter */
  const fore = (y, a) => { const s = Math.sin(a), k = Math.abs(s) < 0.02 ? 9 : s > 0 ? (-y - 5) / (s * 104 + 6) : (-y - 1) / (-s * 73); return (1 + Math.max(0.1, k) ** -8) ** -0.125; };
  defineFoe({
    id: "tomoe", level: "n2", temper: "quick", name: "巴", sub: "TOMOE · THE WOMAN WARRIOR", call: "HER", size: 1.12,
    intro: "The chronicles call her a warrior worth a thousand. She has read them, corrected two kanji and would now like a look at yours.",
    colors: { foe: "#ff3b5c", deep: "#8a1230", glow: "#ffe0e4", slab: "#6e1029", under: "#2a1a30", name: "#fff3ee" },
    palette: { robe: "#d9203f", trim: "#fbf4ec", skin: "#f3cba6", helm: "#191325", crest: "#ff5a72", cloth: "#fbf4ec" },
    crest: [
      { fill: "#191325", d: "M40 0Q34-20 58-24 92-26 104 0 112 24 100 52 98 30 88 18 78 4 60 4Z" },
      { fill: "#fbf4ec", stroke: "#191325", "stroke-width": "2.4", d: "M20 24-8 14-4 26-12 36 20 36Z" },
      { fill: "#191325", d: "M50-6Q84-4 84 34L80 66H20L16 34Q16-4 50-6Z" },
      { fill: "#d9203f", stroke: "#191325", "stroke-width": "3", d: "M-6 100 4 76 30 74 50 90 70 74 96 76 106 100Z" },
      { fill: "#f3cba6", d: "M24 26H76L77 54Q74 72 50 88 26 72 23 54Z" },
      { fill: "#b9785f", d: "M24 26H34Q28 54 44 84 26 72 23 54Z", opacity: ".7" },
      { fill: "#191325", d: "M50 2Q24 4 22 30L18 62 28 66 30 40 46 20 54 20 70 40 72 66 82 62 78 30Q76 4 50 2Z" },
      { fill: "#fbf4ec", stroke: "#191325", "stroke-width": "2.6", d: "M17 22Q50 12 83 22L83 34Q50 24 17 34Z" },
      { fill: "#191325", d: "M26 40 46 47 46 51 26 46ZM74 40 54 47 54 51 74 46Z" },
      { fill: "#ffffff", d: "M28 51Q38 47 46 55 38 61 30 57ZM72 51Q62 47 54 55 62 61 70 57Z" },
      { fill: "#191325", d: "M35 50H42V59H35ZM58 50H65V59H58ZM26 52Q36 45 47 55L46 57Q36 49 27 54ZM74 52Q64 45 53 55L54 57Q64 49 73 54Z" },
      { fill: "#c4183a", d: "M41 73Q50 69 59 73 50 80 41 73Z" },
      { fill: "#fbf4ec", stroke: "#191325", "stroke-width": "2", d: "M58-8 68-6 66 4 56 2Z" },
    ],
    build: { leg: [35, 35], arm: [27, 29], spine: 49, neck: 14, chains: [[1.68, -17, 14, 8.6, 0.85], [1.5, -18, 9, 8.4, 1.1], [1.46, -18, 7, 8.4, 0.85]], gap: 140, size: 1, hop: 12, drop: [-52, -6, -0.02] },
    poses: {
      idle:   more({ edge: 1, turn: 0, two: 1 }, -8, -62, 0.06, 0.02, 14, -68, 0.42, 30, 0, -38, 0, 0, 0),
      coil:   more({ edge: -1, turn: -1, two: 1 }, -20, -52, -0.06, 0.12, -8, -72, 2.72, 28, 0, -50, 0, 0, 0),
      dash:   more({ edge: -1, turn: -0.2, two: 1 }, 6, -54, 0.3, -0.16, 20, -76, 1.3, 46, -8, -54, -10, 0, 0),
      strike: more({ edge: -1, turn: 1, two: 1 }, 8, -52, 0.24, -0.16, 32, -86, -0.26, 54, 0, -56, 0, 0, 0),
      follow: more({ edge: -1, turn: 1, two: 1 }, 10, -54, 0.1, -0.08, 28, -100, -1.02, 54, 0, -54, 0, 0, 0),
      hit:    more({ edge: 1, turn: -0.5, two: 1 }, -18, -57, -0.36, -0.22, 6, -88, -0.7, 30, -5, -44, 0, 0, 0),
      win:    more({ edge: 1, turn: 0.4, two: 0 }, -4, -68, -0.05, -0.08, 36, -74, -1.5, 18, 0, -22, 0, -22, -66),
      fall:   more({ edge: 1, turn: 0, two: 0 }, 10, -64, -0.1, -0.2, 14, -58, 0, -2, -21, -4, 3, 13, -94),
    },
    draw(c, S) {
      const { r, P, B, spine } = S, still = calm(), now = still ? 0 : this.clock, atk = this.state === "attack" ? this.t : -1, held = this.holds(), down = held ? 0 : clamp(-r.tilt / 1.45, 0, 1), skin = P.skin, sdim = "#c08a72", tw = r.turn;
      const k = fore(r.wy, r.wa), ax = Math.cos(r.wa) * k, ay = Math.sin(r.wa) * k;
      // the path of the blade: along the ground, then up through everything
      if (atk > 0.16 && atk < 0.46 && !still && this.mode === "ink") {
        const a1 = r.wa, a0 = lerp(2.3, a1, step(atk, 0.24, 0.46)), O = [], I = [], G = [];
        for (let i = 0; i <= 22; i++) { const e = i / 22, a = lerp(a0, a1, e), q = fore(r.wy, a) * 107, w = 30 * Math.sin(Math.min(1, e * 1.15) * 2.7) * (1 - step(atk, 0.3, 0.46) * 0.6), p = (l) => [r.wx + Math.cos(a) * l, r.wy + Math.sin(a) * l]; O.push(p(q)); I.push(p(q - w)); G.push(p(q - w * 0.42)); }
        this.flat(c, [...O, ...I.reverse()], RED); this.flat(c, [...O, ...G.reverse()], "#fff0ea");
      }
      // ponytail and the tails of the headband
      if (held || this.t < 0.45) { this.ribbon(c, S, 2, 6, 9, GREY, null); this.ribbon(c, S, 1, 6, 10, WHITE, "#d5c6d8"); }
      const tail = this.ribbon(c, S, 0, 19, 5, HAIR, "#0d0915");
      if (this.mode === "ink") { c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift); for (const u of [0.36, 0.62]) { const p = tail.L.slice(0, 11).map((q, i) => to(q, tail.R[i], u)); this.line(c, p, "#4c4270", 1.8); } c.restore(); }
      /* arm: quilted sleeve with splints, big laced guard over the shoulder */
      const armTo = (sx, x, y, bend, near) => {
        const s = near ? "#4a3560" : "#2e2140", sh = spine(sx, B.spine - 6), dd = Math.hypot(x - sh[0], y - sh[1]), q = Math.min(1, (B.arm[0] + B.arm[1] - 0.6) / (dd || 1)), h = to(sh, [x, y], q), el = joint(sh[0], sh[1], h[0], h[1], B.arm[0], B.arm[1], bend), a = Math.atan2(h[1] - el[1], h[0] - el[0]);
        this.limb(c, sh, el, 8.6, 7.4, s); this.limb(c, el, h, 7.6, 5.4, s);
        this.at(c, el[0], el[1], a, () => { this.shape(c, [[5, -7.4], [23, -6], [24, 0], [23, 6], [5, 7.4]], near ? this.cel(0, -7, 0, 7, RED, "#a3163a", 0.55) : WINE, 3); this.line(c, [[11, -6.6], [11, 6.6]], near ? WHITE : GREY, 2); this.line(c, [[17, -6], [17, 6]], near ? WHITE : GREY, 2); });
        return { sh, el, h, guard: () => this.at(c, sh[0], sh[1] - 4, (Math.atan2(el[1] - sh[1], el[0] - sh[0]) - Math.PI / 2) * 0.5, () => {
          if (down) { c.translate(down * 3.5, 0); c.scale(1 - down * 0.24, 1); }
          lames(this, c, 11.5, 14.5, 31, 4, near); this.shape(c, [[-12.4, -4], [0, -8, 12.4, -4], [12.4, 2], [0, -1, -12.4, 2]], near ? "#e0b24a" : "#8f6a34", 3); }) };
      };
      const fist = (h, near, a) => this.at(c, h[0], h[1], a, () => { this.ball(c, 0, 0, 5.8, near ? skin : sdim, 3.4); for (const x of [-2, 1.4]) this.line(c, [[x, 0.4], [x + 0.4, 4.6]], "#8a5240", 1.5); });
      const far = armTo(12, r.wx + ax * 32 * r.two, r.wy + ay * 32 * r.two, 1, false);
      if (!held) fist(far.h, false, 0);
      far.guard();
      // legs: white hakama gathered below the knee, laced shin guards
      const leg = (x, y, side) => {
        const near = side > 0, hip = [r.hx + side * 6, r.hy], ank = [x, y - 8], kn = joint(hip[0], hip[1], ank[0], ank[1], B.leg[0], B.leg[1], -1), white = near ? WHITE : GREY, dim = near ? GREY : "#8878a0", v = Math.atan2(ank[1] - kn[1], ank[0] - kn[0]);
        this.shape(c, [[x - 7, y - 11], [x - 8, y], [x + 15, y], [x + 15, y - 6, x + 6, y - 11]], near ? "#33264a" : "#221832", 3.6); this.line(c, [[x - 6, y - 3], [x + 13, y - 3]], near ? "#6b5590" : "#46365f", 1.8);
        this.limb(c, kn, ank, 8, 6, near ? "#4a3560" : "#2e2140");
        this.at(c, kn[0], kn[1], v, () => {
          this.shape(c, [[4, -9.4], [12, -10.4], [26, -7.6], [26, 5], [8, 7.6]], near ? this.cel(0, -9, 0, 7, RED, "#a3163a", 0.6) : WINE, 3.2);
          for (const l of [13, 19]) this.line(c, [[l, -9], [l, 6.4]], near ? WHITE : GREY, 2);
        });
        const m = to(kn, ank, 0.24), n = [Math.cos(v + 1.57), Math.sin(v + 1.57)];
        this.shape(c, [[hip[0] + 11, hip[1] - 2], [kn[0] + 21, kn[1] - 9, m[0] - n[0] * 10, m[1] - n[1] * 10], [m[0] + 1, m[1] + 4, m[0] + n[0] * 10, m[1] + n[1] * 10], [kn[0] - 17, kn[1] + 5, hip[0] - 13, hip[1]]], near ? this.cel(-26, 0, 40, 0, dim, white, 0.36) : white, 3.8);
        this.line(c, [[hip[0] + 3, hip[1] + 8], [kn[0] + 7, kn[1] - 4, m[0] - n[0] * 3, m[1]]], dim === GREY ? "#9384ab" : "#6b5a86", 1.8); this.line(c, [[hip[0] - 5, hip[1] + 10], [kn[0] - 5, kn[1], m[0] + n[0] * 5, m[1] + n[1] * 4]], dim === GREY ? "#9384ab" : "#6b5a86", 1.8);
      };
      leg(r.bx, r.by, -1); leg(r.fx, r.fy, 1);
      // skirt of laced plates, swung by the hips
      this.at(c, r.hx, r.hy, r.torso * 0.6, () => {
        for (const [x, q, near] of [[-17 + down * 11, 0.42, false], [18, -0.4, true], [-6, 0.14, true], [8 + tw, -0.12, true]]) this.at(c, x + tw * 1.4, -7, q * (1 - down * 0.85) - tw * 0.09, () => lames(this, c, 8, 11.6, 26, 3, near));
      });
      // breastplate: white lacquer, her crest on it
      this.at(c, r.hx, r.hy, r.torso, () => {
        this.shape(c, [[-13, -4], [-15, -22, -18, -34], [-18, -46, -11, -50], [2, -53, 13, -49], [20, -44, 19, -32], [17, -18, 14, -4]], this.cel(-17, 0, 19, 0, GREY, WHITE, 0.3));
        this.flat(c, [[-17, -36], [-11, -34, -8, -20], [-7, -10, -8, -5], [-12.6, -5], [-14, -20, -17, -36]], "#a3163a"); this.line(c, [[-15.6, -34], [-9, -32, -7, -18], [-6.6, -10, -7, -5]], INK, 2);
        this.at(c, 7.6 + tw * 2, -30, 0, () => { c.scale(1 - Math.abs(tw) * 0.08, 1); commas(this, c, 9.6, RED); });
        for (const y of [-15, -10.4]) this.line(c, [[-6, y], [6, y + 3, 15.6, y]], RED, 2.4);
        this.line(c, [[-12, -50], [-9, -43]], RED, 4); this.line(c, [[13, -49], [13, -42]], RED, 4);
        this.shape(c, [[-14, -8], [0, -5, 15, -8], [15.6, -1], [0, 2, -14.6, -1]], "#33264a", 3.4);
        this.shape(c, [[9, -7], [15, -8], [15, 0], [10, 1]], "#e0b24a", 2.6);
      });
      // neck and head
      this.limb(c, spine(1, B.spine - 3), [S.head[0] - 1, S.head[1] + 6], 6.6, 6, sdim, 1);
      this.at(c, r.hx, r.hy, r.torso, () => { this.shape(c, [[-9, -51], [0, -56], [3, -49], [12, -52], [9, -45], [1, -43], [-7, -46]], WHITE, 3); this.line(c, [[-6, -50], [2, -45], [9, -49]], RED, 2.2); });
      this.at(c, S.head[0] + 1, S.head[1] - 2, r.torso * 0.3 + r.head, () => {
        c.scale(1.12, 1.12);
        const ouch = this.state === "hit" || (!held && this.t < 0.45), out = !held && !ouch, roar = atk > 0.13 && atk < 0.46, blink = this.state === "idle" && !still && (now * 0.26) % 1 > 0.965, s = Math.sin(now * 2.1) * 1.4 * (1 - down);
        this.shape(c, [[4, 10], [-10, 13, -17, 3], [-21, -10, -13, -19], [-2, -26, 9, -20], [17, -14, 14, 0]], HAIR, 3.6);
        // the knot of hair, tied high
        this.shape(c, [[-8, -20], [-16, -30, -24, -21], [-26, -12, -15, -11]], HAIR, 3.4); this.shape(c, [[-11, -23], [-6, -19], [-12, -11], [-17, -15]], RED, 2.8);
        this.shape(c, [[-6, -9], [4, -15, 14, -9], [15.6, -2], [15.4, 4], [14, 11, 8.6, 14.6], [1, 14, -5, 7]], this.cel(-7, 0, 16, 0, sdim, skin, 0.27), 3.2);
        this.shape(c, [[-6, -2], [-11, -4, -10, 2], [-9, 6, -5, 4]], sdim, 2.4);
        // eyes: level, open, already deciding where to hit you
        const up = roar || ouch ? 1.2 : 0;
        this.flat(c, [[-3.4, -5.4 - up], [2, -6.8 - up, 7.4, -2.8 + up * 0.4], [7, -0.8 + up * 0.4], [2, -4.4 - up, -3.2, -3.6 - up]], HAIR); this.flat(c, [[16, -5.6 - up], [13.6, -6 - up, 10.6, -2.8 + up * 0.4], [10.8, -0.9 + up * 0.4], [13.4, -3.8 - up, 15.8, -3.8 - up]], HAIR);
        if (out || blink) { this.line(c, [[-2.6, 1.6], [2, 4.4, 6.6, 2]], INK, 2.2); this.line(c, [[10.8, 2], [13, 4, 15.4, 1.4]], INK, 2); }
        else if (ouch) { this.line(c, [[-2.4, -0.6], [4.6, 2], [-2, 4.2]], INK, 2.2); this.line(c, [[15.4, -0.6], [11, 2], [15.2, 4.2]], INK, 2); }
        else {
          this.flat(c, [[-3, 0.6], [2, -2.8, 6.8, 1.6], [3, 4.8, -2, 3.2]], "#ffffff"); this.flat(c, [[15.8, 0.6], [13, -2.6, 10.6, 1.6], [12.6, 4.4, 15.4, 3]], "#ffffff");
          dot(this, c, 3.2, 1.1, 2.3, "#6e2338"); dot(this, c, 13.6, 1.1, 2, "#6e2338"); dot(this, c, 3.4, 1.1, 1.2, INK); dot(this, c, 13.8, 1.1, 1.1, INK);
          this.line(c, [[-4.8, -0.6], [-2.8, 0.4], [2, -3, 7, 1.4]], INK, 2.1); this.line(c, [[10.4, 1.4], [13, -2.8, 16.2, 0]], INK, 2);
        }
        this.line(c, [[9.2, 2], [10.6, 6], [8.6, 6.6]], "#a8664e", 1.7);
        if (roar) { this.flat(c, [[4.6, 8.6], [9, 7.4, 12.8, 8.6], [12.4, 13, 8.8, 13.2], [5, 13, 4.6, 8.6]], "#6d0f22"); this.flat(c, [[5.4, 8.8], [9, 8, 12.2, 8.8], [12, 10.2], [5.8, 10.2]], "#ffffff"); }
        else if (ouch) this.flat(c, [[5.4, 10.6], [9, 8.4, 12, 10.4], [9, 12.8, 5.4, 10.6]], "#6d0f22");
        else { this.flat(c, [[5, 9.8], [7.6, 8.8, 9, 9.4], [10.4, 8.8, 12.2, 9.6], [9, 12.4, 5, 9.8]], "#c4183a"); this.line(c, this.state === "win" ? [[4, 9], [8.6, 11.2, 13.2, 8.2]] : [[4.8, 9.8], [8.8, 10.4, 12.6, 9.6]], "#6d0f22", 1.2); }
        this.line(c, [[0, 7.6], [3, 8.4]], "#e08a78", 2);                                                                      // an old scratch on the cheek
        // fringe, a lock before the ear
        this.shape(c, [[8, -21], [-8, -23, -11, -8], [-12, 4, -8 + s * 0.5, 15], [-6 + s, 19], [-3.6 + s * 0.4, 12], [-5, 2, -3, -6], [1, -9], [4, -5], [6, -10], [10, -5], [11, -10], [15.6, -5], [17, -17, 8, -21]], HAIR, 3);
        this.line(c, [[-7, -12], [-2, -18, 5, -18.6]], "#4c4270", 2.2); this.line(c, [[-8.4, 0], [-8.6, 7, -6.4 + s * 0.5, 13]], "#4c4270", 1.6);
        if (held || this.t < 0.45) {
          this.shape(c, [[-17, -11], [-2, -17, 16, -12.6], [16.6, -7.4], [-2, -11.6, -17.6, -5.4]], this.cel(-17, 0, 17, 0, GREY, WHITE, 0.24), 3);
          this.shape(c, [[-15, -11], [-21, -14, -22, -8], [-21, -3, -15, -5]], WHITE, 2.8);
        }
      });
      const lift = (draw) => { c.save(); c.rotate(-r.tilt); c.translate(-this.offset(r), -r.lift); draw(); c.restore(); };
      if (held) naginata(this, c, r.wx, r.wy, r.wa, k, r.edge);
      if (held) fist(far.h, false, r.wa);
      const near = armTo(-14, lerp(r.ox, r.wx, r.two), lerp(r.oy, r.wy, r.two), 1, true);
      if (!held && this.t >= 0.45) {                                          // she has lost the fight, not the headband
        const w = [this.offset(r) + Math.cos(r.tilt) * near.h[0] - Math.sin(r.tilt) * near.h[1], r.lift + Math.sin(r.tilt) * near.h[0] + Math.cos(r.tilt) * near.h[1]], g = step(this.t, 0.5, 0.95);
        lift(() => { for (const [q, col] of [[14, GREY], [0, WHITE]]) this.shape(c, [[w[0] - 3, w[1] - 3], [w[0] + 10, w[1] - 6, w[0] + 15 + q, lerp(w[1], -20, g)], [w[0] + 18 + q, lerp(w[1], -8, g), w[0] + 34 + q, lerp(w[1] + 8, -3, g)], [w[0] + 32 + q, lerp(w[1] + 14, -9, g)], [w[0] + 24 + q, lerp(w[1] + 6, -13, g), w[0] + 22 + q, lerp(w[1], -24, g)], [w[0] + 12, w[1] + 3, w[0], w[1] + 4]], col, 3); });
      }
      fist(near.h, true, held ? r.wa : 0.6); near.guard();
      // dust the blade raised on its way
      if (atk > 0.16 && atk < 0.6 && !still) { const e = step(atk, 0.16, 0.6); fading(this, c, 1.3 - e * 1.4, () => { for (const [u, v] of [[-52, 0.8], [2, 1], [62, 0.75]]) bank(this, c, r.hx + u + e * 26, -1 - e * 5, 22 * v * (0.7 + e), 15 * v * (0.8 + e * 0.6), 1, "#e3a894", "#fff0e2"); }); }
      if (atk > 0.21 && atk < 0.42 && !still) { const e = step(atk, 0.21, 0.42), x = 128, y = -98; fading(this, c, 1.6 - e * 1.7, () => { for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.52, l = 16 + e * (38 + (i % 3) * 12); this.at(c, x + Math.cos(a) * l, y + Math.sin(a) * l, a, () => this.flat(c, [[-9, 0], [0, -2.4], [10, 0], [0, 2.4]], i % 2 ? "#fff0ea" : "#ffb648")); } }); }
    },
    weapon(c, x, y, a) { naginata(this, c, x, y, a, 1, 1); },
  });
}
