/* Builds kanji.js from Nihongo Explorer's kanji data, so both apps teach the same thing.

     node tools/build-kanji.js                 builds kanji.js
     node tools/build-kanji.js --check n1a     only checks tools/kanji/n1a.js
     (--from <folder> if Nihongo-Explorer is not next to this project)

   From Nihongo Explorer: level, readings, example words, components, and how common a kanji is.
   Written by hand in tools/kanji/*.js, one or more parts per file:
     level     the enemies' level the kanji belong to
     meanings  "耳 ear, 市 city / market": the text on the answer button, for every kanji of the part
     kun, on   "生 い.きる う.まれる, 千 -": readings to show (at most two, "-" = none) where the
               first two in the source are not the ones to learn first; "+ふさ" = the source lacks it, it is in KANJIDIC
     words     { 今: ["今週|こんしゅう|this week"] }: example words that replace the source's
               (words.js has them for all levels and says how to choose them)
     own       { 貰: { kun, on, parts, words } }: everything about a kanji the source does not have
     parts     "寅 宀由八, 茫 艹氵亡": components that replace the source's (parts.js, for all levels)
     close     "思考心 早急": kanji too close in meaning to be offered against each other
   Kanji whose button texts share a meaning ("think" / "think / consider") are kept apart anyway.
   Every part is written in one form (SAME_PART below): kanji look alike when they share a component.
   From JMdict (EDRDG, CC BY-SA 4.0): other readings of the example words, and which words are common. It is read
   from Nihongo Explorer's .content-cache; what this game needs of it is kept in tools/kanji/jmdict.json,
   which is used where that folder is missing.
   All common-use (Jōyō) kanji are in, and in n1d.js and n1e.js others that everyday words need; rarer ones are left out.
   The game itself needs none of this: kanji.js is checked in. */
"use strict";
const fs = require("fs"), path = require("path"), zlib = require("zlib");
const root = path.join(__dirname, ".."), args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
const source = path.resolve(opt("--from") || path.join(root, "..", "Nihongo-Explorer")), only = opt("--check");
const FILES = ["n5-n4", "n3", "n2", "n1a", "n1b", "n1c", "n1d", "n1e", "words", "parts", "close"], LEVELS = ["n5", "n4", "n3", "n2", "n1"];
const LONGEST = 22;                 // characters that fit on an answer button
/* The same component comes as different characters, some of them only as code points: 飴 ⻞, 館 食. First = the one kept. */
const SAME_PART = ("犭⺨ 食⻞飠 竹⺮ 金釒 阝⻖⻏ 示礻 衣衤 辶⻌ 艹⺾ 月⺼ 小⺌ 羊⺷ 爪爫 心㣺 王玉 日曰 西覀 厶ム 彐ヨ彑 乂メ 攵攴 母毋 臼旧 廾廿 己已巳 "
  + "単單 区區 夾夹 亜亞 斉齊 奥奧 発發 寿壽 曽曾 当當 巻卷 処处 楽樂 竜龍 数數 朮术").split(" ");
/* Single strokes say nothing about how a kanji looks, unless there is nothing else. */
const STROKES = "一丨丶丿";

const window = {};
for (const f of ["kanji-data.js", "kanji-n1.js"]) new Function("window", fs.readFileSync(path.join(source, "en", f), "utf8"))(window);
const ref = new Map([...window.KANJI_DATA, ...window.KANJI_N1_DATA].map((x) => [x.kanji, x]));
/* With --check, kanji that only another file brings along: a close group may name them. */
const elsewhere = new Set(only ? FILES.flatMap((f) => require(path.join(__dirname, "kanji", f + ".js"))).flatMap((p) => Object.keys(p.own || {})) : []);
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
const sameForm = new Map(SAME_PART.flatMap((g) => Array.from(g).slice(1).map((c) => [c, Array.from(g)[0]])));
function components(list) {
  const all = [...new Set(Array.from(list, (c) => sameForm.get(c) || c))], seen = all.filter((c) => !STROKES.includes(c));
  return (seen.length ? seen : all).join("");
}
const strip = (s) => s.replace(/[-～]/g, "");
function readings(k, list, chosen) {
  const all = list.map((x) => strip(x.kana));
  if (!chosen.has(k)) return [...new Set(all)].slice(0, 2);
  const want = chosen.get(k) === "-" ? [] : chosen.get(k).split(/\s+/);
  want.forEach((r, i) => { if (r[0] === "+") want[i] = r.slice(1); else if (!all.includes(r)) problems.push(`${k}: reading ${r} is not in the source (${all.join(" ")})`); });
  if (want.length > 2) problems.push(`${k}: more than two readings`);
  return want;
}

for (const p of parts) for (const [k, o] of Object.entries(p.own || {})) {
  if (ref.has(k)) problems.push(`${k}: the source has it now, remove it from "own"`);
  const list = (s) => (s === "-" ? [] : s.split(" ")).map((kana) => ({ kana }));
  ref.set(k, { kanji: k, jlpt: p.level, kun: list(o.kun), on: list(o.on), components: Array.from(o.parts, (radical) => ({ radical })), examples: o.words.map(([word, reading, meaning]) => ({ word, reading, meaning })) });
}

const out = [], seen = new Set(), chosen = { kun: new Map(), on: new Map() }, words = {}, ownParts = {}, close = [];
for (const p of parts) {
  for (const t of ["kun", "on"]) for (const [k, v] of table(p[t], p.file)) chosen[t].set(k, v);
  for (const [all, some, what] of [[words, p.words, "words"], [ownParts, Object.fromEntries(table(p.parts, p.file)), "parts"]]) for (const k of Object.keys(some || {})) {
    if (all[k]) problems.push(`${k}: ${what} listed twice`);
    all[k] = what === "parts" ? some[k] : some[k].map((w) => (typeof w === "string" ? w.split("|") : w));
  }
  close.push(...(p.close || "").split(/\s+/).filter(Boolean));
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
    p: components(ownParts[k] || x.components.map((c) => c.radical)), lvl: p.level };
  if (!e.kun.length && !e.on.length) problems.push(`${k}: no reading`);
  if (!e.kun.every((r) => /^[ぁ-んー]+(\.[ぁ-ん]+)?$/.test(r)) || !e.on.every((r) => /^[ァ-ヶー]+$/.test(r))) problems.push(`${k}: odd reading ${e.kun} ${e.on}`);
  if (!e.w.length || !e.w.every((w) => w.length === 3 && w.every(Boolean) && w[0].includes(k))) problems.push(`${k}: odd or missing example word`);
  if (e.w.length > 2) problems.push(`${k}: more than two example words`);
  out.push(e);
}
for (const [what, list] of [["readings", [...chosen.kun.keys(), ...chosen.on.keys()]], ["words", Object.keys(words)], ["parts", Object.keys(ownParts)]])
  for (const k of list) if (!seen.has(k) && !only) problems.push(`${k}: has ${what} but no meaning`);
for (const k of close.join("")) if (!seen.has(k) && (!only || !(ref.has(k) || elsewhere.has(k)))) problems.push(`${k}: in a close group but not in the game`);
const levels = new Set(parts.map((p) => p.level));
const wanted = (x) => LEVELS.includes((x.jlpt || "").toLowerCase()) && (joyo.has(x.kanji) || x.jlpt !== "N1");
const missing = only ? (fs.existsSync(opt("--draft") || "") ? fs.readFileSync(opt("--draft"), "utf8").split("\n").map((l) => l[0]).filter((k) => ref.has(k) && !seen.has(k)) : [])
  : [...ref.values()].filter((x) => wanted(x) && !seen.has(x.kanji)).map((x) => x.kanji);
if (missing.length) problems.push(`missing: ${missing.join("")}`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
if (only) { console.log(`${only}: ${out.length} kanji, ${close.length} close groups, no problems`); process.exit(0); }

/* ---- What JMdict knows: other readings of the example words, and how many common words a kanji is in ---- */
const cache = path.join(source, ".content-cache", "JMdict_e.gz"), kept = path.join(__dirname, "kanji", "jmdict.json");
const hiragana = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
const isKanji = (c) => /[一-鿿]/.test(c), all = (text, re) => [...text.matchAll(re)].map((m) => m[1]);
function readJMdict() {
  /* Irregular readings (ik) count: 保つ is also read もつ. Search-only ones (sk) do not. */
  const asked = new Map(), other = {}, common = {}, basic = new Set(), daily = new Set();
  for (const e of out) for (const [word, reading] of e.w) asked.set(word, [...(asked.get(word) || []), reading]);
  /* how common a word is: 1 to 4, from the newspaper ranks (nf01 to nf48) and the lists of basic words (ichi1 …) */
  const worth = (marks) => Math.max(0, ...marks.map((m) => (/^nf/.test(m) ? (49 - m.slice(2)) / 24 + 1 : /1$/.test(m) ? 2 : 1))) + (marks.includes("ichi1") ? 1 : 0);
  for (const entry of zlib.gunzipSync(fs.readFileSync(cache)).toString().split("<entry>").slice(1)) {
    const kana = all(entry, /<r_ele>([\s\S]*?)<\/r_ele>/g).filter((r) => !/re_nokanji|&sk;/.test(r))
      .map((r) => ({ r: all(r, /<reb>(.*?)</g)[0], only: all(r, /<re_restr>(.*?)</g) }));
    for (const el of all(entry, /<k_ele>([\s\S]*?)<\/k_ele>/g)) {
      const word = all(el, /<keb>(.*?)</g)[0], marks = all(el, /<ke_pri>(.*?)</g), w = worth(marks);
      if (marks.includes("ichi1")) for (const c of word) { basic.add(c); if (marks.some((m) => /^nf0[1-4]$/.test(m))) daily.add(c); }
      if (w) for (const c of new Set(word)) if (isKanji(c)) (common[c] = common[c] || []).push(w);
      if (!asked.has(word)) continue;
      for (const { r, only } of kana) if (!only.length || only.includes(word)) other[word] = [...(other[word] || []), r];
    }
  }
  /* The game's own readings of a word count too: it may stand at two kanji. */
  for (const [word, own] of asked) {
    const seen = new Set([hiragana(own[0])]);
    other[word] = [...own, ...(other[word] || [])].filter((r) => !seen.has(hiragana(r)) && seen.add(hiragana(r)));
    if (!other[word].length) delete other[word];
  }
  /* the ten most common words of a kanji are enough: 会 and 不 are in hundreds */
  for (const c of Object.keys(common)) common[c] = Math.round(common[c].sort((a, b) => b - a).slice(0, 10).reduce((s, n) => s + n, 0) * 10) / 10;
  const mine = Object.fromEntries(out.filter((e) => common[e.k]).map((e) => [e.k, common[e.k]]));
  return { other: Object.fromEntries(Object.entries(other).sort(([a], [b]) => (a < b ? -1 : 1))), common: mine,
    basic: out.map((e) => e.k).filter((k) => basic.has(k)).join(""), daily: out.map((e) => e.k).filter((k) => daily.has(k)).join("") };
}
if (fs.existsSync(cache)) fs.writeFileSync(kept, JSON.stringify(readJMdict()).replace(/(\],|\d,)(?=")/g, "$1\n") + "\n");
else console.log("JMdict is not in Nihongo Explorer's .content-cache: using tools/kanji/jmdict.json, which does not know words added since.");
const jmdict = JSON.parse(fs.readFileSync(kept, "utf8"));

/* ---- f: 1 frequent, 2 ordinary, 3 rare, among the kanji of the same level ----
   Three measures, each as a rank within the level: common words in JMdict; words in Nihongo Explorer's JLPT vocabulary,
   where an easier level counts more; its example sentences. A kanji outside the Jōyō list is rare, unless a word
   among the 10,000 basic ones (JMdict's mark ichi1) or several of the sentences are written with it (嘘 噂 叩 貰).
   And none is rare that stands in a basic word among the 2,000 most common ones (nf01 to nf04), be it the only one: 研究, 秋. */
const SHARES = { n5: [0.5, 1], n4: [0.45, 0.95], n3: [0.4, 0.9], n2: [0.35, 0.85], n1: [0.3, 0.8] };       // up to here 1, up to here 2
const OFTEN = 3;                                                                                       // sentences that make a kanji outside the list ordinary
const words5 = new Map(), sentences = new Map();
{
  const w = {};
  for (const n of [5, 4, 3, 2, 1]) new Function("window", fs.readFileSync(path.join(source, `vocab-n${n}.js`), "utf8"))(w);
  for (const n of [5, 4, 3, 2, 1]) for (const { word } of w["VOCAB_N" + n]) for (const c of new Set(word)) if (isKanji(c)) words5.set(c, (words5.get(c) || 0) + n);
  new Function("window", fs.readFileSync(path.join(source, "en", "phrases-data.js"), "utf8"))(w);
  for (const line of w.PHRASES.split("\n")) for (const c of new Set(line.split("\t")[1] || "")) if (isKanji(c)) sentences.set(c, (sentences.get(c) || 0) + 1);
}
for (const l of LEVELS) {
  const list = out.filter((e) => e.lvl === l), score = new Map(list.map((e) => [e, 0]));
  for (const measure of [(e) => jmdict.common[e.k] || 0, (e) => words5.get(e.k) || 0, (e) => sentences.get(e.k) || 0]) {
    const values = list.map(measure).sort((a, b) => b - a);
    for (const e of list) score.set(e, score.get(e) + values.indexOf(measure(e)));
  }
  const inList = (e) => joyo.has(e.k) || l !== "n1";
  list.sort((a, b) => score.get(a) - score.get(b));
  list.forEach((e, i) => { e.f = i < SHARES[l][0] * list.length ? 1 : i < SHARES[l][1] * list.length ? 2 : 3; });
  for (const e of list) if (!inList(e)) e.f = jmdict.basic.includes(e.k) || (sentences.get(e.k) || 0) >= OFTEN ? Math.min(e.f, 2) : 3;
  for (const e of list) if (jmdict.daily.includes(e.k)) e.f = Math.min(e.f, 2);
}

out.sort((a, b) => LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl));
/* short items, as many as fit on a line */
const lines = (items) => items.reduce((rows, s) => { const last = rows[rows.length - 1]; if (last && last.length + s.length < 150) rows[rows.length - 1] += s + ","; else rows.push("  " + s + ","); return rows; }, []).join("\n");
const line = (e) => "  " + JSON.stringify(e).replace(/"(\w+)":/g, "$1:");
fs.writeFileSync(path.join(root, "kanji.js"), `/* ============================================================
   Kanji Duel — JLPT N5 to N1 data set
   Generated by tools/build-kanji.js from Nihongo Explorer's data. Do not edit by hand.
   k kanji · m meaning (answer button) · kun / on readings, "." before the okurigana
   w example words [word, reading, meaning] · p components · lvl "n5" to "n1"
   f how common among the kanji of its level: 1 frequent, 2 ordinary, 3 rare
   Adapted from: JMdict (words, meanings, other readings, frequencies) and KANJIDIC2 (readings),
   © Electronic Dictionary Research and Development Group (https://www.edrdg.org/edrdg/licence.html), CC BY-SA 4.0;
   KanjiVG (components), © Ulrich Apel (https://kanjivg.tagaini.net), CC BY-SA 3.0. Selected, shortened and partly rewritten.
   This file is offered under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).
   ============================================================ */
const KANJI = [
${out.map(line).join(",\n")}
];

/* Groups of kanji too close in meaning to be offered against each other. */
const CLOSE_MEANINGS = ${JSON.stringify(close)};

/* Other readings of the example words, some irregular or only in one of their senses: never a wrong answer. */
const OTHER_READINGS = {
${lines(Object.entries(jmdict.other).map(([w, r]) => `${/^[a-z]/i.test(w) ? `"${w}"` : w}:${JSON.stringify(r)}`))}
};
`);
for (const l of LEVELS) { const n = out.filter((e) => e.lvl === l); console.log(`${l.toUpperCase()}: ${n.length} kanji, ${[1, 2, 3].map((f) => n.filter((e) => e.f === f).length).join(" / ")} frequent / ordinary / rare`); }
console.log(`kanji.js: ${out.length} kanji, ${Object.keys(jmdict.other).length} words with other readings`);
