"use strict";
module.exports = ({ test, makePage }) => {
/* --- roads --- */
const slab = (p, id) => p.doc.getElementById("roads").children.find((b) => b.road === id);
const tap = (p, e) => p.fire(e, "click", { detail: 1 });
const checked = (p) => p.Roads.LIST.filter((id) => slab(p, id).attrs["aria-checked"] === "true").join();
test("a road is chosen with one tap and remembered", (ok, is) => {
  const p = makePage(); is(checked(p), "n5", "a new player begins at the first step");
  tap(p, slab(p, "n3")); is(checked(p), "n3", "after a tap"); is(p.G.scene, "title", "the tap does not start");
  is(p.Roads.LIST.filter((id) => slab(p, id).tabIndex === 0).join(), "n3", "one tab stop");
  ok(p.doc.getElementById("roads").textContent.includes("N5 + N4 + N3, harder with every foe."), "the line says what it means");
  is(p.Roads.LIST.map((id) => ["below", "chosen"].find((c) => slab(p, id).classList.contains(c)) || "dark").join(), "below,below,chosen,dark,dark", "lit up to the chosen one");
  const again = makePage({ storage: p.storage }); is(checked(again), "n3", "after a reload");
  tap(again, slab(again, "n3")); is(again.G.scene, "intro", "a second tap on the chosen road starts");
  is(checked(makePage({ storage: { kanjiDuelRoad: "n9" } })), "n5", "a damaged choice");
  is(checked(makePage({ storage: { kanjiDuelRoad: "climb" } })), "n1", "The Ascent of older versions went up to N1");
  const met = { v: 2, count: 2, kanji: Object.fromEntries(["n5", "n3"].map((l) => [p.KANJI.find((x) => x.lvl === l).k, { level: 2, right: 2, wrong: 0, seen: 1, day: 1, due: 1, miss: "" }])) };
  is(checked(makePage({ storage: { kanjiDuelProgress: JSON.stringify(met) } })), "n3", "who has played but never chosen: the highest level met");
});
test("roads with the keyboard: arrows choose, Space only chooses, Enter starts", (ok, is) => {
  const p = makePage(), focused = () => p.doc.activeElement; p.Roads.choose("n1"); slab(p, "n1").focus();
  p.key("ArrowRight", focused()); is(checked(p), "n5", "right of the last"); ok(focused() === slab(p, "n5"), "the focus goes along");
  p.key("ArrowDown", focused()); is(checked(p), "n4", "down"); p.key("ArrowLeft", focused()); p.key("ArrowUp", focused()); is(checked(p), "n1", "left and up");
  p.key("ArrowUp", focused()); p.key(" ", focused()); p.click(focused()); is(p.G.scene, "title", "Space on the chosen road");
  p.key("Enter", focused()); is(p.G.scene, "intro", "Enter"); is(p.G.road, "n2", "the road taken");
});
test("a run climbs from N5 to the chosen level, and the answers are of the kanji's own level", (ok, is) => {
  for (const [id, way] of [["n5", "n5,n5,n5,n5,n5"], ["n4", "n5,n4,n4,n4,n4"], ["n3", "n5,n4,n3,n3,n3"], ["n2", "n5,n4,n3,n2,n2"], ["n1", "n5,n4,n3,n2,n1"]]) {
    const p = makePage({ seed: 11 }); tap(p, slab(p, id)); p.begin(); const seen = [];
    while (p.G.scene === "duel") { seen[p.G.enemyIndex] = (seen[p.G.enemyIndex] || new Set()).add(p.G.current.lvl); p.D.answers.children.forEach((b) => seen[p.G.enemyIndex].add(b.option.x.lvl)); if (p.G.enemyHits === 1) p.beatEnemy(); else p.right(); }
    is(p.G.scene, "victory", id); is(seen.map((s) => [...s].join("+")).join(), way, "levels asked up to " + id);
  }
});
test("the steps show how much is met and known, the chosen one all that is due up to it", (ok, is) => {
  const p = makePage(), day = p.today(), n5 = p.KANJI.filter((x) => x.lvl === "n5"), n1 = p.KANJI.filter((x) => x.lvl === "n1");
  const put = (x, level, due) => (p.Progress.kanji[x.k] = { level, right: 2, wrong: 0, seen: ++p.Progress.count, due, miss: "" });
  n5.slice(0, 7).forEach((x, i) => put(x, 3, i < 2 ? day : day + 3)); n1.slice(0, 150).forEach((x) => put(x, 1, day - 1)); p.Roads.choose("n1");
  const layers = (id) => slab(p, id).children[0].children.map((e) => ["met", "known"].filter((c) => e.classList.contains(c)) + " " + e.style.transform).join();
  is(layers("n5"), "met scaleY(0.0875),known scaleY(0.0875)", "7 met, all known"); is(layers("n4"), "met scaleY(0),known scaleY(0)", "nothing yet"); is(layers("n1"), `met scaleY(${150 / n1.length}),known scaleY(0)`, "met, none known");
  is(slab(p, "n5").textContent, "N59%", "7 of 80"); is(slab(p, "n4").textContent, "N40%", "N4"); is(slab(p, "n1").textContent, "N19%99+", "what is met counts; the seal of the chosen one");
  ok(slab(p, "n1").attrs["aria-label"].includes("152 due today") && slab(p, "n1").attrs["aria-label"].includes("150 of 1758 N1 kanji met, 0 known"), slab(p, "n1").attrs["aria-label"]);
  put(n1[0], 3, day + 9); p.Title.refresh(); is(layers("n1").split(",")[1], "known scaleY(0.04)", "a first known one is seen");
  put(p.KANJI.find((x) => x.lvl === "n2"), 1, day + 9); p.Title.refresh(); is(slab(p, "n2").textContent, "N21%", "one is more than nothing");
  tap(p, slab(p, "n4")); ok(p.doc.getElementById("roads").textContent.includes("2 due today"), "only what is due up to N4"); is(slab(p, "n1").textContent, "N19%", "no seal above");
  p.Clock.now = () => Date.now() + 3 * 864e5; p.fire(p.doc, "visibilitychange"); is(slab(p, "n4").textContent, "N40%7", "three days later, the page still open");
  n5.slice(0, 79).forEach((x) => put(x, 1, day + 9)); p.Roads.choose("n5"); is(slab(p, "n5").textContent, "N599%", "not all of them"); ok(!p.doc.getElementById("roads").textContent.includes("Ready for"), "met is not known");
  n5.forEach((x, i) => put(x, i < 79 ? 3 : 1, day + 9)); p.Title.refresh(); is(slab(p, "n5").textContent, "N5100%", "all met"); ok(p.doc.getElementById("roads").textContent.includes("You know most of N5. Ready for N4?"), "the next step is offered");
});

/* --- progress book --- */
const all = (e) => [e, ...e.children.flatMap(all)];
const find = (p, tag, text) => all(p.doc.getElementById("bookBody")).find((e) => e.tagName === tag.toUpperCase() && (!text || e.textContent.includes(text)));
const hidden = (p, id) => p.doc.getElementById(id).classList.contains("hidden");
const settle = () => new Promise((r) => setTimeout(r, 0));
const miss = (p, list) => list.forEach((x) => p.Progress.record(x.k, false, "meaning"));
const openBook = (p) => { p.click(p.doc.getElementById("bookBtn")); return p.doc.getElementById("bookBody"); };
test("the book opens and closes, and the title is away meanwhile", (ok, is) => {
  const p = makePage(), body = openBook(p); is(p.Book.open, true, "open"); is(hidden(p, "bookScreen"), false, "the book shows"); is(hidden(p, "titleScreen"), true, "the title is hidden"); ok(p.doc.activeElement === body, "the focus goes in");
  ok(body.textContent.includes("Nothing to put right"), "an empty book says so");
  p.key("Enter"); p.key(" "); is(p.G.scene, "title", "Enter and Space do not start a duel behind it");
  p.key("Escape"); is(p.Book.open, false, "Escape"); is(hidden(p, "titleScreen"), false, "the title is back"); ok(p.doc.activeElement === p.doc.getElementById("bookBtn"), "so is the focus");
  openBook(p); p.click(p.doc.getElementById("bookCloseBtn")); is(hidden(p, "bookScreen"), true, "the Back button");
});
test("the book lists missed kanji, latest first, by level and page by page", (ok, is) => {
  const p = makePage(), n5 = p.KANJI.filter((x) => x.lvl === "n5").slice(0, 3), n2 = p.KANJI.filter((x) => x.lvl === "n2").slice(0, 100);
  miss(p, n2); miss(p, n5); p.Progress.record(n5[0].k, true, "meaning");
  const body = openBook(p), list = () => find(p, "ul").children;
  ok(body.textContent.includes("To put right: 102 kanji"), "how many"); is(list().length, 12, "the first page"); is(list()[0].children[0].textContent, n5[2].k, "the latest first");
  ok(list()[0].textContent.includes(n5[2].m) && list()[0].textContent.includes(n5[2].w[0][1]), "meaning and word");
  p.click(find(p, "button", "Show")); is(list().length, 60, "the second page"); p.click(find(p, "button", "Show")); is(list().length, 102, "all"); ok(find(p, "button", "Show").classList.contains("gone"), "no more to show");
  p.click(find(p, "button", "N5 2")); is(list().length, 2, "only N5"); is(find(p, "button", "N5 2").attrs["aria-pressed"], "true", "the filter is marked");
});
test("the reset asks first, then erases kanji and streak, and a file brings them back", (ok, is) => {
  const p = makePage(), body = openBook(p), press = (t) => p.click(find(p, "button", t));
  press("Reset all progress"); ok(body.textContent.includes("nothing to erase yet") && !find(p, "button", "Erase everything"), "a new player has nothing to erase");
  p.Progress.record("日", true); p.Progress.record("月", false); p.G.best = 7; p.G.streak = 3; p.Audio0.muted = true; p.Roads.choose("n3"); const copy = p.Progress.text();
  press("Reset all progress"); ok(body.textContent.includes("Erase 2 met kanji") && body.textContent.includes("best streak of 7"), "says what goes"); ok(p.doc.activeElement === find(p, "button", "Keep it"), "the focus is on the harmless one"); is(p.Progress.met(), 2, "nothing is gone yet");
  press("Keep it"); ok(!find(p, "button", "Erase everything"), "closed again"); is(p.Progress.met(), 2, "kept");
  press("Reset all progress"); press("Erase everything"); is(p.Progress.met(), 0, "kanji"); is(p.Progress.count, 0, "answers"); is(p.G.best + p.G.streak, 0, "streaks"); ok(body.textContent.includes("Everything is erased") && body.textContent.includes("Nothing to put right"), "the book shows it"); is(p.Roads.current, "n5", "the climb begins at the first step again");
  p.key("Escape"); is(p.doc.getElementById("titleStats").textContent, "", "the title shows it");
  const again = makePage({ storage: p.storage }); is(again.Progress.met() + again.G.best + again.G.streak, 0, "after a reload"); is(again.Roads.current, "n5", "so does the climb"); is(again.Progress.restore(copy).added, 2, "the saved copy comes back"); is(again.G.best, 7, "with the record"); is(makePage({ storage: p.storage }).Progress.met(), 2, "and stays");
});
test("a reset holds against another tab that still has the old progress", (ok, is) => {
  const a = makePage(); a.Progress.record("日", true); const b = makePage({ storage: a.storage }); is(b.Progress.met(), 1, "both tabs know it");
  a.Progress.erase(); b.Progress.record("月", true); is(b.Progress.met(), 1, "the other tab forgets too"); is(b.Progress.status("日"), "new", "the old kanji");
  a.Progress.record("火", true); is(a.Progress.met(), 2, "both go on together"); a.Progress.erase(); is(makePage({ storage: a.storage }).Progress.met(), 0, "a second reset");
  const newer = makePage({ storage: { kanjiDuelProgress: '{"v":99,"kanji":{}}' } }); let said = ""; try { newer.Progress.erase(); } catch (e) { said = e.message; } ok(said.includes("newer"), "a newer save is not touched"); ok(newer.storage.kanjiDuelProgress.includes("99"), "it is still there");
});
test("a tab that comes back shows what another one did, and saves that", async (ok, is) => {
  const a = makePage(), b = makePage({ storage: a.storage }); a.KANJI.slice(0, 40).forEach((x) => a.Progress.record(x.k, true)); b.fire(b.doc, "visibilitychange");
  is(slab(b, "n5").textContent.slice(0, 5), "N550%", "the steps"); miss(a, a.KANJI.slice(40, 42)); const body = openBook(b); ok(body.textContent.includes("To put right: 2 kanji"), "the book");
  miss(a, a.KANJI.slice(42, 44)); let copied; b.win.navigator = { clipboard: { writeText: async (t) => { copied = t; } } }; b.click(find(b, "button", "Copy")); await settle(); is(Object.keys(JSON.parse(copied).kanji).length, 44, "the copy");
});
test("a restored save raises the first step of a new app, but not one that was chosen; a streak alone is worth a word", (ok, is) => {
  const far = makePage(); far.KANJI.filter((x) => x.lvl === "n3").slice(0, 3).forEach((x) => far.Progress.record(x.k, true)); const copy = far.Progress.text(); far.G.best = 9;
  for (const [chosen, want] of [["", "n3"], ["n4", "n4"]]) { const p = makePage(); if (chosen) p.Roads.choose(chosen); const body = openBook(p); p.Book.restore(copy); is(p.Roads.current, want, "chosen before: " + chosen); p.Book.restore(far.Progress.text()); ok(body.textContent.includes("0 kanji added, 0 updated. Best streak: 9."), "the streak"); }
});
test("the book names its sources, and links open beside the game", (ok, is) => {
  const p = makePage(), body = openBook(p), links = all(body).filter((e) => e.tagName === "A"); ok(["JMdict", "KANJIDIC2", "KanjiVG", "CC BY-SA 4.0", "CC BY-SA 3.0", "Versilian"].every((t) => body.textContent.includes(t)), "credits");
  ok(links.length > 4 && links.every((a) => /^https:/.test(a.href) && a.target === "_blank" && a.rel === "noopener"), "links"); ok(p.Book.over.textContent.endsWith("CC0."), "at the end");
  p.G.best = 3; p.click(find(p, "button", "Reset all progress")); for (const t of ["Keep it", "Erase everything"]) is(find(p, "button", t).attrs["aria-describedby"], "sureText", t + " is read with the question");
});
/* --- high scores --- */
const rows = (p) => find(p, "table", "Mistakes").children[1].children.map((r) => r.children.slice(0, 3).map((c) => c.textContent).join(" "));
test("high scores: fewest mistakes first, then time, ten per level, kept after a reload", (ok, is) => {
  const p = makePage(); ok(openBook(p).textContent.includes("Defeat all five foes"), "an empty list says how to fill it"); p.key("Escape");
  is(p.Progress.addScore("n5", 2, 50).place, 1, "the first run"); is(p.Progress.addScore("n5", 0, 125.04).place, 1, "fewer mistakes, though slower"); is(p.Progress.addScore("n5", 0, 61.5).place, 1, "as many, but faster"); is(p.Progress.addScore("n5", 2, 70).place, 4, "as many, but slower");
  p.Progress.addScore("n3", 7, 200); const again = makePage({ storage: p.storage }); openBook(again);
  is(rows(again).join(), "1 0 1:01.5,2 0 2:05.0,3 2 0:50.0,4 2 1:10.0", "the list of the chosen road"); again.click(find(again, "button", "N3")); is(rows(again).join(), "1 7 3:20.0", "the other level");
  for (let i = 0; i < 9; i++) p.Progress.addScore("n5", 1, 80 + i); is(p.Progress.scores.n5.length, 10, "ten are kept"); is(p.Progress.addScore("n5", 9, 10).place, 0, "not among them");
});
test("high scores come along in a save, once each, and go with a reset; a damaged list does no harm", (ok, is) => {
  const far = makePage(); far.Progress.addScore("n4", 1, 90); const copy = far.Progress.text(), p = makePage(); p.Progress.addScore("n4", 0, 95); const body = openBook(p);
  p.Book.restore(copy); ok(body.textContent.includes("High scores added: 1."), "says so"); is(rows(p).join(), "1 0 1:35.0,2 1 1:30.0", "ranked together"); p.Book.restore(copy); ok(body.textContent.includes("Nothing new"), "the same again"); is(p.Progress.scores.n4.length, 2, "not twice");
  const tab = makePage({ storage: p.storage }); tab.Progress.addScore("n4", 3, 60); p.Progress.record("日", true); is(p.Progress.scores.n4.length, 3, "from another tab");
  p.click(find(p, "button", "Reset all progress")); ok(body.textContent.includes("your high scores"), "the reset names them"); p.click(find(p, "button", "Erase everything")); ok(body.textContent.includes("Defeat all five foes"), "gone"); is(makePage({ storage: p.storage }).Progress.scores.n4.length, 0, "after a reload");
  const odd = makePage({ storage: { kanjiDuelProgress: '{"v":2,"kanji":{},"scores":{"n5":[null,{"miss":-1,"ms":5,"at":1},{"miss":1,"ms":"x","at":1},{"miss":1,"ms":5000,"at":1}],"n4":7,"n9":[]}}' } }); is(odd.Progress.scores.n5.length + odd.Progress.scores.n4.length, 1, "only the whole one");
});
test("restore merges, says what it did, and the title follows", async (ok, is) => {
  const far = makePage(); miss(far, far.KANJI.slice(0, 5)); far.KANJI.slice(5, 9).forEach((x) => far.Progress.record(x.k, true, "meaning"));
  const p = makePage(); miss(p, p.KANJI.slice(20, 22)); p.Progress.record(p.KANJI[5].k, true, "meaning"); far.Progress.record(far.KANJI[5].k, false, "meaning");
  const body = openBook(p); p.click(find(p, "button", "Restore"));
  const put = (text) => { find(p, "textarea").value = text; p.click(find(p, "button", "Restore this text")); };
  put("  "); ok(body.textContent.includes("paste the text first"), "nothing pasted");
  put("a shopping list"); ok(body.textContent.includes("not a Kanji Duel save"), body.textContent); is(p.Progress.met(), 3, "nothing is lost");
  put(far.Progress.text()); ok(body.textContent.includes("8 kanji added, 1 updated."), body.textContent.slice(-300)); is(p.Progress.met(), 11, "met");
  ok(body.textContent.includes("To put right: 8 kanji"), "the list follows"); ok(p.doc.getElementById("titleStats").textContent.includes("Kanji met: 11 "), "the title follows");
  is(makePage({ storage: p.storage }).Progress.met(), 11, "after a reload");
  p.click(find(p, "button", "Restore")); const pick = find(p, "input"); pick.files = [{ text: async () => far.Progress.text() }]; pick.handlers.change[0](); await settle();
  ok(body.textContent.includes("Nothing new"), "the same again, from a file");
});
test("save hands over a file, or shares it on a touch screen; copy works without a clipboard", async (ok, is) => {
  const p = makePage(), links = [], make = p.doc.createElement; miss(p, p.KANJI.slice(0, 2));
  p.doc.createElement = (t) => Object.assign(make(t), { click() { links.push(this); }, setSelectionRange() {} });
  const body = openBook(p); p.click(find(p, "button", "Save to file")); await settle(); is(links.map((a) => a.download).join(), "kanji-duel-progress.json", "download");
  let shared; p.win.matchMedia = () => ({ matches: true }); p.win.navigator = { canShare: () => true, share: async (x) => { shared = x.files[0]; } };
  p.click(find(p, "button", "Save to file")); await settle(); is(links.length, 1, "no download then"); is(await shared.text(), p.Progress.text(), "the shared file");
  p.win.navigator.share = async () => { throw Object.assign(new Error(), { name: "AbortError" }); }; p.click(find(p, "button", "Save to file")); await settle(); ok(body.textContent.includes("Nothing was saved"), "sharing cancelled");
  p.click(find(p, "button", "Copy")); await settle(); is(find(p, "textarea").value, p.Progress.text(), "the text to copy by hand");
  let copied; p.win.navigator.clipboard = { writeText: async (t) => { copied = t; } }; p.click(find(p, "button", "Copy")); await settle(); is(copied, p.Progress.text(), "clipboard");
});
test("the book warns when nothing can be kept, and passes on the hint", (ok, is) => {
  const p = makePage(); p.Offline.hint = () => "Add the game to your Home Screen."; const text = openBook(p).textContent;
  ok(text.includes("Add the game to your Home Screen."), "hint"); ok(!text.includes("not keeping"), "no warning without need");
  ok(openBook(makePage({ blocked: true })).textContent.includes("not keeping your progress"), "blocked storage");
});
};
