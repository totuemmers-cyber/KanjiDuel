/* Builds kanji.js from Nihongo Explorer's kanji data, so both apps teach the same thing.

     node tools/build-kanji.js                 builds kanji.js
     node tools/build-kanji.js --check n1a     only checks tools/kanji/n1a.js
     (--from <folder> if Nihongo-Explorer is not next to this project)

   From Nihongo Explorer: level, readings, example words, components.
   Written by hand in tools/kanji/*.js, one or more parts per file:
     level     the enemies' level the kanji belong to
     meanings  "耳 ear, 市 city / market": the text on the answer button, for every kanji of the part
     kun, on   "生 い.きる う.まれる, 千 -": readings to show (at most two, "-" = none) where the
               first two in the source are not the ones to learn first
     words     { 今: [["今週", "こんしゅう", "this week"]] }: example words that replace the source's
     own       { 貰: { kun, on, parts, words } }: everything about a kanji the source does not have
     parts     { 寅: "宀" }: components that replace the source's
     close     "思考心 早急": kanji too close in meaning to be offered against each other
   Kanji whose button texts share a meaning ("think" / "think / consider") are kept apart anyway.
   All common-use (Jōyō) kanji are in, and in n1d.js and n1e.js others that everyday words need; rarer ones are left out.
   The game itself needs none of this: kanji.js is checked in. */
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const source = path.resolve(opt("--from") || path.join(root, "..", "Nihongo-Explorer")), only = opt("--check");
const FILES = ["n5-n4", "n3", "n2", "n1a", "n1b", "n1c", "n1d", "n1e"], LEVELS = ["n5", "n4", "n3", "n2", "n1"];
const LONGEST = 22;                 // characters that fit on an answer button

const window = {};
for (const f of ["kanji-data.js", "kanji-n1.js"]) new Function("window", fs.readFileSync(path.join(source, "en", f), "utf8"))(window);
const ref = new Map([...window.KANJI_DATA, ...window.KANJI_N1_DATA].map((x) => [x.kanji, x]));
const joyo = new Set(JSON.stringify(JSON.parse(fs.readFileSync(path.join(source, "scripts", "joyo-kanji.json"), "utf8"))).match(/[\u4e00-\u9fff]/g));
for (const k of "頬剥叱") joyo.add(k);      // the forms people write and type; the official 頰剝𠮟 are not in the source

const problems = [], parts = [];
for (const f of only ? [only] : FILES) parts.push(...[].concat(require(path.join(__dirname, "kanji", f + ".js"))).map((p) => ({ ...p, file: f })));
const table = (text = "", file) => {
  const t = new Map();
  for (const s of text.split(",").map((s) => s.trim()).filter(Boolean)) {
    const k = s[0], v = s.slice(1);
    if (!/^\s/.test(v)) problems.push(`${file}: "${s}" is not one kanji, a space and its text`);
    if (t.has(k)) problems.push(`${file}: ${k} listed twice`);
    t.set(k, v.trim());
  }
  return t;
};
const strip = (s) => s.replace(/[-～]/g, "");
function readings(k, list, chosen) {
  const all = list.map((x) => strip(x.kana));
  if (!chosen.has(k)) return [...new Set(all)].slice(0, 2);
  const want = chosen.get(k) === "-" ? [] : chosen.get(k).split(/\s+/);
  want.forEach((r) => { if (!all.includes(r)) problems.push(`${k}: reading ${r} is not in the source (${all.join(" ")})`); });
  if (want.length > 2) problems.push(`${k}: more than two readings`);
  return want;
}

for (const p of parts) for (const [k, o] of Object.entries(p.own || {})) {
  if (ref.has(k)) problems.push(`${k}: the source has it now, remove it from "own"`);
  const list = (s) => (s === "-" ? [] : s.split(" ")).map((kana) => ({ kana }));
  ref.set(k, { kanji: k, jlpt: p.level, kun: list(o.kun), on: list(o.on), components: Array.from(o.parts, (radical) => ({ radical })), examples: o.words.map(([word, reading, meaning]) => ({ word, reading, meaning })) });
}

const out = [], seen = new Set(), chosen = { kun: new Map(), on: new Map() }, words = {}, components = {}, close = [];
for (const p of parts) {
  for (const t of ["kun", "on"]) for (const [k, v] of table(p[t], p.file)) chosen[t].set(k, v);
  Object.assign(words, p.words); Object.assign(components, p.parts); close.push(...(p.close || "").split(/\s+/).filter(Boolean));
}
for (const p of parts) for (const [k, m] of table(p.meanings, p.file)) {
  const x = ref.get(k);
  if (!x) { problems.push(`${k}: not in the source`); continue; }
  if (seen.has(k)) problems.push(`${k}: listed twice`);
  seen.add(k);
  if (!p.above && x.jlpt.toLowerCase() !== p.level) problems.push(`${k}: ${p.level} here, ${x.jlpt} in the source`);
  if (!m || m.length > LONGEST) problems.push(`${k}: "${m}" has ${m.length} characters, 1 to ${LONGEST} fit`);
  if (/[^A-Za-z0-9 .'()\/\-éōū]/.test(m)) problems.push(`${k}: odd character in "${m}"`);
  const e = { k, m, kun: readings(k, x.kun, chosen.kun), on: readings(k, x.on, chosen.on),
    w: words[k] || x.examples.slice(0, 2).map((e) => [e.word, e.reading, e.meaning]),
    p: components[k] || [...new Set(x.components.map((c) => c.radical))].join(""), lvl: p.level };
  if (!e.kun.length && !e.on.length) problems.push(`${k}: no reading`);
  if (!e.kun.every((r) => /^[ぁ-んー]+(\.[ぁ-ん]+)?$/.test(r)) || !e.on.every((r) => /^[ァ-ヶー]+$/.test(r))) problems.push(`${k}: odd reading ${e.kun} ${e.on}`);
  if (!e.w.length || !e.w.every((w) => w.length === 3 && w.every(Boolean) && w[0].includes(k))) problems.push(`${k}: odd or missing example word`);
  if (e.w.length > 2) problems.push(`${k}: more than two example words`);
  out.push(e);
}
for (const [what, list] of [["readings", [...chosen.kun.keys(), ...chosen.on.keys()]], ["words", Object.keys(words)]])
  for (const k of list) if (!seen.has(k)) problems.push(`${k}: has ${what} but no meaning`);
for (const k of close.join("")) if (!seen.has(k) && (!only || !ref.has(k))) problems.push(`${k}: in a close group but not in the game`);
const levels = new Set(parts.map((p) => p.level));
const wanted = (x) => LEVELS.includes((x.jlpt || "").toLowerCase()) && (joyo.has(x.kanji) || x.jlpt !== "N1");
const missing = only ? (fs.existsSync(opt("--draft") || "") ? fs.readFileSync(opt("--draft"), "utf8").split("\n").map((l) => l[0]).filter((k) => ref.has(k) && !seen.has(k)) : [])
  : [...ref.values()].filter((x) => wanted(x) && !seen.has(x.kanji)).map((x) => x.kanji);
if (missing.length) problems.push(`missing: ${missing.join("")}`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
if (only) { console.log(`${only}: ${out.length} kanji, ${close.length} close groups, no problems`); process.exit(0); }

out.sort((a, b) => LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl));
const line = (e) => "  " + JSON.stringify(e).replace(/"(\w+)":/g, "$1:");
fs.writeFileSync(path.join(root, "kanji.js"), `/* ============================================================
   Kanji Duel — JLPT N5 to N1 data set
   Generated by tools/build-kanji.js from Nihongo Explorer's data. Do not edit by hand.
   k kanji · m meaning (answer button) · kun / on readings, "." before the okurigana
   w example words [word, reading, meaning] · p components · lvl "n5" to "n1"
   ============================================================ */
const KANJI = [
${out.map(line).join(",\n")}
];

/* Groups of kanji too close in meaning to be offered against each other. */
const CLOSE_MEANINGS = ${JSON.stringify(close)};
`);
console.log(`kanji.js: ${out.length} kanji (${LEVELS.map((l) => `${out.filter((e) => e.lvl === l).length} ${l.toUpperCase()}`).join(", ")})`);
