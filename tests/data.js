"use strict";
module.exports = ({ test, makePage, read }) => {
const LEVELS = ["n5", "n4", "n3", "n2", "n1"], KANJI_SIGN = /[一-鿿]/;
const data = makePage();
const { KANJI, CLOSE_MEANINGS } = data;
const OTHER_READINGS = data.OTHER_READINGS || new Function(read("kanji.js") + "\nreturn OTHER_READINGS;")();
const byKanji = new Map(KANJI.map((x) => [x.k, x])), at = (l) => KANJI.filter((x) => x.lvl === l);
const hiragana = (s) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
/* the example word whose reading becomes a question; the same rule as readingWord in learn.js */
const askedWord = (x) => {
  const fair = x.w.filter(([word]) => Array.from(word).every((c) => !KANJI_SIGN.test(c) || (byKanji.has(c) && LEVELS.indexOf(byKanji.get(c).lvl) <= LEVELS.indexOf(x.lvl))));
  return fair.find(([word]) => word !== x.k) || fair[0];
};

/* --- data --- */
test("every kanji has a meaning, readings, example words and components", (ok, is) => {
  is(byKanji.size, KANJI.length, "different kanji");
  for (const [l, n] of [["n5", 80], ["n4", 180], ["n3", 360], ["n2", 435], ["n1", 1758]]) is(at(l).length, n, l.toUpperCase() + " kanji");
  for (const x of KANJI) {
    ok(x.m && x.m.length <= 22 && x.p && LEVELS.includes(x.lvl), `${x.k}: meaning, components or level missing`);
    ok(!/\((first|second)( kanji)?\)/.test(x.m), `${x.k}: "${x.m}" says which half of a word it is, not what it means`);
    ok(x.kun.length + x.on.length > 0 && x.kun.length <= 2 && x.on.length <= 2, `${x.k}: needs 1 to 4 readings`);
    ok(x.kun.every((r) => /^[ぁ-んー]+(\.[ぁ-ん]+)?$/.test(r)) && x.on.every((r) => /^[ァ-ヶー]+$/.test(r)), `${x.k}: odd reading`);
  }
  for (const k of "一二三四五六七八九十外休秋朝買鮫茹惹仇昏掟煉隕彗琥珀雁鮎鯵蛤蝙蝠蜥蜴肛脛誹謗戮晰裔") ok(byKanji.has(k), `${k} is missing`);
  ok(CLOSE_MEANINGS.every((g) => Array.from(g).every((k) => byKanji.has(k))), "a close-meaning group names an unknown kanji");
});
test("example words are written as words, and one of them can be asked", (ok) => {
  for (const x of KANJI) {
    ok(x.w.length > 0 && x.w.length <= 2 && x.w.every((w) => w.length === 3 && w.every(Boolean) && w[0].includes(x.k)), `${x.k}: odd example word`);
    for (const [word, reading, meaning] of x.w) {
      ok(/^[一-鿿々ぁ-んァ-ヶー]+$/.test(word) && /^[ぁ-んァ-ヶー]+$/.test(reading), `${x.k}: ${word} ${reading} has signs that are no kanji or kana`);
      ok(meaning.length <= 42, `${x.k}: "${meaning}" is too long for a small window`);
    }
    ok(askedWord(x) || "宇阜嫉".includes(x.k), `${x.k}: every example word needs a harder kanji`);
  }
});
test("f says how common a kanji is within its level", (ok) => {
  ok(KANJI.every((x) => [1, 2, 3].includes(x.f)), "f missing: " + KANJI.filter((x) => ![1, 2, 3].includes(x.f)).slice(0, 5).map((x) => x.k));
  const share = (l, f) => at(l).filter((x) => x.f === f).length / at(l).length;
  ok([1, 2, 3].every((f, i) => Math.abs(share("n1", f) - [0.3, 0.5, 0.2][i]) < 0.06), "N1 is not about 30 / 50 / 20 %: " + [1, 2, 3].map((f) => share("n1", f).toFixed(2)));
  ok(LEVELS.every((l, i) => !i || share(l, 3) >= share(LEVELS[i - 1], 3)), "an easier level has more rare kanji");
  for (const [f, list] of [[1, "日人大学影響"], [2, "嘘噂嬉揃叩騙貰掴研秋犬耳妻"], [3, "璽朕贖蜻蛤戮"]]) for (const k of list) {
    const got = byKanji.get(k).f; ok(f === 2 ? got <= 2 : got === f || k === "蜻", `${k}: f is ${got}`);
  }
});
test("other valid readings of the example words are known", (ok) => {
  const words = new Map(); for (const x of KANJI) for (const [word, reading] of x.w) words.set(word, [...(words.get(word) || []), reading]);
  for (const [word, more] of Object.entries(OTHER_READINGS)) {
    ok(words.has(word), `${word} is not an example word`);
    ok(more.length && more.every((r) => /^[ぁ-んァ-ヶー]+$/.test(r)) && new Set(more.map(hiragana)).size === more.length, `${word}: ${more}`);
  }
  for (const [word, readings] of words) for (const r of readings) for (const s of readings) ok(r === s || OTHER_READINGS[word].includes(r) || OTHER_READINGS[word].includes(s), `${word} is ${r} in one place and ${s} in another`);
  for (const [word, a, b] of [["市場", "いちば", "しじょう"], ["工場", "こうじょう", "こうば"], ["明日", "あした", "あす"], ["今日", "きょう", "こんにち"], ["昨日", "きのう", "さくじつ"], ["人気", "にんき", "ひとけ"], ["上手", "じょうず", "うわて"]])
    if (words.has(word)) ok([a, b].every((r) => words.get(word).includes(r) || OTHER_READINGS[word].includes(r)), `${word}: ${words.get(word)} and ${OTHER_READINGS[word]}`);
});

/* --- answers that would be unfair --- */
const like = (a, b) => Array.from(byKanji.get(a).p).some((c) => byKanji.get(b).p.includes(c));
const close = (a, b) => CLOSE_MEANINGS.some((g) => g.includes(a) && g.includes(b));
test("a component is written the same in every kanji", (ok) => {
  for (const c of "⺨⻞飠⺮釒⻖⻏礻衤⻌⺾⺼⺌⺷") ok(!KANJI.some((x) => x.p.includes(c)), `${c} is still used by ${KANJI.filter((x) => x.p.includes(c)).slice(0, 5).map((x) => x.k)}`);
  for (const pair of ["猫狗", "飲飴", "筆笛", "銀銅", "院隠", "神祈", "道遠"]) ok(like(...pair), `${pair} do not look alike`);
});
test("only kanji with the same meaning are kept out of each other's answers", (ok) => {
  for (const pair of ["鮭鯛", "鯖鰯", "燕鶯", "狼狸", "桃梅", "腕脇", "豆芋", "茸苔"]) ok(!close(...pair), `${pair} are no synonyms`);
  for (const pair of ["会社", "終止", "誹謗", "仇敵", "逢会", "洩漏", "庇護", "結絆", "怯臆", "服衣", "買購", "代替", "書記", "中央", "暗闇"]) ok(close(...pair), `${pair} mean the same`);
});
};
