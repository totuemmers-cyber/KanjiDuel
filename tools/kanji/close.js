/* Kanji of different levels too close in meaning to be offered against each other.
   The files of the levels mostly keep kanji of one level apart, but an echo (Echoes in ../../learn.js) may pair
   kanji of any two levels. An echo shows only the first meaning, and only if it has at most 12 characters.
   So these are mostly common kanji whose first meanings say nearly the same ("buy" / "purchase").
   Keep groups small: every kanji in one must be close to every other. Kanji that share a meaning word for word
   ("child" / "child / infant") are kept apart anyway and need no group here. */
"use strict";
module.exports = [
  /* people, seeing, speaking, thinking */
  { close: `女婦 友侶 王帝皇 見観覧視 聞聴 読閲 書記 言告述 答応 呼喚 歌謡 究調 調検 査検 験検 知識 思念 計算 疑怪 誤錯` },
  /* feelings */
  { close: `愛恋 楽享 悲哀愁 涙泣 怒憤 憎恨 勇敢 尊敬崇 静黙` },
  /* doing */
  { close: `買購 代替 作製創 造創 育養 与贈授 選採 示展陳 約契誓 否拒 求請 助救 守防 勝克 捕逮 追従 対抗 反抗
    押圧 突刺 付貼 抜抽 置据 捨棄 破砕裂 落陥 掛垂 積蓄 加補 減縮 変改 失損 慣馴 列並 着装` },
  /* moving and time */
  { close: `行赴 運輸搬 乗搭 乗騎 速迅敏 登昇 昇騰 下降 近寄 始初 終完 完了 今現 夕暮 古昔 昔旧 常恒` },
  /* qualities */
  { close: `大巨 小微 中央 側傍 辺傍 背裏 違異 差異 易簡 常普凡 適妥 要須 欠乏 状況態 能技 形姿 若幼 色彩 青紺藍
    暗闇 暑熱 湿濡 焼焦 暴激` },
  /* things and places */
  { close: `服衣装 靴履 石岩 火炎 地陸 波浪 船舟艇 道路街 市都 域圏 机卓 香芳 脂肪 賞酬` },
];
