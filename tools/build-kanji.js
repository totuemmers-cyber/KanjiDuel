/* Builds kanji.js from Nihongo Explorer's kanji data, so both apps teach the same thing.

     node tools/build-kanji.js [path to Nihongo-Explorer]      (default: ../Nihongo-Explorer)

   From Nihongo Explorer: level, readings, example words, components.
   Written by hand here:  the short meanings on the answer buttons, which readings are worth
   showing, and which kanji mean nearly the same (never offered against each other).
   The game itself needs none of this: kanji.js is checked in. */
"use strict";
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const source = path.resolve(process.argv[2] || path.join(root, "..", "Nihongo-Explorer"));

/* Meanings as shown on the answer buttons. Every kanji in the game has one. */
const MEANINGS = {
  n5: `一 one, 二 two, 三 three, 四 four, 五 five, 六 six, 七 seven, 八 eight, 九 nine, 十 ten,
    百 hundred, 千 thousand, 万 ten thousand, 円 yen / circle, 年 year, 月 month / moon, 日 day / sun,
    時 time / hour, 間 interval / between, 分 minute / part, 半 half, 毎 every, 今 now, 何 what,
    先 ahead / previous, 来 come, 前 before / front, 後 after / behind, 午 noon, 上 up / above,
    下 down / below, 中 middle / inside, 外 outside, 右 right, 左 left, 北 north, 南 south, 東 east,
    西 west, 人 person, 子 child, 女 woman / female, 男 man / male, 友 friend, 父 father, 母 mother,
    学 study / learning, 校 school, 生 life / birth, 本 book / origin, 書 write, 読 read, 見 see / look,
    聞 hear / ask, 話 talk / story, 語 language / word, 食 eat / food, 入 enter, 出 exit / leave, 行 go,
    休 rest / break, 国 country, 天 heaven / sky, 気 spirit / energy, 雨 rain, 電 electricity,
    車 car / wheel, 山 mountain, 川 river, 金 gold / money, 土 earth / soil, 水 water, 火 fire,
    木 tree / wood, 名 name, 白 white, 小 small / little, 大 big / large, 長 long / chief,
    高 high / expensive`,
  n4: `口 mouth, 目 eye, 手 hand, 足 foot / leg, 言 say / word, 飲 drink, 買 buy, 帰 return / go home,
    立 stand, 駅 station, 道 road / way, 花 flower, 田 rice field, 少 few / little, 多 many,
    安 cheap / safe, 新 new, 古 old, 早 early / fast, 店 shop / store, 体 body, 会 meet / society,
    社 company / shrine, 員 member / staff, 仕 serve / work, 事 thing / matter, 工 craft / construction,
    場 place, 力 power / strength, 動 move / motion, 勉 exertion / effort, 強 strong, 使 use / employ,
    作 make / produce, 持 hold / have, 待 wait, 送 send, 始 begin / start, 終 end / finish, 開 open,
    切 cut, 止 stop / halt, 正 correct / right, 走 run, 歩 walk, 起 wake / get up, 教 teach, 知 know,
    考 think / consider, 思 think, 意 meaning / mind, 味 taste / flavor, 問 question,
    題 topic / subject, 答 answer, 文 sentence / text, 字 character / letter, 漢 China / Han,
    英 English / excellent, 理 reason / logic, 医 medicine / doctor, 病 illness / sick,
    院 institution, 週 week, 曜 day of the week, 兄 older brother, 弟 younger brother,
    姉 older sister, 妹 younger sister, 親 parent / intimate, 族 tribe / family, 主 main / master,
    住 live / reside, 町 town, 京 capital, 館 hall / large building, 堂 hall / temple, 室 room,
    屋 shop / roof, 地 ground / earth, 世 world / generation, 界 world / boundary,
    洋 ocean / Western, 海 sea / ocean, 春 spring, 夏 summer, 秋 autumn, 冬 winter, 空 sky / empty,
    風 wind / style, 色 color, 赤 red, 青 blue / green, 黒 black, 心 heart / mind, 運 carry / luck,
    転 revolve / turn, 通 pass through / commute, 家 house / home, 台 stand / platform,
    近 near / close, 重 heavy, 明 bright / clear, 特 special, 別 separate / different,
    悪 bad / evil, 広 wide / spacious, 以 by means of, 図 diagram / map, 同 same,
    集 gather / collect, 映 reflect / project, 画 picture / stroke, 音 sound, 歌 song / sing,
    楽 fun / music, 自 self / oneself, 写 copy / photograph, 紙 paper, 死 death / die,
    質 quality / nature, 者 person / someone, 計 measure / plan, 研 sharpen / study,
    業 business / study, 急 hurry / sudden, 銀 silver, 有 exist / have, 試 try / test,
    験 test / verify, 習 learn / practice, 度 degree / times, 代 substitute / era, 注 pour / note,
    建 build, 元 origin / former, 発 depart / emit, 着 wear / arrive, 売 sell, 借 borrow, 貸 lend,
    公 public, 物 thing / object, 料 fee / material, 鳥 bird, 肉 meat, 茶 tea, 朝 morning,
    昼 noon / daytime, 夜 night, 不 not / un-, 去 leave / past, 品 goods / article,
    用 use / business, 犬 dog, 夕 evening, 方 direction / method, 旅 trip / travel, 服 clothes,
    牛 cow, 真 true / real, 私 I / private, 究 research, 野 field / plain,
    飯 meal / cooked rice, 魚 fish`,
  /* In the game from the start, but above N4 in Nihongo Explorer. They stay in the N4 pool. */
  extra: `耳 ear, 市 city / market, 光 light / shine, 説 theory / explain, 受 receive / accept,
    反 anti / opposite, 進 advance, 寒 cold (weather), 取 take / fetch, 太 thick / fat, 洗 wash,
    県 prefecture, 軽 light (weight), 暑 hot (weather)`,
};

/* Not in Nihongo Explorer at all. */
const OWN = {
  暑: { kanji: "暑", kun: [{ kana: "あつ.い" }], on: [{ kana: "ショ" }], components: [{ radical: "日" }, { radical: "者" }],
    examples: [{ word: "暑い", reading: "あつい", meaning: "hot (weather)" }, { word: "残暑", reading: "ざんしょ", meaning: "lingering summer heat" }] },
};

/* Readings to show where the first two in the source are not the ones to learn first ("-" = none). */
const KUN = `一 ひと.つ, 二 ふた.つ, 三 みっ.つ, 四 よっ.つ よん, 五 いつ.つ, 六 むっ.つ, 七 なな.つ, 八 やっ.つ,
  九 ここの.つ, 十 とお, 千 -, 万 -, 毎 -, 先 さき, 来 く.る, 後 うし.ろ あと, 上 うえ あ.げる, 下 した さ.げる,
  人 ひと, 地 -, 自 みずか.ら, 女 おんな, 生 い.きる う.まれる, 見 み.る, 聞 き.く, 話 はな.す, 食 た.べる, 入 はい.る い.れる, 行 い.く,
  休 やす.む, 天 -, 雨 あめ, 金 かね, 火 ひ, 木 き, 白 しろ.い, 小 ちい.さい, 大 おお.きい, 長 なが.い,
  高 たか.い, 言 い.う, 立 た.つ, 新 あたら.しい, 早 はや.い, 社 -, 動 うご.く, 強 つよ.い, 正 ただ.しい,
  歩 ある.く, 起 お.きる お.こす, 教 おし.える, 味 あじ, 問 と.う, 文 -, 字 -, 病 -, 主 おも ぬし, 住 す.む,
  京 -, 館 -, 室 -, 風 かぜ, 赤 あか.い, 青 あお.い, 黒 くろ.い, 転 ころ.ぶ, 通 とお.る かよ.う, 悪 わる.い,
  広 ひろ.い, 以 -, 図 -, 映 うつ.る うつ.す, 音 おと, 楽 たの.しい, 写 うつ.す, 計 はか.る, 業 -, 銀 -,
  試 ため.す こころ.みる, 度 -, 代 か.わる, 注 そそ.ぐ, 発 -, 着 き.る つ.く, 売 う.る, 公 -, 夜 よる, 方 かた,
  真 ま, 私 わたし わたくし, 魚 さかな, 光 ひかり ひか.る, 受 う.ける, 進 すす.む, 取 と.る, 国 くに,
  家 いえ, 知 し.る, 帰 かえ.る, 開 あ.ける ひら.く, 重 おも.い かさ.ねる, 会 あ.う`;
const ON = `一 イチ, 十 ジュウ, 間 カン, 分 フン ブン, 今 コン, 中 チュウ, 外 ガイ, 南 ナン, 子 シ, 女 ジョ, 読 ドク,
  聞 ブン, 出 シュツ, 気 キ, 金 キン, 白 ハク, 目 モク, 何 -, 道 ドウ, 立 リツ, 早 ソウ, 体 タイ, 会 カイ, 仕 シ,
  事 ジ, 強 キョウ, 切 セツ, 歩 ホ, 病 ビョウ, 主 シュ, 夏 カ, 風 フウ, 赤 セキ, 青 セイ, 通 ツウ, 家 カ, 明 メイ,
  悪 アク, 音 オン, 自 ジ, 質 シツ, 業 ギョウ, 有 ユウ, 験 ケン, 度 ド, 代 ダイ, 建 ケン, 発 ハツ, 不 フ,
  究 キュウ, 野 ヤ, 説 セツ, 反 ハン, 太 タイ, 京 キョウ, 言 ゲン, 右 ウ`;

/* Example words where the source's do not use the readings shown (今日 teaches neither いま nor コン). */
const WORDS = {
  今: [["今", "いま", "now"], ["今週", "こんしゅう", "this week"]],
  時: [["時間", "じかん", "time; hour"], ["時々", "ときどき", "sometimes"]],
  間: [["時間", "じかん", "time"], ["間", "あいだ", "between; interval"]],
  上: [["上", "うえ", "above; on top"], ["上手", "じょうず", "skilled"]],
  下: [["下", "した", "below; under"], ["地下鉄", "ちかてつ", "subway"]],
  人: [["人", "ひと", "person"], ["日本人", "にほんじん", "Japanese person"]],
  父: [["父", "ちち", "(my) father"], ["お父さん", "おとうさん", "father"]],
  母: [["母", "はは", "(my) mother"], ["お母さん", "おかあさん", "mother"]],
  兄: [["兄", "あに", "(my) older brother"], ["お兄さん", "おにいさん", "older brother"]],
  姉: [["姉", "あね", "(my) older sister"], ["お姉さん", "おねえさん", "older sister"]],
  手: [["手紙", "てがみ", "letter"], ["歌手", "かしゅ", "singer"]],
  言: [["言う", "いう", "to say"], ["言語", "げんご", "language"]],
};

/* Kanji too close in meaning to be offered against each other. Kanji whose button texts share a
   meaning ("think" / "think / consider") are kept apart by the game anyway. */
const CLOSE = `出去発 強力勉 学習勉研究教業 者人員 市町京 夜夕 品物事 言話語説 問聞 家屋 気心意 思考心 早急
  作建工 主長 真正 文字書 地土 田野 場地 代世 週曜日 図画写 行進 特別 集会 取受 始元本 広大太 仕業事 館堂院 道方 先前元去 生住 気力`;

const window = {};
new Function("window", fs.readFileSync(path.join(source, "en", "kanji-data.js"), "utf8"))(window);
const ref = new Map(window.KANJI_DATA.map((x) => [x.kanji, x]));
Object.entries(OWN).forEach(([k, x]) => { if (!ref.has(k)) ref.set(k, x); });

const problems = [];
const table = (text) => new Map(text.split(",").map((s) => s.trim()).filter(Boolean).map((s) => [s[0], s.slice(1).trim()]));
const kunFor = table(KUN), onFor = table(ON);
const strip = (s) => s.replace(/-/g, "");
function readings(k, list, chosen) {
  const all = list.map((x) => strip(x.kana));
  if (!chosen.has(k)) return [...new Set(all)].slice(0, 2);
  const want = chosen.get(k) === "-" ? [] : chosen.get(k).split(/\s+/);
  want.forEach((r) => { if (!all.includes(r)) problems.push(`${k}: reading ${r} is not in the source`); });
  return want;
}

const out = [], seen = new Set();
for (const [group, text] of Object.entries(MEANINGS)) {
  for (const [k, m] of table(text)) {
    const x = ref.get(k);
    if (!x) { problems.push(`${k}: not in the source`); continue; }
    if (seen.has(k)) problems.push(`${k}: listed twice`);
    seen.add(k);
    if (group !== "extra" && x.jlpt.toLowerCase() !== group) problems.push(`${k}: ${group} here, ${x.jlpt} in the source`);
    const e = { k, m, kun: readings(k, x.kun, kunFor), on: readings(k, x.on, onFor),
      w: WORDS[k] || x.examples.slice(0, 2).map((e) => [e.word, e.reading, e.meaning]),
      p: [...new Set(x.components.map((c) => c.radical))].join(""), lvl: group === "n5" ? "n5" : "n4" };
    if (!e.kun.length && !e.on.length) problems.push(`${k}: no reading`);
    if (!e.w.length) problems.push(`${k}: no example word`);
    out.push(e);
  }
}
for (const x of ref.values()) if (/^N[45]$/.test(x.jlpt || "") && !seen.has(x.kanji)) problems.push(`${x.kanji}: ${x.jlpt} in the source, missing here`);
for (const t of [kunFor, onFor]) for (const k of t.keys()) if (!seen.has(k)) problems.push(`${k}: has chosen readings but is not in the game`);
for (const k of Object.keys(WORDS)) if (!seen.has(k)) problems.push(`${k}: has own words but is not in the game`);
for (const k of CLOSE.replace(/\s/g, "")) if (!seen.has(k)) problems.push(`${k}: in CLOSE but not in the game`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }

const n5 = out.filter((e) => e.lvl === "n5").length;
const line = (e) => "  " + JSON.stringify(e).replace(/"(\w+)":/g, "$1:");
fs.writeFileSync(path.join(root, "kanji.js"), `/* ============================================================
   Kanji Duel — JLPT N5 & N4 data set
   Generated by tools/build-kanji.js from Nihongo Explorer's data. Do not edit by hand.
   k kanji · m meaning (answer button) · kun / on readings, "." before the okurigana
   w example words [word, reading, meaning] · p components · lvl "n5" | "n4"
   ============================================================ */
const KANJI = [
${out.map(line).join(",\n")}
];

/* Groups of kanji too close in meaning to be offered against each other. */
const CLOSE_MEANINGS = ${JSON.stringify(CLOSE.split(/\s+/))};
`);
console.log(`kanji.js: ${out.length} kanji (${n5} N5, ${out.length - n5} N4)`);
