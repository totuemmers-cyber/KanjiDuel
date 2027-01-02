/* The settings, and how it works: one page, opened with the ? on the title and in a break. */
"use strict";
const Help = {
  open: false, from: "",                                  // from: the scene the player came from, "title" or "waiting"
  LOUDNESS: [0, 0.3, 0.5, 0.68, 0.84, 1],                 // the steps of a volume; the sound squares them, then they are about even to the ear
  FUSES: { usual: "Usual", long: "Twice as long", none: "None" },

  show() {
    if (this.open || Book.open || (G.scene !== "title" && G.scene !== "waiting")) return;
    this.open = true; this.from = G.scene;                // game.js leaves all keys alone now
    const body = byId("helpBody");
    fill(body, ...this.settings(), node("h2", "", "How it works"), ...this.topics());
    if (this.from === "title") byId("titleScreen").classList.add("hidden");      // the break is hidden by screens.css
    byId("helpScreen").classList.remove("hidden");
    body.tabIndex = 0; body.scrollTop = 0;
    body.focus({ preventScroll: true });                  // arrow keys scroll at once
  },
  /* In a break the ? stands where the pause diamond stood: the second tap of a double tap must not open the page. */
  press() { if (G.scene !== "waiting" || ready()) this.show(); },
  hide() {
    if (!this.open) return;
    this.open = false;
    G.readyAt = performance.now() + TAP_GUARD;            // a double tap on Back must not start or continue anything
    byId("helpScreen").classList.add("hidden");
    if (this.from === "title") { byId("titleScreen").classList.remove("hidden"); byId("helpBtn").focus({ preventScroll: true }); }
    else D.resumeBtn.focus({ preventScroll: true });
  },

  /* ---- settings ---- */
  /* A row of radio buttons: one tab stop, the arrow keys choose. options: [value, name, ...what the button shows] */
  radios(cls, label, options, at, choose) {
    const row = node("div", cls); row.setAttribute("role", "radiogroup"); row.setAttribute("aria-label", label);
    const mark = (i) => buttons.forEach((b, n) => {
      b.setAttribute("aria-checked", String(n === i)); b.tabIndex = n === i ? 0 : -1;
      b.classList.toggle("lit", n <= i);
    });
    const pick = (i) => { mark(i); choose(options[i][0]); };
    const buttons = options.map(([, name, ...inside], i) => {
      const b = node("button", "tab"); b.type = "button";
      b.setAttribute("role", "radio"); b.setAttribute("aria-label", name);
      fill(b, ...inside);
      b.addEventListener("click", () => pick(i));
      b.addEventListener("keydown", (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const to = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: options.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        if (buttons[to]) { pick(to); buttons[to].focus(); }
      });
      return b;
    });
    fill(row, ...buttons); mark(at);
    return row;
  },
  volume(name, text) {
    const steps = this.LOUDNESS, now = Settings[name], at = steps.reduce((best, v, i) => (Math.abs(v - now) < Math.abs(steps[best] - now) ? i : best), 0);
    return this.setting(text, this.radios("volume", `${text}, volume`, steps.map((v, i) => [v, i ? `${i} of ${steps.length - 1}` : "Off", i ? node("i") : en("Off")]), at, (v) => {
      Settings.set(name, v);
      if (name === "effects" && Audio0.sample) Audio0.sample();
    }));
  },
  setting(text, control) { const row = node("div", "setting"), label = node("span", "settingName", text); label.setAttribute("aria-hidden", "true"); fill(row, label, control); return row; },
  settings() {
    this.muted = node("p", "mutedLine"); this.muted.setAttribute("role", "status"); this.showMuted();
    const fuses = Settings.FUSES;
    return [node("h2", "", "Settings"), this.volume("music", "Music"), this.volume("effects", "Effects"), this.muted,
      this.setting("Fuse", this.radios("tabs", "Fuse", fuses.map((f) => [f, this.FUSES[f], en(this.FUSES[f])]), fuses.indexOf(Settings.fuse), (f) => Settings.set("fuse", f))),
      node("p", "fuseLine", "Only runs with the usual fuse from start to end count for the high scores. Echoes change only the time, so they stay away in the others.")];
  },
  showMuted() { if (this.muted) this.muted.textContent = Audio0.muted ? "All sound is off now: the ♪ button brings it back." : ""; },

  /* ---- how it works ---- */
  topics() {
    const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], word = (n) => words[n] || String(n);
    const list = (all) => all.slice(0, -1).join(", ") + " and " + all[all.length - 1], between = (all) => [Math.min(...all), Math.max(...all)];
    const p = (...parts) => { const e = node("p"); fill(e, ...parts.map((x) => (typeof x === "string" ? en(x) : x))); return e; };
    const lines = (cls, rows) => { const ul = node("ul", cls); fill(ul, ...rows.map((row) => { const li = node("li"); fill(li, ...row.map((x) => (typeof x === "string" ? en(x) : x))); return li; })); return ul; };
    const b = (text) => node("b", "", text), chip = (cls) => node("i", "chip " + cls), key = (text) => node("kbd", "", text);
    const [fewest, most] = between(LEVELS.map((l) => l.hits)), [short, long] = between(LEVELS.map((l) => l.timer)), foes = word(LEVEL_IDS.length), top = LEVEL_IDS.map((id) => id.toUpperCase());
    const [day, ...days] = REST.slice(1);
    const topic = (sign, name, ...inside) => {
      const e = node("section", "topic"), seal = ja(sign, "topicSign"), text = node("div", "topicText");
      seal.setAttribute("aria-hidden", "true");
      fill(text, node("h3", "", name), ...inside); fill(e, seal, text);
      return e;
    };
    return [
      topic("戦", "A run", p(`${foes[0].toUpperCase() + foes.slice(1)} foes, one after the other. Each falls after ${word(fewest)} to ${word(most)} right answers, and every victory gives you some vigor back.`),
        p(`A wrong answer costs vigor, and so does a fuse that burns out. It lasts about ${short} to ${long} seconds, a little longer for a reading.`)),
      topic("登", "The climb", p(`You choose how high. The first foe throws ${top[0]}, every next one a level more, up to the level you chose. Levels you know by now share the first foe.`),
        p("The steps on the title fill up twice: pale with the kanji you have met, strong with those you know. The percentage is what you have met.")),
      topic("知", "What the words mean", lines("states", [
        [chip("is-new"), b("New"), "not met yet."],
        [chip("is-learning"), b("Learning"), "met, but not known yet."],
        [chip("is-known"), b("Known"), `right on ${word(KNOWN)} different days.`],
        [chip("is-missed"), b("Missed"), "wrong the last time."],
        [chip("dueMark"), b("Next up"), "what your next runs ask for first."]]),
        p(`After a right answer a kanji rests for ${day === 1 ? "a day" : day + " days"}, then longer each time: about ${list(days)} days.`)),
      topic("日", "A day", p(`The red seal on the title counts down: ${DAILY} kanji got right, whichever they are, make a day. That is about one run. More may be waiting, but there is no hurry: the most important ones come first, and hardly any new ones join while many wait.`)),
      topic("問", "Three questions", lines("asks", [["meaning", "what does the kanji mean?"], ["reading", "how is this word read?"], ["kanji", "which one has this meaning?"]].map(([kind, text]) => [ja(ASKS[kind].seal, "seal"), b(ASKS[kind].label[0] + ASKS[kind].label.slice(1, -1).toLowerCase()), text])),
        p("A new kanji begins with its meaning. The others follow once you know it.")),
      topic("直", "After a miss", p("You see the kanji with its readings and words. It comes back a few questions later, and again the next day. Pause keeps it there for as long as you like, and shows the same after a right answer.")),
      topic("残", "Echoes", p(`Up to ${word(ECHOES_OF.reduce((n, x) => n + x))} times in a run a small slip beside the question asks for a kanji you got right earlier. Tap the match: right takes ${ECHO_SECONDS} seconds off your time, wrong adds ${ECHO_SECONDS}, ignoring it costs nothing.`)),
      topic("誉", "High scores", p(`Bring all ${foes} foes down and the run is ranked: fewest mistakes first, then the shortest time. Every level you can climb to has its own list of ${word(SCORES_KEPT)}. The clock runs only while a question is open.`)),
      topic("守", "Keep your progress", p("It lives only in this browser. Safari deletes it after seven days of use without a visit, unless the game is on the Home Screen: tap Share, then Add to Home Screen."),
        p("That app starts empty. Save your progress in the progress book first, then restore it there.")),
      topic("鍵", "Keys", lines("keys", [
        [key("1"), key("2"), key("3"), "answer"],
        [key("←"), key("→"), "answer an echo"],
        [key("P"), "pause, also after an answer"],
        [key("Enter"), key("Space"), "go on"],
        [key("Esc"), "close a page, or end a break"]])),
    ];
  },
};
document.getElementById("helpBtn").addEventListener("click", (e) => { if (!heard(e)) Help.press(); });
document.getElementById("helpCloseBtn").addEventListener("click", () => Help.hide());
/* game.js turns the sound on or off in the same click, a moment later */
document.getElementById("muteBtn").addEventListener("click", () => { if (Help.open) setTimeout(() => Help.showMuted(), 0); });
/* On the window, so it comes after game.js has seen the key and left it alone: else the same Escape would end the break too. */
window.addEventListener("keydown", (e) => { if (e.key === "Escape" && Help.open && !e.isComposing) { e.preventDefault(); Help.hide(); } });
