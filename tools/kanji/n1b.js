/* N1, second of three parts: 365 kanji. The format is explained in ../build-kanji.js. */
"use strict";
/* Meanings as shown on the answer buttons. */
const MEANINGS = `
  舗 shop / paving, 慕 yearn for / adore, 簿 register / ledger, 奉 offer / dedicate, 峰 peak / summit,
  崩 crumble / collapse, 泡 bubble / foam, 砲 cannon / artillery, 縫 sew, 胞 cell (biology), 芳 fragrant,
  褒 praise, 邦 country / nation, 飽 tired of / satiated, 乏 scarce / poor, 妨 hinder / obstruct,
  冒 risk / brave, 紡 spin (thread), 膨 swell / expand, 謀 plot / scheme, 僕 I (male) / servant,
  墨 ink / inkstick, 没 sink / perish, 堀 moat / canal, 翻 turn over / translate, 凡 ordinary / mediocre,
  盆 tray / Obon festival, 摩 rub / friction, 魔 demon / magic, 麻 hemp / linen / numb, 膜 membrane / film,
  抹 erase / powder, 魅 charm / enchant, 妙 strange / exquisite, 矛 spear / halberd, 霧 fog / mist,
  銘 inscription / engrave, 滅 perish / destroy, 免 exempt / permit, 茂 lush / overgrown,
  猛 fierce / ferocious, 盲 blind, 網 net / network, 黙 silence, 紋 family crest / pattern, 躍 leap / jump,
  裕 abundant / well-off, 誘 invite / tempt, 雄 male / heroic, 融 melt / fuse / finance,
  擁 embrace / support, 抑 suppress / hold back, 翼 wing, 枠 frame / limit, 亜 sub- / Asia,
  哀 sorrow / pity, 挨 greeting / push close, 曖 unclear / hazy, 宛 addressed to, 嵐 storm, 畏 awe / fear,
  萎 wither / droop, 尉 captain / lieutenant, 慰 console / comfort, 彙 collection (of words),
  遺 leave behind / legacy, 緯 latitude / weft, 壱 one (formal), 芋 potato / tuber, 姻 marriage,
  淫 lewd / obscene, 韻 rhyme / resonance, 渦 whirlpool / vortex, 浦 bay / inlet, 詠 recite / compose poems,
  悦 joy / delight, 閲 peruse / inspect, 怨 grudge / resentment, 猿 monkey / ape, 縁 fate / bond / edge,
  凹 concave / dent, 往 go / outward trip, 旺 vigorous / thriving, 殴 hit / punch, 翁 old man,
  乙 second (in rank), 卸 wholesale, 嫁 bride / marry, 寡 few / widow, 禍 calamity / disaster,
  稼 earn (money), 箇 counter for items, 蚊 mosquito, 餓 starve, 拐 abduct / kidnap, 劾 impeach / accuse,
  慨 lament / indignation, 骸 skeleton / remains, 垣 fence / hedge, 核 core / nucleus, 殻 shell / husk,
  穫 harvest, 郭 outline / enclosure, 閣 cabinet / tower, 顎 jaw / chin, 傑 outstanding / hero, 拳 fist,
  圏 zone / sphere, 堅 firm / solid, 献 offer / dedicate, 謙 modest / humble, 遣 dispatch / use,
  源 source / origin, 弧 arc, 呉 Wu (ancient China), 碁 Go (board game), 護 protect / guard,
  侯 marquis / feudal lord, 坑 mine / pit, 康 health / well-being, 恒 constant / permanent,
  慌 panic / flustered, 攻 attack, 梗 blockage / outline, 江 inlet / large river, 洪 flood,
  溝 ditch / gutter, 絞 wring / strangle, 衡 balance / scales, 貢 tribute / contribute, 鋼 steel,
  項 item / clause, 拷 torture, 墾 clear land / cultivate, 懇 cordial / earnest, 紺 navy blue,
  佐 assist / major (rank), 沙 sand, 宰 govern / preside, 彩 coloring / colorful, 栽 plant / grow,
  砕 smash / crush, 斎 purify / study room, 裁 judge / cut (cloth), 搾 squeeze / press, 擦 rub / scrape,
  蚕 silkworm, 惨 miserable / cruel, 酸 sour / acid, 司 administer / direct, 士 warrior / expert,
  姿 figure / appearance, 旨 gist / delicious, 氏 surname / clan / Mr., 至 reach / utmost, 視 sight / look at,
  詩 poem / poetry, 諮 consult, 賜 bestow / grant, 雌 female, 飼 keep / raise animals, 侍 samurai / attend,
  慈 mercy / compassion, 滋 nourishing, 璽 imperial seal, 磁 magnetism / porcelain, 鹿 deer,
  軸 axis / axle, 芝 lawn / turf, 舎 building / lodge, 射 shoot / emit, 赦 pardon / forgive,
  謝 apologize / thank, 寂 lonely / quiet, 儒 Confucianism, 寿 longevity / lifespan, 樹 tree / establish,
  需 demand / need, 囚 prisoner / captive, 宗 religion / sect, 就 take up (a post), 衆 crowd / the masses,
  醜 ugly / shameful, 渋 astringent / reluctant, 銃 gun / rifle, 獣 beast / animal,
  縦 vertical / lengthwise, 縮 shrink / shorten, 淑 graceful / ladylike, 瞬 blink / moment,
  准 associate / ratify, 旬 ten days / in season, 殉 martyrdom, 潤 moist / profit, 遵 obey / abide by,
  庶 common people, 序 order / preface, 徐 slow / gradual, 升 shō (1.8 liters), 唱 chant / recite,
  宵 early evening, 昭 bright / Shōwa era, 硝 saltpeter / niter, 礁 reef, 肖 likeness / resemble,
  詳 detailed, 証 proof / evidence, 嘱 entrust / commission, 織 weave / textile, 侵 invade / violate,
  唇 lips, 娠 pregnant, 甚 extreme / enormous, 陣 camp / battle array, 垂 hang down / droop, 帥 commander,
  推 infer / recommend, 髄 marrow / essence, 枢 pivot / hub, 杉 cedar, 瀬 rapids / shallows,
  畝 ridge (in a field), 是 right / just, 井 well (for water), 盛 flourishing / pile up, 聖 holy / sacred,
  誓 swear / vow, 請 request / ask, 逝 pass away, 醒 wake up / sober up, 戚 relatives (kin),
  斥 reject / repel, 拙 clumsy / unskilled, 窃 steal / theft, 節 season / joint, 舌 tongue,
  宣 declare / announce, 扇 fan, 栓 plug / stopper, 旋 circle / revolve, 箋 writing paper / slip,
  羨 envy, 腺 gland, 薦 recommend, 践 put into practice, 遷 transition / relocate, 銭 money / coin,
  善 good / virtue, 漸 gradual, 繕 mend / repair, 膳 meal tray / set meal, 賊 robber / rebel, 属 belong to,
  遜 humble / inferior, 堕 fall / degenerate, 戴 receive (humbly), 隊 squad / troops, 奪 rob / snatch,
  但 however / proviso, 胆 courage / gallbladder, 誕 birth, 鍛 forge / train, 暖 warm, 壇 platform / altar,
  痴 foolish, 稚 immature / childish, 窒 suffocate / nitrogen, 嫡 legitimate (child), 忠 loyalty / faithful,
  衷 inner heart / middle, 張 stretch / spread, 潮 tide, 跳 jump / bounce, 勅 imperial edict,
  朕 I (the emperor), 賃 rent / wages, 津 harbor, 椎 vertebra, 塚 mound, 坪 tsubo (3.3 sq. m),
  鶴 crane (bird), 呈 present / reveal, 提 propose / carry, 逓 relay / successive, 笛 flute / whistle,
  添 attach / add, 展 exhibit / unfold, 斗 dipper / 18 liters, 奴 slave / guy, 刀 sword, 痘 smallpox,
  糖 sugar, 藤 wisteria, 討 attack / debate, 謄 copy / transcript, 透 transparent, 陶 pottery / ceramics,
  騰 rise sharply / soar, 胴 torso / trunk, 峠 mountain pass, 匿 conceal / hide, 独 alone / independent,
  凸 convex / bulge, 屯 station troops, 尼 nun, 弐 two (formal), 匂 smell / scent, 虹 rainbow,
  如 like / as if, 捻 twist / sprain, 納 pay / deliver, 派 faction / dispatch, 婆 old woman, 肺 lung,
  陪 accompany / attend, 博 learned / extensive, 拍 clap / beat, 漠 vague / desert, 閥 clique / faction,
  班 group / team, 畔 shore / field ridge, 煩 worry / troublesome, 藩 feudal domain, 蛮 barbaric / savage,
  批 criticism, 泌 secrete (fluid), 秘 secret / hidden, 罷 dismiss / quit, 肥 fat / fertilizer,
  俵 straw sack, 標 sign / mark, 票 ballot / slip, 評 evaluate / review, 賓 guest / guest of honor,
  賦 levy / endowment, 赴 proceed to / head for, 附 attach / affiliated, 侮 insult / despise,
  墳 burial mound / tomb, 憤 indignation, 奮 rouse / exert oneself, 丙 third (in rank),
  幣 currency / banknote, 弊 harm / our (humble), 陛 Majesty (title), 穂 ear (of grain), 墓 grave / tomb,
  倣 imitate / emulate, 俸 salary / pay, 撲 strike / beat, 朴 simple / plain, 奔 rush / run wild,
  又 again / or, 岬 cape / headland, 密 dense / secret, 蜜 honey / nectar, 盟 alliance / pledge,
  模 model / pattern, 妄 delusion / reckless, 耗 use up / wear out, 矢 arrow, 厄 misfortune / bad luck,
  訳 translate / reason, 柳 willow, 愉 pleasant / cheerful`;

/* Readings to show where the first two in the source are not the ones to learn first ("-" = none). */
const KUN = `邦 -, 飽 あ.きる, 膨 ふく.らむ ふく.れる, 僕 -, 翻 ひるがえ.す ひるがえ.る, 摩 -, 雄 おす お, 亜 -,
  畏 おそ.れる, 萎 な.える, 慰 なぐさ.める, 遺 -, 詠 よ.む, 悦 -, 閲 -, 怨 -, 縁 ふち, 凹 へこ.む, 乙 おと,
  禍 -, 餓 -, 骸 -, 傑 -, 謙 -, 遣 つか.う, 呉 -, 護 -, 恒 -, 項 -, 懇 -, 沙 -, 裁 さば.く た.つ,
  擦 す.る こす.る, 惨 みじ.め, 司 -, 旨 うま.い むね, 視 -, 詩 -, 雌 めす, 侍 さむらい, 鹿 しか, 射 い.る,
  赦 -, 寂 さび.しい, 就 つ.く, 獣 けもの, 証 -, 盛 も.る さか.ん, 請 う.ける, 践 -, 跳 と.ぶ は.ねる,
  透 す.ける す.く, 匿 -, 奴 やつ, 屯 -, 如 -, 納 おさ.める, 婆 -, 畔 あぜ, 罷 -, 肥 こ.える, 標 -, 附 -,
  奔 -, 密 -, 愉 -`;
const ON = `奉 ホウ, 堀 -, 凡 ボン, 宛 -, 嵐 -, 芋 -, 浦 -, 乙 オツ, 卸 -, 箇 カ, 蚊 -, 垣 -, 拳 ケン, 沙 サ, 惨 サン,
  鹿 -, 芝 -, 寂 ジャク, 寿 ジュ, 宗 シュウ, 就 シュウ, 衆 シュウ, 宵 -, 織 シキ, 杉 -, 瀬 -, 畝 -, 是 ゼ, 井 ショウ,
  盛 セイ, 聖 セイ, 請 セイ, 節 セツ, 但 -, 壇 ダン, 嫡 チャク, 津 -, 椎 ツイ, 塚 -, 坪 -, 鶴 -, 提 テイ, 虹 -,
  如 ジョ, 博 ハク, 穂 -, 又 -, 岬 -, 妄 モウ, 耗 モウ, 矢 -`;

/* Example words where the source's are rare, misleading or do not use the readings shown. */
const WORDS = {
  奉: [["奉仕", "ほうし", "service"], ["奉る", "たてまつる", "to offer (respectfully)"]],
  泡: [["泡", "あわ", "bubble; foam"], ["気泡", "きほう", "air bubble"]],
  冒: [["冒険", "ぼうけん", "adventure"], ["冒す", "おかす", "to brave; to risk"]],
  謀: [["陰謀", "いんぼう", "conspiracy"], ["謀る", "はかる", "to plot; to scheme"]],
  僕: [["僕", "ぼく", "I (male)"], ["下僕", "げぼく", "manservant"]],
  没: [["沈没", "ちんぼつ", "sinking"], ["日没", "にちぼつ", "sunset"]],
  翻: [["翻訳", "ほんやく", "translation"], ["翻す", "ひるがえす", "to turn over; to reverse"]],
  抹: [["抹消", "まっしょう", "erasure; deletion"], ["抹茶", "まっちゃ", "powdered green tea"]],
  滅: [["滅亡", "めつぼう", "downfall; ruin"], ["滅びる", "ほろびる", "to perish"]],
  免: [["免許", "めんきょ", "license; permit"], ["免れる", "まぬかれる", "to be spared; to escape"]],
  躍: [["活躍", "かつやく", "active role; great success"], ["躍る", "おどる", "to leap; to pound (heart)"]],
  雄: [["雄", "おす", "male (animal)"], ["英雄", "えいゆう", "hero"]],
  擁: [["抱擁", "ほうよう", "embrace; hug"], ["擁護", "ようご", "defense; protection"]],
  挨: [["挨拶", "あいさつ", "greeting"], ["挨拶状", "あいさつじょう", "greeting card"]],
  曖: [["曖昧", "あいまい", "vague; ambiguous"], ["曖昧さ", "あいまいさ", "ambiguity"]],
  畏: [["畏敬", "いけい", "awe; reverence"], ["畏れる", "おそれる", "to be in awe of"]],
  慰: [["慰める", "なぐさめる", "to console"], ["慰安", "いあん", "comfort; recreation"]],
  彙: [["語彙", "ごい", "vocabulary"], ["語彙力", "ごいりょく", "command of vocabulary"]],
  淫: [["淫ら", "みだら", "lewd; indecent"], ["淫乱", "いんらん", "lewdness"]],
  韻: [["韻", "いん", "rhyme"], ["余韻", "よいん", "reverberation; lingering effect"]],
  渦: [["渦", "うず", "whirlpool"], ["渦中", "かちゅう", "in the middle of (a scandal)"]],
  詠: [["詠む", "よむ", "to compose (a poem)"], ["朗詠", "ろうえい", "recitation (of a poem)"]],
  悦: [["満悦", "まんえつ", "great delight"], ["悦楽", "えつらく", "pleasure"]],
  縁: [["縁", "ふち", "edge; rim"], ["血縁", "けつえん", "blood relation"]],
  凹: [["凹凸", "おうとつ", "unevenness; bumps and dents"], ["凹む", "へこむ", "to be dented"]],
  旺: [["旺盛", "おうせい", "vigorous; hearty"], ["食欲旺盛", "しょくよくおうせい", "having a hearty appetite"]],
  乙: [["甲乙", "こうおつ", "first and second; A and B"], ["乙女", "おとめ", "maiden"]],
  卸: [["卸す", "おろす", "to sell wholesale"], ["卸売", "おろしうり", "wholesale"]],
  嫁: [["花嫁", "はなよめ", "bride"], ["嫁ぐ", "とつぐ", "to marry (into a family)"]],
  箇: [["箇所", "かしょ", "place; spot"], ["箇条書き", "かじょうがき", "itemized list"]],
  蚊: [["蚊", "か", "mosquito"], ["蚊取り線香", "かとりせんこう", "mosquito coil"]],
  拐: [["誘拐", "ゆうかい", "abduction"], ["誘拐犯", "ゆうかいはん", "kidnapper"]],
  劾: [["弾劾", "だんがい", "impeachment"], ["弾劾裁判", "だんがいさいばん", "impeachment trial"]],
  殻: [["貝殻", "かいがら", "seashell"], ["地殻", "ちかく", "earth's crust"]],
  穫: [["収穫", "しゅうかく", "harvest"], ["収穫期", "しゅうかくき", "harvest time"]],
  閣: [["内閣", "ないかく", "cabinet (government)"], ["天守閣", "てんしゅかく", "castle tower"]],
  顎: [["顎", "あご", "jaw; chin"], ["顎関節", "がくかんせつ", "jaw joint"]],
  献: [["貢献", "こうけん", "contribution"], ["献立", "こんだて", "menu"]],
  呉: [["呉", "ご", "Wu (ancient Chinese state)"], ["呉服", "ごふく", "kimono fabric"]],
  康: [["健康", "けんこう", "health"], ["小康", "しょうこう", "lull; temporary improvement"]],
  江: [["入り江", "いりえ", "inlet; cove"], ["長江", "ちょうこう", "Yangtze River"]],
  洪: [["洪水", "こうずい", "flood"], ["大洪水", "だいこうずい", "great flood"]],
  絞: [["絞る", "しぼる", "to wring out"], ["絞首刑", "こうしゅけい", "death by hanging"]],
  墾: [["開墾", "かいこん", "clearing land for farming"], ["開墾地", "かいこんち", "cleared land"]],
  懇: [["懇談", "こんだん", "friendly talk"], ["懇願", "こんがん", "earnest plea"]],
  佐: [["補佐", "ほさ", "assistance; assistant"], ["少佐", "しょうさ", "major (rank)"]],
  沙: [["沙漠", "さばく", "desert (usually 砂漠)"], ["沙汰", "さた", "news; affair"]],
  彩: [["色彩", "しきさい", "color; coloring"], ["彩る", "いろどる", "to color; to decorate"]],
  惨: [["悲惨", "ひさん", "miserable; tragic"], ["惨め", "みじめ", "miserable; pitiful"]],
  氏: [["氏名", "しめい", "full name"], ["氏神", "うじがみ", "guardian deity (of a clan)"]],
  至: [["至る", "いたる", "to reach; to lead to"], ["至急", "しきゅう", "urgent; as soon as possible"]],
  慈: [["慈悲", "じひ", "mercy; compassion"], ["慈しむ", "いつくしむ", "to love; to cherish"]],
  磁: [["磁石", "じしゃく", "magnet"], ["磁器", "じき", "porcelain"]],
  鹿: [["鹿", "しか", "deer"], ["子鹿", "こじか", "fawn"]],
  射: [["射る", "いる", "to shoot (an arrow)"], ["発射", "はっしゃ", "firing; launch"]],
  謝: [["謝る", "あやまる", "to apologize"], ["感謝", "かんしゃ", "gratitude"]],
  寿: [["寿命", "じゅみょう", "lifespan"], ["寿", "ことぶき", "congratulations; long life"]],
  就: [["就職", "しゅうしょく", "finding employment"], ["就く", "つく", "to take up (a post)"]],
  獣: [["獣", "けもの", "beast"], ["野獣", "やじゅう", "wild beast"]],
  縮: [["縮む", "ちぢむ", "to shrink"], ["短縮", "たんしゅく", "shortening"]],
  潤: [["潤う", "うるおう", "to be moist; to profit"], ["利潤", "りじゅん", "profit"]],
  宵: [["宵", "よい", "early evening"], ["今宵", "こよい", "this evening"]],
  昭: [["昭和", "しょうわ", "Showa era (1926-1989)"], ["昭和時代", "しょうわじだい", "Showa period"]],
  硝: [["硝酸", "しょうさん", "nitric acid"], ["硝煙", "しょうえん", "gunpowder smoke"]],
  侵: [["侵略", "しんりゃく", "invasion"], ["侵す", "おかす", "to invade; to violate"]],
  推: [["推測", "すいそく", "conjecture; guess"], ["推す", "おす", "to recommend; to support"]],
  髄: [["骨髄", "こつずい", "bone marrow"], ["真髄", "しんずい", "essence"]],
  杉: [["杉", "すぎ", "Japanese cedar"], ["杉花粉", "すぎかふん", "cedar pollen"]],
  畝: [["畝", "うね", "ridge (in a field)"], ["畝間", "うねま", "furrow between ridges"]],
  盛: [["盛ん", "さかん", "thriving; popular"], ["盛大", "せいだい", "grand; magnificent"]],
  請: [["請求", "せいきゅう", "demand; claim"], ["請け負う", "うけおう", "to contract for; to undertake"]],
  逝: [["逝く", "ゆく", "to pass away"], ["急逝", "きゅうせい", "sudden death"]],
  戚: [["親戚", "しんせき", "relatives"], ["姻戚", "いんせき", "relative by marriage"]],
  節: [["季節", "きせつ", "season"], ["節", "ふし", "joint; knot (in wood)"]],
  扇: [["扇", "おうぎ", "folding fan"], ["扇風機", "せんぷうき", "electric fan"]],
  旋: [["旋回", "せんかい", "circling; rotation"], ["旋風", "せんぷう", "whirlwind"]],
  薦: [["推薦", "すいせん", "recommendation"], ["薦める", "すすめる", "to recommend"]],
  践: [["実践", "じっせん", "putting into practice"], ["実践的", "じっせんてき", "practical"]],
  銭: [["金銭", "きんせん", "money"], ["小銭", "こぜに", "small change; coins"]],
  善: [["善い", "よい", "good; virtuous"], ["善悪", "ぜんあく", "good and evil"]],
  漸: [["漸次", "ぜんじ", "gradually"], ["漸進", "ぜんしん", "gradual progress"]],
  膳: [["膳", "ぜん", "small dining tray"], ["配膳", "はいぜん", "serving a meal"]],
  属: [["属する", "ぞくする", "to belong to"], ["所属", "しょぞく", "affiliation"]],
  戴: [["戴く", "いただく", "to receive (humble)"], ["頂戴", "ちょうだい", "receiving; please give me"]],
  胆: [["大胆", "だいたん", "bold; daring"], ["胆石", "たんせき", "gallstone"]],
  暖: [["暖かい", "あたたかい", "warm"], ["暖房", "だんぼう", "heating"]],
  痴: [["愚痴", "ぐち", "grumbling; idle complaint"], ["音痴", "おんち", "tone-deaf"]],
  張: [["張る", "はる", "to stretch; to spread"], ["緊張", "きんちょう", "tension; nervousness"]],
  潮: [["潮", "しお", "tide"], ["満潮", "まんちょう", "high tide"]],
  椎: [["脊椎", "せきつい", "spine; vertebrae"], ["椎骨", "ついこつ", "vertebra"]],
  呈: [["進呈", "しんてい", "presentation (of a gift)"], ["露呈", "ろてい", "exposure; coming to light"]],
  提: [["提案", "ていあん", "proposal"], ["提げる", "さげる", "to carry (in the hand)"]],
  斗: [["北斗七星", "ほくとしちせい", "the Big Dipper"], ["漏斗", "ろうと", "funnel"]],
  藤: [["藤", "ふじ", "wisteria"], ["葛藤", "かっとう", "conflict (lit. tangled vines)"]],
  討: [["討つ", "うつ", "to attack; to defeat"], ["討論", "とうろん", "debate; discussion"]],
  透: [["透明", "とうめい", "transparent"], ["透ける", "すける", "to be see-through"]],
  胴: [["胴体", "どうたい", "torso; body"], ["胴上げ", "どうあげ", "tossing someone in the air"]],
  独: [["独立", "どくりつ", "independence"], ["独り", "ひとり", "alone; single"]],
  弐: [["弐千円", "にせんえん", "2,000 yen (on banknotes)"], ["弐万円", "にまんえん", "20,000 yen (formal)"]],
  匂: [["匂い", "におい", "smell; scent"], ["匂う", "におう", "to smell"]],
  如: [["突如", "とつじょ", "suddenly"], ["欠如", "けつじょ", "lack; absence"]],
  捻: [["捻る", "ひねる", "to twist"], ["捻挫", "ねんざ", "sprain"]],
  納: [["納める", "おさめる", "to pay; to deliver"], ["納得", "なっとく", "consent; understanding"]],
  博: [["博物館", "はくぶつかん", "museum"], ["博士号", "はくしごう", "doctorate"]],
  閥: [["派閥", "はばつ", "faction; clique"], ["財閥", "ざいばつ", "financial conglomerate"]],
  肥: [["肥料", "ひりょう", "fertilizer"], ["肥える", "こえる", "to grow fat; to become fertile"]],
  憤: [["憤慨", "ふんがい", "indignation"], ["憤る", "いきどおる", "to be indignant"]],
  奮: [["興奮", "こうふん", "excitement"], ["奮い立つ", "ふるいたつ", "to rouse oneself"]],
  幣: [["紙幣", "しへい", "banknote"], ["貨幣", "かへい", "money; currency"]],
  弊: [["弊害", "へいがい", "harmful effect"], ["弊社", "へいしゃ", "our company (humble)"]],
  陛: [["陛下", "へいか", "His/Her Majesty"], ["両陛下", "りょうへいか", "Their Majesties"]],
  倣: [["模倣", "もほう", "imitation"], ["倣う", "ならう", "to follow (an example)"]],
  撲: [["打撲", "だぼく", "blow; bruise"], ["撲滅", "ぼくめつ", "eradication"]],
  朴: [["素朴", "そぼく", "simple; unsophisticated"], ["純朴", "じゅんぼく", "simple and honest"]],
  岬: [["岬", "みさき", "cape; headland"], ["宗谷岬", "そうやみさき", "Cape Soya"]],
  模: [["模様", "もよう", "pattern"], ["規模", "きぼ", "scale; scope"]],
  妄: [["妄想", "もうそう", "delusion"], ["被害妄想", "ひがいもうそう", "persecution complex"]],
};

/* Kanji too close in meaning to be offered against each other (including those of the other two N1 parts). */
const CLOSE = `
  哀愁憂悼嘆喪弔慨 哀惨 哀慈 哀惜憾 怨恨憾憤慨嫌妬 憤慨激 怨呪 畏惧虞驚慄 畏仰崇恭謹 慌焦騒驚惑狂 煩憂慮懸苛
  悦愉歓娯慶吉賀朗 愉爽朗 慰癒鎮弔 慰憩癒 慕懐憧憬仰崇 羨妬憧憬 侮辱蔑嘲罵嫌卑 褒誉奨崇 褒奨励
  慈仁恩恵寛赦徳 懇篤誠衷忠摯款睦丹 忠誠貞従篤 衷懐芯魂 謙遜倹恭謹慎卑 遜劣卑 奮励尽興激 胆敢肝豪 冒敢挑虞胆豪 冒抗抵
  痴愚狂惑 痴愚拙 拙劣粗愚稚 凡庸俗庶朴汎 凡劣 朴素倹粗 妄幻惑 妄恣濫漫 稚苗郎
  猛烈激酷蛮狂 蛮虐猛獣 惨酷虐苛 拷虐苛罰懲刑 淫卑邪痴艶俗 醜羞辱 醜卑劣
  滅壊毀潰廃 崩壊潰毀砕滅 砕潰毀壊裂 崩陥墜堕没 堕衰腐陥墜 滅没逝殉 滅廃朽衰 没浸溺潜 萎朽衰縮 萎垂 縮萎狭 縮削 抹滅撤廃削
  殉犠牲逝 殴撲撃拍 殴撲衝 攻討撃襲征伐侵 射弾撃砲 射噴 銃弾砲 刀剣刃鎌 矛剣 裁斬刈伐削剖 奪窃賊拐 拐誘 拐逮 賊凶
  絞搾捻締縛 窒絞溺 搾迫促推 挨拶推迫 捻糾繰 捻屈勾 摩擦抹耗 擦削 耗尽朽
  奉献呈貢納提 奉献犠牲 賜授恵恩享 戴享賜 貢納賦租徴 納償酬賠 呈陳展掲 呈露顕披彰啓 提案企 提携搬
  謀企策案 謀欺詐唆 誘唆惑挑魅勧催 魅艶趣妖惑 推薦勧奨 推勘 妙怪奇異妖玄 妙巧粋佳 淑雅貞麗徳艶媛佳 善佳吉徳宜 是義善妥宜廉
  傑秀俊卓殊豪冠 傑雄豪壮剛 雄郎紳士 雄僕 士匠 士侍騎 士博哲儒 博汎遍漫 堅剛頑緊貞 旺盛壮剛健隆繁
  茂繁盛旺隆沃 密茂繁緻 盛堆累蓄 裕充剰沃潤 飽充塡 乏窮寡僅 寡僅微寸 寡孤独
  妨阻障塞梗遮抵 梗塞障阻滞栓 渋滞 渋酸辣 酸酢 渋嫌 抑控鎮伏 抑忍耐堪 斥拒排却棄嫌撤 罷免撤棄斥 赦免寛釈 免准諾 准諾
  擁援扶佐護 擁懐把 佐援扶救 護衛保維盾擁 護監 侍従陪随臨伴侶 遵従循随履 尉佐帥曹 尉曹吏僚 帥督統揮 宰司統督轄帥操監 宰臨司
  侯伯爵紳貴 侯帝皇 陛帝皇后 朕帝皇 僕朕我己 僕奴隷従 奴隷囚虜 奴某 囚虜獄隷錮逮 勅詔憲 勅旨詔
  翁婆伯叔 翁仙 婆嬢雌 雌嬢媛姫妃 嫁婿姻 嫁妃嬢媛 姻縁契 戚叔伯婿 嫡嗣該 氏称 遺継嗣 遺離棄 骸遺剰 骸棺
  墳墓陵塚 塚墳丘陵塊 墓墳葬棺碑喪 峰岳陵丘 峠峰岳 峠峡渓 銘彫碑 銘称
  浦江津浜潟沖 江渓瀬 瀬沼潟 岬崎 畔浜涯沿堤浦津 縁端舷涯畔 縁結契債脈 渦旋 渦潮瀬 潮浪沖 洪氾濫漏溺浸 堀溝坑穴 堀江 堀塁
  坑穴孔洞窟井 凹孔穴陥溝 凹屈 凸隆腫膨 膨腫 膨拡張展敷 張展披敷拡 張緊締 畝畔堤 礁崎岬 沙漠 沙浜壌 嵐雷 霧汽雰 泡湧噴
  曖昧漠濁幽冥 曖霧漠 昭朗暁輝瞭顕晶澄 透澄瞭璃晶 透徹浸 詳緻徹 密秘隠匿幽潜玄 匿隠潜蔽伏 泌漏噴尿 紺藍瑠紫 墨漆 彩染鮮
  黙寂粛閑穏 寂孤独 独孤唯 壱唯 弐乙 乙丙甲第級 亜准乙 恒悠頻維 徐緩漸悠 漸逐累 逓迭逐累継 遷迭 瞬刹暫即 旬熟
  往赴詣臨 赴臨就 逝往 遣派扱 派閥 閥輩 隊班 班級輩 宗派閥 宗儒禅聖 聖仙崇霊 聖浄 魔鬼妖怪邪霊 魔呪幻 斎浄潔粛禅忌 斎塾房
  禍災厄凶 厄凶弊 禍惨 弊障傷邪 簿帳譜紀 彙典譜句 箋帳稿票 詩句詠吟俳 詠吟唱唄謡朗 韻響句 節款条項句 節肢股 項条款箇 箇丁第
  閲検審覧診監 視覧眺看監眼顧 裁審廷訟 評審検批 批評罵喝 劾訴訟糾罰 諮尋審慮 請乞需索訴嘱託 需須索 請尋催 誓盟契 盟併 嘱託
  宣叙称掲 証拠徴 標徴紋踪 紋柄模範斑 紋冠 肖如擬倣模 謄抄倣模擬 如猶 姿貌采態影肖 旨概抄 郭概梗括 訳釈詮 訳故 殻甲
  縫紡織繕繰 繕修訂矯 緯織 麻絹繊錦 麻巾 織錦絹巾 蚕繭絹 網羅 枠架桟涯 枠圏範 圏藩郡轄 圏環郭 邦郷藩 藩荘 陣屯塁塞 屯据
  核芯枢軸髄 髄粋 源基素礎 椎脊呂 椎骸 軸枢環 衡斉 弧弓弦勾 垣塀壁欄桟郭 舎寮棟楼邸荘亭房 閣楼棟 閣棚 壇宮刹 壇棚 舗街
  墾拓培栽 栽培殖養 栽苗芽 飼養培牧殖哺 滋養哺糧 穫刈獲穀摘 穂穀稲 芝牧 俵籠 盆膳鉢盤器 盆宴 膳宴 陶磁窯鉢 栓弁錠塞
  稼獲酬益俸 賃俸酬 賃租 潤益 銭幣 融債銭幣 融併 融冶鋳 鍛錬冶鋳 鍛修稽 卸購 餓飢渇 餓窮 康健癒祉泰寧 肥沃肪 痘疫症疾瘍 娠妊胎誕 胞胎
  躍跳騰 跳弾蹴 騰揚隆挙躍 奔駆迅騎 奔逸 翻旋 旋巡環循還 垂懸架伏 添附挿 添累 属附 践施執遂履為 践稽 潤漬浸沃 樹創据 樹株幹 胴幹
  至及致 至甚 甚激濫 甚豪壮 序秩第 升斗尺寸厘坪畝 衆庶俗 醒悟 但尚猶却又且 呉唐 碁棋 糖蜜 芳薫匂臭嗅 拍鼓 拍脈 縦沿 討弁 硝硫 謝悔 謝恩 寿慶賀
  樹杉 樹松 樹柳 樹桑 樹桜 樹梅 樹桃 樹梨 獣鹿 獣猿 獣熊 獣虎 獣豚 獣羊 獣竜 獣鯨 獣蛇 獣亀 獣駒 昆蚊 昆蚕`;

module.exports = { level: "n1", meanings: MEANINGS, kun: KUN, on: ON, words: WORDS, close: CLOSE };
