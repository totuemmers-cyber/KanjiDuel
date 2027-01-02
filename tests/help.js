"use strict";
module.exports = ({ test, makePage }) => {
/* --- settings and how it works --- */
/* In a browser the window hears a key last, after game.js; the stand-in has no window in its way up. */
const key = (p, k, target) => { p.key(k, target); (p.win.handlers.keydown || []).forEach((f) => f({ key: k, preventDefault() {} })); };
const all = (e) => [e, ...e.children.flatMap(all)];
const help = (p) => { p.click(p.doc.getElementById("helpBtn")); return p.doc.getElementById("helpBody"); };
const row = (body, name) => all(body).find((e) => e.attrs.role === "radiogroup" && e.attrs["aria-label"].startsWith(name)).children;
const at = (buttons) => buttons.filter((b) => b.attrs["aria-checked"] === "true").map((b) => b.attrs["aria-label"]).join();
const hidden = (p, id) => p.doc.getElementById(id).classList.contains("hidden");
test("the ? on the title opens the page, Back and Escape close it, the focus returns to the ?", (ok, is) => {
  const p = makePage(), mark = p.doc.getElementById("helpBtn"), body = help(p);
  ok(p.Help.open && hidden(p, "titleScreen") && !hidden(p, "helpScreen"), "open"); ok(p.doc.activeElement === body, "the text has the focus, so the arrow keys scroll");
  for (const k of ["Enter", " ", "p", "1", "ArrowLeft"]) key(p, k); is(p.G.scene, "title", "no key reaches the title"); ok(p.Help.open, "or closes the page");
  p.click(p.doc.getElementById("helpCloseBtn")); ok(!p.Help.open && !hidden(p, "titleScreen") && hidden(p, "helpScreen"), "Back"); ok(p.doc.activeElement === mark, "focus");
  p.click(p.D.startBtn); is(p.G.scene, "title", "a double tap on Back does not begin a run"); p.wait(500);
  help(p); key(p, "Escape"); ok(!p.Help.open, "Escape"); ok(p.doc.activeElement === mark, "focus again"); p.wait(500); p.click(p.D.startBtn); is(p.G.scene, "intro", "the title works as before");
});
test("from a break: the question stays covered, its fuse stands still, and closing leads back to the break", (ok, is) => {
  for (const close of [(p) => key(p, "Escape"), (p) => p.click(p.doc.getElementById("helpCloseBtn"))]) {
    const p = makePage(); p.begin(); p.wait(1500); p.key("p"); p.wait(500); is(p.G.scene, "waiting", "the break"); const left = p.G.timeLeft;
    help(p); ok(p.Help.open, "open"); for (const k of ["p", "Enter", " ", "1", "2", "3"]) key(p, k); p.wait(20000);
    is(p.G.scene, "waiting", "no key reaches the duel"); is(p.G.timeLeft, left, "the fuse"); ok(p.D.quiz.classList.contains("held"), "covered");
    close(p); is(p.G.scene, "waiting", "still the break"); is(p.G.timeLeft, left, "the fuse again"); ok(p.D.quiz.classList.contains("held"), "still covered"); ok(p.doc.activeElement === p.D.resumeBtn, "the focus is on Continue"); ok(hidden(p, "titleScreen"), "not the title");
    p.click(p.D.resumeBtn); is(p.G.scene, "waiting", "a double tap does not continue"); p.wait(500); p.click(p.D.resumeBtn); is(p.G.scene, "duel", "Continue"); p.wait(500); ok(p.G.timeLeft < left, "the fuse burns again");
  }
});
test("a double tap on the pause diamond does not open the page that takes its place", (ok, is) => {
  const p = makePage(); p.begin(); p.click(p.D.waitBtn); is(p.G.scene, "waiting", "the break"); help(p); ok(!p.Help.open, "the second tap");
  p.wait(500); help(p); ok(p.Help.open, "a tap of its own");
});
test("the page opens only on the title and in a break", (ok, is) => {
  const p = makePage(), tryIt = (where) => { p.Help.show(); ok(!p.Help.open, where); };
  p.Book.show(); tryIt("over the book"); p.Book.hide(); p.click(p.D.startBtn); tryIt("intro"); p.face(); is(p.G.scene, "duel", "the duel"); tryIt("duel"); p.wrong(); is(p.G.scene, "lesson", "the lesson"); tryIt("lesson");
  p.key("Escape"); ok(!p.Help.open, "Escape elsewhere does nothing here");
});
test("the volumes: one tab stop, taps and arrow keys, kept after a reload", (ok, is) => {
  const p = makePage(), body = help(p), music = row(body, "Music"), effects = row(body, "Effects"); is(at(music) + at(effects), "5 of 55 of 5", "full at first");
  let samples = 0; p.Audio0.sample = () => samples++;
  p.click(music[2]); is(p.Settings.music, p.Help.LOUDNESS[2], "a tap"); is(samples, 0, "the music needs no sample"); is(music.filter((b) => b.tabIndex === 0).length, 1, "one tab stop"); is(music.filter((b) => b.classList.contains("lit")).length, 3, "lit up to it");
  p.key("ArrowRight", music[2]); is(at(music), "3 of 5", "right"); ok(p.doc.activeElement === music[3], "the focus goes along"); p.key("ArrowDown", music[3]); is(at(music), "2 of 5", "down"); p.key("Home", music[2]); is(p.Settings.music, 0, "Home"); p.key("ArrowLeft", music[0]); is(at(music), "Off", "the end of the row");
  p.click(effects[3]); is(samples, 1, "a sample of the effects"); is(p.Settings.effects, p.Help.LOUDNESS[3], "effects");
  const again = makePage({ storage: p.storage }); const page = help(again); is(again.Settings.music + at(row(page, "Music")) + at(row(page, "Effects")), "0Off3 of 5", "after a reload");
  again.Settings.effects = 0.66; again.Help.hide(); is(at(row(help(again), "Effects")), "3 of 5", "a volume between two steps shows the nearest");
  delete p.Audio0.sample; p.click(effects[1]); is(p.Settings.effects, p.Help.LOUDNESS[1], "works without a sample");
});
test("the fuse is chosen and kept, and the line says what it costs", (ok, is) => {
  const p = makePage(), body = help(p), fuse = row(body, "Fuse"); is(at(fuse), "Usual", "at first"); is(fuse.length, p.Settings.FUSES.length, "all of them");
  p.click(fuse[1]); is(p.Settings.fuse, "long", "twice as long"); p.key("ArrowRight", fuse[1]); is(p.Settings.fuse, "none", "none"); ok(body.textContent.includes("Only runs with the usual fuse"), "the line");
  is(at(row(help(makePage({ storage: p.storage })), "Fuse")), "None", "after a reload");
});
test("a fuse chosen in a break burns as soon as the duel goes on, and the run is no longer ranked", (ok, is) => {
  const p = makePage(); p.begin(); p.wait(2000); const usual = p.G.timeMax; p.click(p.D.waitBtn); p.wait(500);
  const options = row(help(p), "Fuse"); p.click(options.find((b) => b.attrs["aria-label"] === "Twice as long")); p.wait(5000); is(p.G.timeMax, usual, "not before");
  key(p, "Escape"); p.wait(500); is(p.G.scene, "waiting", "the same Escape does not end the break"); p.click(p.D.resumeBtn); is(p.G.scene, "duel", "on"); is(p.G.timeMax, 2 * usual, "twice as long"); is(p.G.ranked, false, "unranked");
});
test("while ♪ is off the page says why nothing is heard", (ok, is) => {
  const p = makePage(), says = (b) => b.textContent.includes("All sound is off"), body = help(p); ok(!says(body), "sound is on");
  p.click(p.D.muteBtn); p.wait(20); is(says(body), p.Audio0.muted, "after a tap on ♪"); ok(p.Audio0.muted, "off"); p.click(p.D.muteBtn); p.wait(20); ok(!says(body), "on again");
  ok(says(help(makePage({ storage: { kanjiDuelMuted: "1" } }))), "off from the start");
});
test("how it works takes its numbers from the game", (ok, is) => {
  const text = help(makePage()).textContent;
  for (const part of ["Five foes", "three to five right answers", "7 to 9 seconds", "right on two different days", "3, 7, 16, 35, 90, 180 and 365 days", "Up to five times", "3 seconds off", "its own list of ten", "Add to Home Screen"]) ok(text.includes(part), part);
  for (const seal of ["意", "読", "字"]) ok(text.includes(seal), seal); ok(!/undefined|NaN|null/.test(text), "nothing missing");
});
};
