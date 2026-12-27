/* The title screen: how high to climb, and the progress book. */
"use strict";

/* ---------------- Roads ---------------- */
/* Every road begins at N5; the player chooses the level it leads up to. A run asks all of them, see climb in learn.js. */
const Roads = {
  KEY: "kanjiDuelRoad", LIST: LEVEL_IDS, current: "n5", chosen: false,
  /* before the first choice: the highest level met so far. "climb" is from the time when N5 to N1 was a road of its own. */
  load() {
    const id = Store.get(this.KEY); this.chosen = !!id;
    this.current = this.LIST.includes(id) ? id : id === "climb" ? "n1" : this.LIST.filter((l) => Progress.met(l)).pop() || "n5";
  },
  choose(id) { this.current = id; this.chosen = true; Store.set(this.KEY, id); Title.refresh(); },
  forget() { this.chosen = false; Store.set(this.KEY, ""); this.load(); },
  restored() { if (!this.chosen) this.load(); },         // the restored kanji may reach higher
  about(id) {
    const all = upTo(id).map((l) => l.toUpperCase()), next = this.LIST[all.length], top = Progress.summary(id);
    if (next && top.known >= top.total * 0.8) return `You know most of ${id.toUpperCase()}. Ready for ${next.toUpperCase()}?`;
    return all.length === 1 ? "N5 only, the first step." : `${all.length < 4 ? all.join(" + ") : `${all[0]} to ${all[all.length - 1]}`}, harder with every foe.`;
  },
};
/* a red seal with the number of kanji due today */
const dueSeal = (text) => node("span", "due", String(text));

/* ---------------- Title screen ---------------- */
const Title = {
  slabs: null, line: null,        // the five steps and the sentence under them; built once, so the focus stays
  begin() { if (G.scene === "title" && ready()) startGame(); },
  build() {
    this.slabs = Roads.LIST.map((id) => {
      const b = node("button", "road");
      b.type = "button"; b.road = id;
      b.setAttribute("role", "radio");
      // a second tap on the chosen road starts; Space (a click without a pointer) only chooses, as on any radio button
      b.addEventListener("click", (e) => { if (Roads.current !== id) Roads.choose(id); else if (e.detail) this.begin(); });
      b.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], all = Roads.LIST;
        if (step) {
          const next = (all.indexOf(id) + step + all.length) % all.length;
          e.preventDefault(); Roads.choose(all[next]); this.slabs[next].focus();
        } else if (e.key === "Enter" && !e.repeat) { e.preventDefault(); this.begin(); }
      });
      return b;
    });
    this.line = node("p", "roadLine");
    fill(byId("roads"), ...this.slabs, this.line);
  },
  /* media queries do not know how much the bars of a phone's browser leave of the height */
  measure() {
    const upright = window.innerWidth < 480 && window.innerHeight >= window.innerWidth, c = byId("titleScreen").classList;
    c.toggle("short", upright && window.innerHeight < 760); c.toggle("tiny", upright && window.innerHeight < 600);
  },
  refresh() {
    if (!this.slabs) this.build();
    this.measure(); Progress.sync();                      // another tab may have gone on meanwhile
    const all = upTo(Roads.current), due = Progress.summary(all).due;
    this.slabs.forEach((b, i) => {
      const id = b.road, on = id === Roads.current, name = id.toUpperCase(), s = Progress.summary(id), met = s.total - s.new, fillUp = node("span", "fill");
      const percent = met === s.total ? 100 : met ? Math.min(99, Math.max(1, Math.round(100 * met / s.total))) : 0;
      const layer = (kind, n) => { const e = node("i", kind); e.style.transform = `scaleY(${n ? Math.max(0.04, n / s.total) : 0})`; return e; };      // a first kanji among 1758 must be seen too
      b.className = "road" + (on ? " chosen" : all.includes(id) ? " below" : "") + (on && due ? " sealed" : "");
      b.style.setProperty("--n", i);
      b.setAttribute("aria-checked", String(on));
      b.setAttribute("aria-label", `Up to ${name}. ${met} of ${s.total} ${name} kanji met, ${s.known} known.${on && due ? ` ${due} due today.` : ""}`);
      b.tabIndex = on ? 0 : -1;
      fill(fillUp, layer("met", met), layer("known", s.known));
      fill(b, fillUp, en(name, "name"), en(percent + "%", "count"), ...(on && due ? [dueSeal(due > 99 ? "99+" : due)] : []));
    });
    fill(this.line, en(Roads.about(Roads.current) + " "), ...(due ? [en(`${due} due today.`, "one")] : []));
    byId("titleScreen").classList.toggle("played", Progress.count > 0);       // small screens then drop the rules
    byId("titleStats").textContent = Progress.count ? `Kanji met: ${Progress.met()} of ${KANJI.length} · known: ${Progress.known()} · best streak: ${G.best}` : "";
  },
};
/* An iPad keeps the page open for days: count again what is due when it comes back. */
document.addEventListener("visibilitychange", () => { if (!document.hidden && G.scene === "title" && !Book.open) Title.refresh(); });

window.addEventListener("resize", () => Title.measure());

/* ---------------- High scores ---------------- */
/* 83400 -> "1:23.4" */
function clockText(ms) { const t = Math.round(ms / 100); return `${Math.floor(t / 600)}:${((t % 600) / 10).toFixed(1).padStart(4, "0")}`; }
const mistakes = (n) => (n ? `${n} mistake${n === 1 ? "" : "s"}` : "no mistakes");
const roadName = (id) => (id === "n5" ? "" : "up to ") + id.toUpperCase();
/* The first `top` runs up to a level; the run `mine` is marked, and listed too when it stands lower. */
function scoreTable(id, top = SCORES_KEPT, mine = null) {
  const table = node("table", "scores"), head = node("thead"), names = node("tr"), body = node("tbody");
  const cell = (tag, scope, text, cls) => { const c = node(tag, cls, text); if (scope) c.setAttribute("scope", scope); return c; };
  fill(names, cell("th", "col", "Place"), cell("th", "col", "Mistakes"), cell("th", "col", "Time"), cell("th", "col", "Echoes"), cell("th", "col", "Date"));
  fill(head, names);
  Progress.scores[id].forEach((run, i) => {
    if (i >= top && run !== mine) return;
    const row = node("tr", run === mine ? "mine" : ""), at = new Date(run.at), date = cell("td", "", at.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), "date");
    date.appendChild(node("span", "year", " " + at.getFullYear()));        // narrow screens leave it out
    if (run === mine) row.setAttribute("aria-current", "true");
    fill(row, cell("th", "row", String(i + 1)), cell("td", "", String(run.miss)), cell("td", "", clockText(run.ms)), cell("td", "", run.of ? `${run.cut}/${run.of}` : "–"), date);
    body.appendChild(row);
  });
  fill(table, head, body);
  return table;
}
/* for the victory screen: what a finished run was worth; change: the seconds its echoes took off or added */
function scoreNodes(id, { run, place }, change = 0) {
  const result = `${mistakes(run.miss)} in ${clockText(run.ms)}`, nth = ["", "", "2nd", "3rd"][place] || place + "th";
  const text = !place ? `${result[0].toUpperCase() + result.slice(1)}: not among your ${SCORES_KEPT} best runs ${roadName(id)}.`
    : place === 1 ? `New high score ${roadName(id)}: ${result}!` : `${nth} place ${roadName(id)}: ${result}.`;
  const echoes = node("p", "echoLine");
  fill(echoes, ja("残心"), en(` ${run.cut} of ${run.of} echoes${change ? `, ${change < 0 ? "−" : "+"}${Math.abs(change)} s` : ""}`));
  return [node("p", "scoreLine", text), ...(run.of ? [echoes] : []), scoreTable(id, 3, run)];
}

/* ---------------- Progress book ---------------- */
const Book = {
  open: false, level: null,       // whose missed kanji are listed; null = of all levels
  FIRST: 12, PAGE: 48, FILE: "kanji-duel-progress.json",
  STATES: [["known", "Known"], ["learning", "Learning"], ["missed", "Missed"], ["new", "New"]],
  show() {
    this.open = true; this.level = null; Progress.sync();
    this.counts = node("div"); this.scores = node("div"); this.list = node("div"); this.safe = node("div"); this.over = node("div");
    fill(byId("bookBody"), this.counts, this.scores, this.list, this.safe, this.over);
    this.drawCounts(); this.drawScores(); this.drawList(); this.drawSafe(); this.drawReset();
    byId("titleScreen").classList.add("hidden");          // not to be seen, tapped or reached by Tab meanwhile
    byId("bookScreen").classList.remove("hidden");
    const body = byId("bookBody"); body.tabIndex = 0; body.scrollTop = 0;
    body.focus({ preventScroll: true });                  // arrow keys scroll at once
  },
  hide() {
    if (!this.open) return;
    this.open = false;
    byId("bookScreen").classList.add("hidden");
    Title.refresh();
    byId("titleScreen").classList.remove("hidden");
    byId("bookBtn").focus({ preventScroll: true });
  },

  /* per level: numbers, and under them the same as a bar */
  drawCounts() {
    const table = node("table", "counts"), head = node("thead"), top = node("tr"), cell = (tag, scope, ...inside) => { const c = node(tag); if (scope) c.setAttribute("scope", scope); fill(c, ...inside); return c; };
    fill(top, cell("th", "col", en("Level", "srOnly")), ...this.STATES.map(([id, name]) => cell("th", "col", node("i", "chip is-" + id), en(name))), cell("th", "col", en("Due")));
    fill(head, top);
    fill(table, head, ...LEVEL_IDS.map((id) => {
      const s = Progress.summary(id), body = node("tbody"), row = node("tr"), under = node("tr"), wide = node("td"), bar = node("div", "share");
      fill(row, cell("th", "row", en(id.toUpperCase())), ...this.STATES.map(([state]) => cell("td", "", en(String(s[state]), s[state] ? "" : "none"))),
        cell("td", "", s.due ? dueSeal(s.due) : en("0", "none")));
      fill(bar, ...this.STATES.filter(([state]) => s[state]).map(([state]) => { const part = node("i", "is-" + state); part.style.flexGrow = String(s[state]); return part; }));
      wide.colSpan = 6; under.setAttribute("aria-hidden", "true");
      fill(wide, bar); fill(under, wide); fill(body, row, under);
      return body;
    }));
    const warning = Progress.newer ? "Your progress comes from a newer Kanji Duel. Close the game and open it again to update it; until then nothing new is saved."
      : Store.ok ? "" : "This browser is not keeping your progress. Save it to a file (below) before you close the game.";
    fill(this.counts, ...(warning ? [node("p", "warning", warning)] : []), table);
  },

  /* the best runs, one list for each level climbed to; first that of the climb now chosen */
  drawScores() {
    const levels = LEVEL_IDS.filter((id) => Progress.scores[id].length), head = node("h2", "", "High scores");
    if (!levels.length) { fill(this.scores, head, node("p", "", "Defeat all five foes and your run is listed here: fewest mistakes first, then the shortest time.")); return; }
    const tabs = node("div", "tabs"), line = node("p"), place = node("div");
    tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "High scores up to");
    const draw = (id) => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.level === id)));
      const name = roadName(id);
      line.textContent = `Runs ${name}. Fewest mistakes first, then the shortest time; the clock runs only while a question is open, and echoes change it.`;
      fill(place, scoreTable(id));
    };
    const buttons = levels.map((id) => {
      const b = node("button", "tab", id.toUpperCase());
      b.type = "button"; b.level = id;
      b.addEventListener("click", () => draw(id));
      return b;
    });
    fill(tabs, ...buttons);
    draw(levels.includes(Roads.current) ? Roads.current : levels[levels.length - 1]);
    fill(this.scores, head, ...(levels.length > 1 ? [tabs] : []), line, place);
  },

  /* every kanji missed and not yet put right, the latest first */
  drawList() {
    const all = Progress.missed(), head = node("h2", "", all.length ? `To put right: ${all.length} kanji` : "Nothing to put right");
    if (!all.length) { fill(this.list, head, node("p", "", "Kanji you miss in a duel are kept here until you get them right.")); return; }
    const of = (id) => all.filter((x) => !id || x.lvl === id);
    if (!of(this.level).length) this.level = null;
    const levels = LEVEL_IDS.filter((id) => of(id).length), tabs = node("div", "tabs"), list = node("ul", "missed");
    tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Level");
    const buttons = [null, ...levels].map((id) => {
      const b = node("button", "tab", `${id ? id.toUpperCase() : "All"} ${of(id).length}`);
      b.type = "button"; b.level = id;
      b.addEventListener("click", () => { this.level = id; draw(); });
      return b;
    });
    fill(tabs, ...buttons);
    // thousands are possible, so they come page by page; the first page is short, saving stands below it
    const more = node("button", "btn quiet more"); more.type = "button";
    let shown = 0;
    const add = () => {
      const next = of(this.level).slice(shown, shown + (shown ? this.PAGE : this.FIRST));
      next.forEach((x) => list.appendChild(this.entry(x)));
      shown += next.length;
      const rest = of(this.level).length - shown;
      more.classList.toggle("gone", rest <= 0);
      more.textContent = `Show ${Math.min(this.PAGE, rest)} more of ${rest}`;
    };
    const draw = () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.level === this.level)));
      fill(list); shown = 0; add();
    };
    more.addEventListener("click", () => {
      const first = shown; add();
      const next = list.children[first]; next.tabIndex = -1; next.focus({ preventScroll: true });     // the button may be gone now
    });
    draw();
    fill(this.list, head, ...(levels.length > 1 ? [tabs] : []), list, more);
  },
  entry(x) {
    const li = node("li"), text = node("span", "missedText"), readings = node("span", "missedReading"), example = node("span", "missedWord");
    const w = x.w.find((w) => w[0] !== x.k) || x.w[0];
    fill(readings, ...readingNodes(x));
    if (w) fill(example, ja(w[0]), ja(w[1], "kana"), en(w[2]));
    fill(text, readings, en(x.m, "missedMeaning"), ...(w ? [example] : []));
    fill(li, ja(x.k, "missedKanji"), text);
    return li;
  },

  /* a copy of the progress: as a file, as text, and back */
  drawSafe() {
    const button = (text, step) => { const b = node("button", "btn quiet", text); b.type = "button"; b.addEventListener("click", step); return b; };
    const row = node("div", "msgBtns"), hint = typeof Offline === "undefined" ? "" : Offline.hint();
    this.note = node("p", "note"); this.note.setAttribute("role", "status");
    this.panel = node("div", "restore");
    this.restoreBtn = button("Restore", () => this.togglePanel()); this.restoreBtn.setAttribute("aria-expanded", "false");
    fill(row, button("Save to file", () => this.save()), button("Copy", () => this.copy()), this.restoreBtn);
    fill(this.safe, node("h2", "", "Keep your progress safe"),
      node("p", "", "Your progress lives only in this browser. Keep a copy, or take it to another device."),
      row, this.note, this.panel, ...(hint ? [node("p", "hintLine", hint)] : []));
  },
  tell(text, bad) { this.note.textContent = text; this.note.classList.toggle("bad", !!bad); },
  async save() {
    Progress.sync();
    const file = new File([Progress.text()], this.FILE, { type: "application/json" }), nav = window.navigator || {};
    const touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (touch && nav.canShare && nav.canShare({ files: [file] })) {          // a game on the Home Screen has no downloads
      try { await nav.share({ files: [file] }); this.tell("Your progress is saved."); return; }
      catch (e) { if (e && e.name === "AbortError") { this.tell("Nothing was saved."); return; } }
    }
    const a = node("a"), url = URL.createObjectURL(file);
    a.href = url; a.download = this.FILE; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    this.tell(`Look for ${this.FILE} in your downloads.`);
  },
  async copy() {
    Progress.sync();
    const text = Progress.text(), nav = window.navigator || {};
    try { await nav.clipboard.writeText(text); this.tell("Copied. Paste it into a note or a mail to yourself."); return; } catch (e) { /* not allowed here: the old way */ }
    this.togglePanel(true);
    this.field.value = text; this.field.focus(); this.field.setSelectionRange(0, text.length);
    let done = false; try { done = document.execCommand("copy"); } catch (e) { /* the player can still do it by hand */ }
    if (done) { this.togglePanel(false); this.tell("Copied. Paste it into a note or a mail to yourself."); }
    else this.tell("Copy the marked text and keep it in a note.");
  },
  togglePanel(on = !this.panel.children.length) {
    this.restoreBtn.setAttribute("aria-expanded", String(on));
    if (!on) { fill(this.panel); return; }
    const pick = node("input", "srOnly"), choose = node("button", "btn quiet", "Choose a file"), go = node("button", "btn quiet", "Restore this text");
    this.field = node("textarea");
    pick.type = "file"; pick.accept = ".json,.txt,application/json,text/plain"; pick.tabIndex = -1; pick.setAttribute("aria-hidden", "true");
    pick.addEventListener("change", async () => {
      const file = pick.files && pick.files[0]; if (!file) return;
      let text = null; try { text = await file.text(); } catch (e) { this.tell("This file could not be read.", true); }
      pick.value = "";                                    // the same file can be chosen again
      if (text !== null) this.restore(text);
    });
    choose.type = go.type = "button";
    choose.addEventListener("click", () => pick.click());
    go.addEventListener("click", () => this.restore(this.field.value));
    this.field.placeholder = "… or paste the copied text here"; this.field.rows = 3; this.field.spellcheck = false;
    this.field.setAttribute("aria-label", "Saved text"); this.field.setAttribute("autocapitalize", "off"); this.field.setAttribute("autocomplete", "off");
    fill(this.panel, pick, choose, this.field, go);
    if (this.panel.scrollIntoView) this.panel.scrollIntoView({ block: "nearest" });
  },
  restore(text) {
    if (!text || !text.trim()) { this.tell("Choose a file or paste the text first.", true); return; }
    const best = G.best; let done; try { done = Progress.restore(text); } catch (e) { this.tell(e.message, true); return; }
    Roads.restored(); this.togglePanel(false); this.drawCounts(); this.drawScores(); this.drawList(); Title.refresh();
    const streak = G.best > best ? ` Best streak: ${G.best}.` : "";
    const runs = done.runs ? ` High scores added: ${done.runs}.` : "";
    this.tell(done.added || done.updated || streak || runs ? `${done.added} kanji added, ${done.updated} updated.${streak}${runs}` : "Nothing new: you already have all of this.");
    if (!Store.ok) this.tell("Restored, but this browser cannot keep it after you close the game.", true);
    this.restoreBtn.focus({ preventScroll: true });
  },

  /* start over: asks once more before anything is erased */
  drawReset() {
    const button = (text, look, step) => { const b = node("button", "btn " + look, text); b.type = "button"; b.addEventListener("click", step); return b; };
    const row = node("div", "msgBtns"), sure = node("div", "sure"), note = node("p", "note"); note.setAttribute("role", "status");
    const say = (text, bad) => { note.textContent = text; note.classList.toggle("bad", !!bad); };
    const ask = button("Reset all progress", "quiet", () => {
      if (sure.children.length) { close(); return; }
      const met = Progress.met();
      if (!met && !G.best && !G.streak) { say("There is nothing to erase yet."); return; }
      say(""); ask.setAttribute("aria-expanded", "true");
      const keep = button("Keep it", "quiet", close), sweep = button("Erase everything", "danger", erase), row = node("div", "msgBtns");
      fill(row, keep, sweep);
      fill(sure, question(`Erase ${met} met kanji, everything to put right, your high scores and your ${G.best ? `best streak of ${G.best}` : "streak"}? This cannot be undone. If you may want them back, save them to a file first.`, keep, sweep), row);
      if (sure.scrollIntoView) sure.scrollIntoView({ block: "nearest" });
      keep.focus({ preventScroll: true });
    });
    // the focus goes to a button: a screen reader reads the question with it
    const question = (text, ...buttons) => { const p = node("p", "", text); p.id = "sureText"; buttons.forEach((b) => b.setAttribute("aria-describedby", p.id)); return p; };
    const close = () => { fill(sure); ask.setAttribute("aria-expanded", "false"); ask.focus({ preventScroll: true }); };
    const erase = () => {
      try { Progress.erase(); } catch (e) { close(); say(e.message, true); return; }
      forgetStreak(); Roads.forget();
      close(); this.tell(""); this.drawCounts(); this.drawScores(); this.drawList(); Title.refresh();
      if (Store.ok) say("Everything is erased. A fresh start!"); else say("Erased for now, but this browser could not save that.", true);
    };
    ask.setAttribute("aria-expanded", "false"); fill(row, ask);
    fill(this.over, node("h2", "", "Start over"), node("p", "", "Forget every kanji, streak and high score on this device, as if you had never played."), row, sure, note, ...this.sources());
  },
  /* the licences of the data ask for this */
  sources() {
    const link = (text, href) => { const a = node("a", "", text); a.href = href; a.target = "_blank"; a.rel = "noopener"; a.style.color = "inherit"; return a; };
    const line = (...parts) => { const p = node("p", "hintLine"); fill(p, ...parts.map((x) => (typeof x === "string" ? en(x) : x))); return p; };
    return [node("h2", "", "Sources"),
      line("Kanji and word data: JMdict and KANJIDIC2, © ", link("Electronic Dictionary Research and Development Group", "https://www.edrdg.org/edrdg/licence.html"), ", ", link("CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0/"),
        ". Components: ", link("KanjiVG", "https://kanjivg.tagaini.net/"), ", © Ulrich Apel, ", link("CC BY-SA 3.0", "https://creativecommons.org/licenses/by-sa/3.0/"), ". Selected, shortened and partly rewritten for this game."),
      line("Instruments: ", link("Versilian Studios", "https://github.com/sgossner/VCSL"), ", CC0.")];
  },
};
document.getElementById("bookBtn").addEventListener("click", () => { if (G.scene === "title") Book.show(); });
document.getElementById("bookCloseBtn").addEventListener("click", () => Book.hide());
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && Book.open && !e.isComposing) { e.preventDefault(); Book.hide(); } });
