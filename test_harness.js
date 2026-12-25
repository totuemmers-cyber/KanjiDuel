/* Tests of the rules, the learning logic and the game flow, without a browser:

     node test_harness.js            everything, one process per file in tests/
     node test_harness.js learn      only tests/learn.js

   They run the real scripts on a stand-in page with a simulated clock (tests/page.js), so countdowns
   and pauses take their full time in the game and none here. What only a browser can show (layout,
   contrast, real taps) is in tools/browser-check.js. */
"use strict";
const fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const dir = path.join(__dirname, "tests"), names = process.argv.slice(2);

if (names.length === 1) {
  const tests = []; let failed = 0;
  const kit = { ...require("./tests/page.js"), fs, path, test: (name, body) => tests.push([name, body]),
    mark: (b) => (b.classList.contains("correct") ? "right" : b.classList.contains("wrong") ? "wrong" : "") };
  require(path.join(dir, names[0] + ".js"))(kit);
  (async () => {
    for (const [name, body] of tests) {
      const problems = [], ok = (cond, what) => { if (!cond) problems.push(what); };
      const is = (got, want, what) => ok(got === want, `${what}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
      try { await body(ok, is); } catch (e) { problems.push(e.stack.split("\n").slice(0, 3).join(" ")); }
      if (problems.length) failed++;
      console.log((problems.length ? "FAIL  " : "ok    ") + name + problems.slice(0, 5).map((p) => "\n        " + p).join(""));
    }
    process.exitCode = failed ? 1 : 0;
  })();
} else {
  const files = names.length ? names : fs.readdirSync(dir).filter((f) => f !== "page.js").map((f) => f.replace(/\.js$/, ""));
  Promise.all(files.map((f) => new Promise((done) => {
    let out = ""; const child = spawn(process.execPath, [__filename, f]);
    child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => done([f, code, out]));
  }))).then((all) => {
    for (const [f, code, out] of all) console.log(`--- ${f} ---\n${out.trimEnd()}${code && !/^FAIL/m.test(out) ? "\nFAIL  " + f + " broke off" : ""}`);
    const text = all.map((x) => x[2]).join("\n"), failed = (text.match(/^FAIL/gm) || []).length + all.filter(([, c, o]) => c && !/^FAIL/m.test(o)).length;
    console.log(failed ? `\n*** ${failed} FAILED ***` : `\nALL ${(text.match(/^ok /gm) || []).length} TESTS PASSED`);
    process.exitCode = failed ? 1 : 0;
  });
}
