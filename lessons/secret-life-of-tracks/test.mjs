import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { buildSync } from "esbuild";
import { JSDOM } from "jsdom";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runInContext } from "node:vm";

const root = new URL(
  "../../target/lessons/secret-life-of-tracks/",
  import.meta.url,
);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const html = read("web/index.html");
const script = read("web/lesson.js");
const version = JSON.parse(read("manifest.json")).revision;
const credits = JSON.parse(
  readFileSync(new URL("credits.json", import.meta.url), "utf8"),
);
const catalog = JSON.parse(
  readFileSync(new URL("catalog.json", import.meta.url), "utf8"),
);
const { outputFiles } = buildSync({
  stdin: {
    contents:
      'export {walks} from "./walks"; export {itinerary,restore} from "./notebook"; export {drawHunt} from "./draw"; export {grade,maxDraftPins} from "./investigation";',
    resolveDir: fileURLToPath(new URL(".", import.meta.url)),
  },
  bundle: true,
  write: false,
  globalName: "guide",
  format: "iife",
  target: "es2022",
});
const api = runInContext(
  outputFiles[0].text + ";guide",
  new JSDOM("", { runScripts: "outside-only" }).getInternalVMContext(),
);
const { walks, itinerary, drawHunt } = api;

function open(t, { saved = "", hosted = false, random = 0.65 } = {}) {
  const dom = new JSDOM(html, {
    url: "https://lesson.test/",
    runScripts: "outside-only",
  });
  const { window } = dom;
  const { document } = window;
  t.after(() => window.close());
  window.scrollTo = () => {};
  window.HTMLElement.prototype.scrollIntoView = () => {};
  window.HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
    this.dispatchEvent(new window.Event("close"));
  };
  window.Math.random = () => random;
  if (hosted) Object.defineProperty(window, "parent", { value: {} });
  const key = JSON.parse(read("manifest.json")).id + "/revision-" + version;
  if (saved) window.sessionStorage.setItem(key, saved);
  runInContext(script, dom.getInternalVMContext());
  const get = (s) => document.querySelector(s);
  const controls = () => Array.from(document.querySelectorAll("button"));
  const press = (label) => {
    const b = controls().find(
      (b) => b.textContent.trim() === label && !b.disabled && !b.hidden,
    );
    assert.ok(b, label + " on " + get("#count").textContent);
    b.click();
  };
  const next = () => {
    assert.equal(
      get("#next").disabled,
      false,
      "locked at " + get("#count").textContent,
    );
    get("#next").click();
  };
  const savedState = () => window.sessionStorage.getItem(key);
  const state = () => JSON.parse(savedState());
  return { get, press, next, savedState, state, window, controls };
}

function pin(app, item, { wrong = false, longReasons = false } = {}) {
  const field = app.get(".case-stage .photo");
  // Integer pointer coordinates on a fractional layout produce the same
  // full-precision percentages the browser stores in a checkpoint.
  const box = { left: 22.25, top: 90.375, width: 799.25, height: 533.75 };
  field.getBoundingClientRect = () => box;
  const longest = item.reasons.reduce((a, b) => (a.length >= b.length ? a : b));
  for (const target of item.targets) {
    for (const [x, y] of target.areas) {
      app.get(".case-map").dispatchEvent(
        new app.window.MouseEvent("click", {
          bubbles: true,
          detail: 1,
          clientX: Math.round(box.left + (box.width * x) / 100),
          clientY: Math.round(box.top + (box.height * y) / 100),
        }),
      );
      const label = wrong
        ? item.options.find((o) => o.label !== target.label).label
        : target.label;
      app.press(label);
      wrong = false;
      const reason = app.get(".case-reason");
      reason.value = longReasons ? longest : target.reason;
      reason.dispatchEvent(new app.window.Event("change", { bubbles: true }));
    }
  }
}

function answerHunt(app, walk, task, wrong = false) {
  const state = app.state();
  const round = state.journals[state.chapter].hunts[task];
  const hunt = drawHunt(walk, task, round.seed);
  const buttons = Array.from(app.window.document.querySelectorAll(".choose"));
  assert.equal(buttons.length, 4);
  const picks = hunt.photos.flatMap((p, k) => (p.match ? [k] : []));
  if (wrong) picks[0] = hunt.photos.findIndex((p) => !p.match);
  for (const k of picks) buttons[k].click();
}

function submitExam(app, walk, { wrong = false, longReasons = false } = {}) {
  const state = app.state();
  const trial = state.journals[state.chapter].exams.at(-1);
  const items = walk.exams[trial.form];
  for (const [index, item] of items.entries()) {
    pin(app, item, { wrong: wrong && index === 0, longReasons });
    assert.equal(
      app.get(".case-finding"),
      null,
      "No feedback before the entire exam is submitted",
    );
    if (index !== items.length - 1) app.press("Next scene");
  }
  app.press("Submit field exam");
}

function exposure(photo) {
  return JSON.stringify([photo.file, photo.frame ?? [1, 1, 0]]);
}

test("photo credits cover only published originals and omit editorial metadata", () => {
  const originals = Object.keys(catalog)
    .filter((id) => catalog[id].credit !== "Photographic reconstruction")
    .sort();
  assert.deepEqual(Object.keys(credits), originals);
  for (const [id, record] of Object.entries(credits)) {
    assert.ok(existsSync(new URL(`web/images/${id}.jpg`, root)), id);
    assert.deepEqual(Object.keys(record).sort(), [
      "creator",
      "source",
      "terms",
      "usage",
    ]);
    assert.equal(`${record.creator} · ${record.usage}`, catalog[id].credit);
    assert.equal(new URL(record.source).protocol, "https:");
    assert.equal(new URL(record.terms).protocol, "https:");
    if (record.usage.includes("CC BY"))
      assert.match(record.terms, /^https:\/\/creativecommons\.org\/licenses\//);
    if (record.usage.includes("CC0"))
      assert.equal(
        record.terms,
        "https://creativecommons.org/publicdomain/zero/1.0/",
      );
    if (record.usage.includes("Atlas"))
      assert.equal(
        record.terms,
        "https://www.fws.gov/lab/featheratlas/faq.html",
      );
  }
});

function checkPhotoNotes(app, walk, hosted) {
  app.press("Sources & photo notes");
  const notes = app.get("#drawer .credits");
  const rows = notes.querySelectorAll(".photo-credits li");
  const expected = Object.entries(credits).filter(
    ([id]) => id[0] === walk.opening.file[0],
  );
  assert.equal(rows.length, expected.length, walk.biome);
  if (expected.length) assert.match(notes.textContent, /re-encoded as JPEG/);
  for (const [n, [, credit]] of expected.entries()) {
    const row = rows[n];
    assert.ok(row.textContent.includes(credit.creator));
    assert.ok(row.textContent.includes(credit.usage));
    for (const url of [credit.source, credit.terms]) {
      if (hosted) assert.ok(row.textContent.includes(url), url);
      else
        assert.ok(
          Array.from(row.querySelectorAll("a")).some(
            (link) => link.href === url,
          ),
          url,
        );
    }
  }
  if (hosted) {
    assert.equal(notes.querySelector("a"), null);
    for (const [, url] of walk.references)
      assert.ok(notes.textContent.includes(url));
  }
  app.press("Close");
}

test("pack contains photographed study views and reachable, unambiguous evidence targets", () => {
  assert.ok(walks.length);
  const exposed = new Set();
  const used = new Set();
  for (const walk of walks) {
    assert.ok(walk.residents.length >= 3 && walk.residents.length <= 5);
    assert.ok(walk.hunts.length >= 2);
    assert.ok(walk.practice.length >= 2);
    const seen = new Set();
    function verify(value) {
      if (!value || typeof value !== "object" || seen.has(value)) return;
      seen.add(value);
      if ("file" in value) {
        assert.match(value.file, /^[a-z]\d+\.jpg$/);
        assert.ok(
          existsSync(new URL("web/images/" + value.file, root)),
          value.file,
        );
        assert.ok(value.alt && value.width && value.height);
        if (value.frame) {
          const [cols, rows, cell] = value.frame;
          assert.ok(
            value.frame.every(Number.isInteger) &&
              cols > 0 &&
              rows > 0 &&
              cell >= 0 &&
              cell < cols * rows,
          );
        }
      }
      for (const child of Object.values(value)) verify(child);
    }
    verify(walk.residents);
    verify(walk.comparisons);
    verify(walk.opening);
    const study = new Set([...seen].filter((o) => o.file).map((o) => o.file));
    assert.ok(study.size >= 5);
    const exposures = new Map();
    for (const bank of walk.bank) {
      assert.ok(bank.photos.length >= 3);
      for (const photo of bank.photos) {
        const view = exposure(photo);
        assert.ok(
          !exposures.has(view),
          `${view} appears twice in ${exposures.get(view)} and ${bank.label}`,
        );
        exposures.set(view, bank.label);
      }
    }
    verify(walk.bank);
    verify(walk.practice);
    for (const entry of seen) if (entry.file) exposed.add(entry.file);
    verify(walk.exams);
    assert.equal(walk.exams.length, 2);
    for (const form of walk.exams) {
      const views = new Set(form.map((item) => exposure(item.photo)));
      assert.equal(
        views.size,
        form.length,
        walk.biome + " repeats a station photograph",
      );
      const sources = new Set(form.map((i) => i.photo.file));
      for (const name of sources) {
        assert.ok(!used.has(name), name + " is shared between exam forms");
        used.add(name);
      }
    }
    for (const item of [...walk.practice.flat(), ...walk.exams.flat()]) {
      const solution = item.targets.flatMap((v) =>
        v.areas.map(([x, y]) => ({ x, y, label: v.label, reason: v.reason })),
      );
      assert.ok(
        solution.length > 0 && solution.length <= api.maxDraftPins,
        item.title,
      );
      assert.ok(api.grade(item, solution).every(Boolean), item.title);
      assert.ok(!api.grade(item, solution.slice(1)).every(Boolean));
    }
  }
  for (const name of used)
    assert.ok(!exposed.has(name), name + " also appears before the exam");
});

for (const [form, random] of [0, 0.77].entries()) {
  test(
    "full course using actual photo taps, reasons and navigation at draw " +
      random,
    (t) => {
      const app = open(t, { random });
      const { get, next, press, state, savedState } = app;
      for (const [i, walk] of walks.entries()) {
        checkPhotoNotes(app, walk, false);
        if (form === 0) {
          const hosted = open(t, { hosted: true });
          const { window } = hosted;
          const { port1, port2 } = new MessageChannel();
          try {
            window.dispatchEvent(
              new window.MessageEvent("message", {
                source: window.parent,
                data: { type: "teachpad:start", checkpoint: savedState() },
                ports: [port2],
              }),
            );
            checkPhotoNotes(hosted, walk, true);
          } finally {
            port1.close();
            port2.close();
          }
        }
        const pages = itinerary(walk);
        for (const [n, page] of pages.entries()) {
          assert.equal(state().chapter, i);
          assert.equal(state().page, n);
          assert.ok(!get("svg,canvas,pre"));
          if (page.kind === "hunt") {
            assert.ok(get("#next").disabled);
            press("I’m ready");
            answerHunt(app, walk, page.task);
            press("Check selection");
          } else if (page.kind === "practice") {
            press("I’m ready");
            const set = state().journals[i].practices[page.task];
            assert.equal(set.form, form, walk.biome + " practice form");
            pin(app, walk.practice[page.task][set.form]);
            press("Check evidence");
          } else if (page.kind === "exam") {
            press("I’m ready");
            const trial = state().journals[i].exams[0];
            assert.equal(trial.form, form, walk.biome + " exam form");
            submitExam(app, walk);
            assert.ok(
              get("#stage").textContent.includes(
                "Independent reading complete",
              ),
            );
          } else if (page.kind === "report") {
            assert.ok(get(".report"));
          } else {
            assert.ok(get("#stage img"));
            assert.equal(get(".case-sheet"), null);
          }
          assert.ok(savedState().length < 65536);
          assert.ok(api.restore(savedState(), walks, version));
          if (n !== pages.length - 1 || i !== walks.length - 1) next();
        }
      }
      assert.ok(get("#next").disabled);
      const resumed = open(t, { saved: savedState() });
      assert.equal(
        resumed.get(".report-banner .eyebrow").textContent,
        walks.length === 1
          ? "Walk complete"
          : `All ${walks.length} walks complete`,
      );
    },
  );
}

test("wrong hunt unlocks a different draw, back and reload keep the draft", (t) => {
  const app = open(t);
  while (!app.get(".begin")) app.next();
  app.press("I’m ready");
  const round = app.state().journals[0].hunts[0];
  answerHunt(app, walks[0], 0, true);
  const saved = app.savedState();
  const retry = open(t, { saved, random: 0.18 });
  assert.equal(retry.savedState(), saved);
  retry.get("#prev").click();
  retry.next();
  assert.equal(retry.savedState(), saved);
  retry.press("Check selection");
  assert.ok(retry.get("#next").disabled);
  const checked = open(t, { saved: retry.savedState(), random: 0.18 });
  assert.ok(checked.get("#next").disabled);
  assert.equal(checked.savedState(), retry.savedState());
  checked.press("Draw another set");
  assert.notEqual(checked.state().journals[0].hunts[0].seed, round.seed);
  answerHunt(checked, walks[0], 0);
  checked.press("Check selection");
  assert.ok(!checked.get("#next").disabled);
});

function startExam(t) {
  const app = open(t, { random: 0 });
  const walk = walks[0];
  for (const page of itinerary(walk)) {
    if (page.kind === "exam") {
      app.press("I’m ready");
      return app;
    }
    if (page.kind === "hunt") {
      app.press("I’m ready");
      answerHunt(app, walk, page.task);
      app.press("Check selection");
    }
    if (page.kind === "practice") {
      app.press("I’m ready");
      pin(app, walk.practice[page.task][0]);
      app.press("Check evidence");
    }
    app.next();
  }
  assert.fail("No exam in the first walk");
}

test("a wrong exam stays reviewed across reload and reserves the other form", (t) => {
  const walk = walks[0];
  const app = startExam(t);
  submitExam(app, walk, { wrong: true });
  assert.equal(app.get("#stage h2").textContent, "Review the evidence");
  const reviews = app.window.document.querySelectorAll(".observations");
  assert.equal(reviews.length, walk.exams[0].length);
  reviews.forEach((station, index) => {
    assert.equal(
      station.open,
      index === 0,
      "Only the first station has a wrong answer",
    );
    assert.equal(
      station.querySelectorAll(".case-entry").length,
      app.state().journals[0].exams[0].cases[index].pins.length,
    );
  });
  const retry = open(t, { saved: app.savedState() });
  assert.equal(retry.savedState(), app.savedState());
  assert.ok(retry.get("#next").disabled);
  retry.press("Open a fresh exam");
  const trials = retry.state().journals[0].exams;
  assert.deepEqual(
    trials.map((t) => t.form),
    [0, 1],
  );
  assert.ok(
    trials[1].cases.every((c) => !c.help && !c.checked && c.pins.length === 0),
  );
  assert.equal(retry.get(".case-finding"), null);
  submitExam(retry, walk);
  assert.equal(
    retry.get("#stage h2").textContent,
    "Independent reading complete",
  );
  retry.next();
  assert.deepEqual(retry.state().journals[0].exams[0], trials[0]);
});

test("a clue and a repeat allow assisted practice without claiming an independent pass", (t) => {
  const walk = walks[0];
  const app = startExam(t);
  for (let attempt = 0; attempt < 2; attempt++) {
    app.press("Get a clue · counts as practice");
    submitExam(app, walk);
    assert.ok(app.get("#next").disabled);
    app.press(attempt === 0 ? "Open a fresh exam" : "Practice again");
  }
  const resumed = open(t, { saved: app.savedState() });
  assert.ok(resumed.state().journals[0].exams[2].repeat);
  submitExam(resumed, walk);
  assert.equal(
    resumed.get("#stage h2").textContent,
    "Reading complete with support",
  );
  resumed.next();
  assert.equal(
    resumed.get(".report-banner .eyebrow").textContent,
    "Assisted practice complete",
  );
  assert.match(resumed.get(".report .fact").textContent, /new scene is needed/);
  assert.equal(resumed.get("#next").disabled, walks.length === 1);
});

async function reopenHosted(t, checkpoint) {
  const app = open(t, { hosted: true });
  const { window } = app;
  const { port1, port2 } = new MessageChannel();
  t.after(() => {
    port1.close();
    port2.close();
  });
  const restored = new Promise((resolve) => port1.once("message", resolve));
  window.dispatchEvent(
    new window.MessageEvent("message", {
      source: window.parent,
      data: { type: "teachpad:start", checkpoint },
      ports: [port2],
    }),
  );
  assert.equal((await restored).checkpoint, checkpoint);
  return app;
}

async function downloadNotes(app) {
  const { window } = app;
  let file, clicked;
  window.URL.createObjectURL = (blob) => {
    file = blob;
    return "blob:https://lesson.test/notes";
  };
  window.URL.revokeObjectURL = () => {};
  window.HTMLAnchorElement.prototype.click = function () {
    clicked = this;
  };
  app.press("Save field notes");
  assert.equal(clicked.download, "tracks-field-notes.txt");
  assert.equal(clicked.href, "blob:https://lesson.test/notes");
  assert.equal(file.type, "text/plain");
  const reader = new window.FileReader();
  return new Promise((resolve, reject) => {
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

test(
  "a full notebook with retries fits the host and restores to the final report",
  { timeout: 30000 },
  async (t) => {
    const app = open(t);
    const empty = app.savedState();
    const miss = { wrong: true, longReasons: true };
    for (const [i, walk] of walks.entries()) {
      for (const page of itinerary(walk)) {
        if (page.kind === "hunt") {
          app.press("I’m ready");
          answerHunt(app, walk, page.task, true);
          app.press("Check selection");
          app.press("Draw another set");
          answerHunt(app, walk, page.task);
          app.press("Check selection");
        } else if (page.kind === "practice") {
          app.press("I’m ready");
          const pair = walk.practice[page.task];
          const first = app.state().journals[i].practices[page.task].form;
          pin(app, pair[first], miss);
          app.press("Check evidence");
          app.press("Try another scene");
          pin(app, pair[1 - first]);
          app.press("Check evidence");
        } else if (page.kind === "exam") {
          app.press("I’m ready");
          submitExam(app, walk, miss);
          app.press("Open a fresh exam");
          submitExam(app, walk, miss);
          app.press("Practice again");
          submitExam(app, walk);
        }
        if (page.kind !== "report" || i < walks.length - 1) app.next();
      }
    }
    const saved = app.savedState();
    t.diagnostic(
      `${walks.length} walks with all retries used ${saved.length}/65536 checkpoint characters`,
    );
    assert.ok(saved.length <= 65536);
    const restored = open(t, { saved });
    assert.equal(restored.savedState(), saved);
    const hosted = await reopenHosted(t, saved);
    assert.ok(hosted.get(".report"));
    for (const journal of app.state().journals) {
      assert.ok(
        journal.practices.every((p) =>
          p.cases.every((c) => c.checked && c.pins.length),
        ),
      );
      assert.equal(journal.exams.length, 3);
      assert.ok(journal.exams[2].repeat);
    }
    await t.test(
      "Save field notes includes every reading, pin and reason",
      async () => {
        const lines = (await downloadNotes(hosted)).split("\n");
        assert.equal(lines.shift(), JSON.parse(read("manifest.json")).title);
        for (const [i, journal] of app.state().journals.entries()) {
          const walk = walks[i];
          assert.equal(lines.shift(), walk.biome + " · " + walk.place);
          for (const [n, trial] of journal.exams.entries()) {
            const result =
              n === 2
                ? "complete · assisted practice"
                : "review · without an in-lesson clue";
            assert.equal(lines.shift(), `Reading ${n + 1} · ${result}`);
            for (const [station, draft] of trial.cases.entries()) {
              assert.equal(
                lines.shift(),
                walk.exams[trial.form][station].title,
              );
              for (const { label, reason, x, y } of draft.pins)
                assert.equal(
                  lines.shift(),
                  `• ${label} — ${reason} (${x.toFixed(1)}%, ${y.toFixed(1)}%)`,
                );
            }
          }
        }
        assert.deepEqual(lines, []);
      },
    );
    await t.test(
      "a new expedition clears saved work only after confirmation",
      () => {
        restored.press("Begin a new expedition");
        assert.ok(restored.get("#drawer[open]"));
        restored.press("Close");
        assert.equal(restored.savedState(), saved);
        restored.press("Begin a new expedition");
        restored.press("Start over");
        assert.ok(restored.get(".arrival"));
        assert.ok(restored.get("#prev").disabled);
        assert.equal(restored.savedState(), empty);
        assert.ok(open(t, { saved: restored.savedState() }).get(".arrival"));
      },
    );
  },
);

test("the app port respects open photographs, exposes source URLs and restores a host checkpoint", async (t) => {
  const app = open(t, { hosted: true });
  const { window, get } = app;
  const { port1, port2 } = new MessageChannel();
  t.after(() => {
    port1.close();
    port2.close();
  });
  function update(action) {
    return new Promise((resolve) => {
      port1.once("message", resolve);
      action();
    });
  }
  const first = await update(() =>
    window.dispatchEvent(
      new window.MessageEvent("message", {
        source: window.parent,
        data: { type: "teachpad:start", checkpoint: "" },
        ports: [port2],
      }),
    ),
  );
  assert.ok(first.next && !first.previous);
  assert.ok(get(".standalone").hidden);
  app.press("Enlarge");
  assert.ok(get("dialog.magnify[open]"));
  // Dispatch a host command synchronously. A blocked command sends no reply.
  port2.onmessage(new window.MessageEvent("message", { data: "next" }));
  assert.ok(get(".arrival"));
  app.press("Close");
  checkPhotoNotes(app, walks[0], true);
  const second = await update(() => port1.postMessage("next"));
  assert.ok(second.previous && second.next);
  assert.match(get(".latin").textContent, /\w+/);
  const back = await update(() => port1.postMessage("previous"));
  assert.equal(JSON.parse(back.checkpoint).page, 0);
  const resumed = await reopenHosted(t, second.checkpoint);
  assert.equal(resumed.get(".latin").textContent, walks[0].residents[0].latin);
});
