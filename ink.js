/* Brush-edged shapes for the screens: every <svg data-ink="..."> gets its path once, at load.
   Shapes live in a 1000 x 1000 box and stretch with their element, so nothing is redrawn on resize. */
"use strict";
(() => {
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const f = (n) => Math.round(n * 10) / 10;
  const poly = (pts, turn) => "M" + pts.map(([x, y]) => (turn ? f(y) + " " + f(1000 - x) : f(x) + " " + f(y))).join("L") + "Z";
  /* one long stroke between l and r, dry streaks along both sides */
  function band(l, r, turn, sides = 3) {
    let d = poly([[l, -5], [r, -5], [r, 1005], [l, 1005]], turn);
    const streaks = (x0, dir) => {
      for (let k = 0; k < 13; k++) {
        const x = x0 + dir * (k * 6 - 1), w = 6.6 - k * 0.3;
        for (let y = -rnd() * 200; y < 1000;) {
          const len = (1 - k / 14) * (160 + rnd() * 420), y1 = Math.min(1005, y + len);
          if (y1 > 0) d += poly([[x, y], [x + dir * w, y + len * 0.12], [x + dir * w, y1 - len * 0.2], [x, y1]], turn);
          y += len + (k * k * 5) * rnd() + k * 9;
        }
      }
    };
    if (sides & 1) streaks(l, -1);
    if (sides & 2) streaks(r, 1);
    return d;
  }
  const shapes = {
    band: () => {                            // its lower end frays, seen while it moves
      let d = "";
      for (let x = 100; x < 900; x += 9) d += poly([[x, -5], [x + 9.6, -5], [x + 9.6, 860 + rnd() * 60], [x + 5, 900 + rnd() * rnd() * 100], [x, 860 + rnd() * 60]]);
      return d + band(110, 890).replace(/^[^Z]*Z/, "");
    },              // a stroke from top to bottom
    left: () => band(-60, 900, false, 2),    // everything left of a brushed edge
    right: () => band(100, 1060, false, 1),  // everything right of it
    up: () => band(-60, 900, true, 2),       // everything below it
  };
  document.querySelectorAll("svg[data-ink]").forEach((svg) => {
    svg.setAttribute("viewBox", "0 0 1000 1000");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", shapes[svg.dataset.ink]());
    svg.appendChild(p);
  });
})();
