import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildSync } from "esbuild";
import { JSDOM } from "jsdom";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runInContext, runInNewContext } from "node:vm";

const builtRoot = new URL(
  "../../target/lessons/modal-counterpoint/",
  import.meta.url,
);
const readBuilt = (path) => readFileSync(new URL(path, builtRoot), "utf8");
const html = readBuilt("web/index.html");
const script = readBuilt("web/lesson.js");
const manifest = JSON.parse(readBuilt("manifest.json"));
const storageKey = `${manifest.id}/revision-${manifest.revision}`;

const oracleBundle = buildSync({
  stdin: {
    contents: 'export { buildPages } from "./model";',
    resolveDir: fileURLToPath(new URL("./", import.meta.url)),
  },
  bundle: true,
  write: false,
  globalName: "oracle",
  format: "iife",
});
const { buildPages } = runInNewContext(
  oracleBundle.outputFiles[0].text + "; oracle",
);
const pages = buildPages();

function openApp(t, { hosted = false, saved = "" } = {}) {
  const dom = new JSDOM(html, {
    url: "https://lesson.local/web/index.html",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  t.after(() => dom.window.close());
  const { window } = dom;
  window.scrollTo = () => {};
  window.HTMLElement.prototype.focus = () => {};
  window.HTMLDialogElement.prototype.showModal ??= function showModal() {
    this.setAttribute("open", "");
  };
  window.HTMLDialogElement.prototype.close ??= function close() {
    this.removeAttribute("open");
  };
  if (saved) {
    window.sessionStorage.setItem(storageKey, saved);
  }
  if (hosted) {
    Object.defineProperty(window, "parent", { value: {} });
  }
  runInContext(script, dom.getInternalVMContext());

  const get = (selector) => window.document.querySelector(selector);
  const getAll = (selector) => [...window.document.querySelectorAll(selector)];
  const press = (label) => {
    const btn = getAll("button").find((b) =>
      b.textContent.trim().includes(label),
    );
    assert.ok(btn, `Expected button matching "${label}"`);
    assert.equal(btn.disabled, false, `Button "${label}" is disabled`);
    btn.click();
  };

  return {
    window,
    get,
    getAll,
    press,
    savedState: () => window.sessionStorage.getItem(storageKey) ?? "",
  };
}

function answerQuiz(quizBox, picks) {
  assert.equal(
    quizBox.ownerDocument.querySelectorAll(
      "form, button[type='submit'], input[type='submit']",
    ).length,
    0,
    "sandboxed frames without allow-forms must not use <form> or type='submit'",
  );
  const inputs = [...quizBox.querySelectorAll("input")];
  for (const [idx, input] of inputs.entries()) {
    if (input.disabled) continue;
    const want = picks.includes(idx);
    if (input.checked !== want) {
      input.click();
    }
  }
  const checkBtn = quizBox.querySelector("button.btn.quiz");
  assert.ok(checkBtn, "Expected Check answer button");
  assert.equal(checkBtn.type, "button");
  assert.equal(checkBtn.disabled, false);
  checkBtn.click();
}

function checkPageContext(page) {
  assert.deepEqual(Object.keys(page).sort(), [
    "id",
    "number",
    "system",
    "title",
    "user",
  ]);
  assert.match(page.id, /^[a-zA-Z0-9._-]{1,120}$/);
  assert.ok(
    Number.isInteger(page.number) && page.number >= 1 && page.number <= 100000,
  );
  for (const [field, limit] of [
    ["title", 160],
    ["system", 2000],
    ["user", 4000],
  ]) {
    assert.ok(
      page[field].trim().length > 0 && page[field].length <= limit,
      `${page.id}.${field}`,
    );
  }
}

test("student walkthrough grades single and select-all quizzes, carries sketch to 2.5 and restores checkpoint", (t) => {
  assert.equal(pages.length, 8);
  const app = openApp(t);
  const { window, get, getAll, press } = app;

  assert.equal(get("#standalone-nav").hidden, false);
  assert.equal(get("#prev").disabled, true);
  assert.equal(get("#next").disabled, true);

  // Section 1.1: multi-select quiz (F=0, G=1 wrong, A=2, B=3, C=4 wrong)
  let quizzes = getAll(".callout.quiz");
  assert.equal(quizzes.length, 1);
  assert.equal(quizzes[0].querySelector("button.btn.quiz").disabled, true);
  // Partial + wrong pick: F (0) and G (1)
  answerQuiz(quizzes[0], [0, 1]);
  quizzes = getAll(".callout.quiz");
  assert.match(quizzes[0].textContent, /Not quite/);
  assert.match(quizzes[0].textContent, /There is more to select\./);
  assert.equal(quizzes[0].querySelectorAll("input")[1].disabled, true);
  assert.equal(quizzes[0].querySelectorAll("input")[0].checked, true);
  assert.equal(get("#next").disabled, true);

  // Solve 1.1 with F (0), A (2), B (3)
  answerQuiz(quizzes[0], [0, 2, 3]);
  quizzes = getAll(".callout.quiz");
  assert.equal(quizzes[0].querySelector("button.btn.quiz"), null);
  assert.equal(get("#next").disabled, false);

  // Solve every remaining section through 2.5
  for (let pageIdx = 1; pageIdx < pages.length; pageIdx++) {
    press(" →");
    const spec = pages[pageIdx];
    assert.match(get("#section-title").textContent, new RegExp(spec.sectionNumber));

    if (spec.sectionNumber === "2.4") {
      // Section 2.4 has no quizzes, so Next is immediately open for paper work.
      assert.equal(get("#next").disabled, false);
      // Fill optional sketchpad and verify it carries into Section 2.5.
      const answer1 = ["A4", "D5", "C5", "C5", "E5", "D5", "C♯5", "D5"];
      for (const [barIdx, pitch] of answer1.entries()) {
        const select = get(`#sketch-bar-${barIdx + 1}`);
        select.value = pitch;
        select.dispatchEvent(new window.Event("change", { bubbles: true }));
      }
      continue;
    }

    if (spec.sectionNumber === "2.5") {
      assert.match(get("#blocks").textContent, /Your sketch from Section 2\.4/);
    }

    const quizBlocks = spec.blocks.filter((b) => b.kind === "pop_quiz");
    assert.ok(quizBlocks.length > 0);
    if (pageIdx < pages.length - 1) {
      assert.equal(get("#next").disabled, true);
    }

    for (const [qIdx, qBlock] of quizBlocks.entries()) {
      const wrongIdx = qBlock.options.findIndex((o) => !o.correct);
      answerQuiz(getAll(".callout.quiz")[qIdx], [wrongIdx]);
      assert.equal(
        getAll(".callout.quiz")[qIdx].querySelectorAll("input")[wrongIdx].disabled,
        true,
      );
      const rightPicks = qBlock.options.flatMap((o, i) => (o.correct ? [i] : []));
      answerQuiz(getAll(".callout.quiz")[qIdx], rightPicks);
    }
  }

  // Final page solved: checkpoint fits host budget and restores cleanly
  const saved = app.savedState();
  assert.ok(saved.length > 0 && saved.length <= 65536);

  const restored = openApp(t, { saved });
  assert.equal(restored.get("#rh-page").textContent, "8");
  assert.equal(restored.savedState(), saved);
  assert.ok(restored.get(".reset-row button"));

  // Cancel reset keeps progress; confirming reset returns to Section 1.1
  restored.press("Start lesson over");
  assert.ok(restored.get("#drawer[open]"));
  restored.press("Cancel");
  assert.equal(restored.get("#rh-page").textContent, "8");

  restored.press("Start lesson over");
  restored.press("Start over");
  assert.equal(restored.get("#rh-page").textContent, "1");
  assert.equal(restored.get("#next").disabled, true);
});

test("host port uses four-field legacy payload when pageContext is omitted and blocks navigation while dialog is open", async (t) => {
  const app = openApp(t, { hosted: true });
  const { window, get } = app;
  const { port1, port2 } = new MessageChannel();
  t.after(() => {
    port1.close();
    port2.close();
  });

  const updates = [];
  port2.postMessage = (msg) => updates.push(structuredClone(msg));

  window.dispatchEvent(
    new window.MessageEvent("message", {
      source: window.parent,
      data: { type: "teachpad:start", checkpoint: "" },
      ports: [port2],
    }),
  );

  assert.equal(get("#standalone-nav").hidden, true);
  const first = updates.at(-1);
  assert.deepEqual(Object.keys(first).sort(), [
    "checkpoint",
    "next",
    "place",
    "previous",
  ]);
  assert.equal(first.previous, false);
  assert.equal(first.next, false);

  // Solve page 1
  answerQuiz(get(".callout.quiz"), [0, 2, 3]);
  const solved = updates.at(-1);
  assert.equal(solved.next, true);
  assert.equal("page" in solved, false);

  // Open Contents modal: host "next" must not bypass an open dialog
  app.press("Contents");
  assert.ok(get("#drawer[open]"));
  const countBefore = updates.length;
  port2.onmessage(new window.MessageEvent("message", { data: "next" }));
  assert.equal(updates.length, countBefore);
  app.press("Close");

  port2.onmessage(new window.MessageEvent("message", { data: "next" }));
  assert.equal(updates.at(-1).place, "1.2 · How Voices Move");
  assert.equal(updates.at(-1).previous, true);
});

test("expert review unlocks all sections, leaves student storage untouched and omits quiz answer keys from pageContext", (t) => {
  const app = openApp(t, { hosted: true, saved: "untouched-student-state" });
  const { window, get, getAll, press } = app;
  const { port1, port2 } = new MessageChannel();
  t.after(() => {
    port1.close();
    port2.close();
  });

  const updates = [];
  port2.postMessage = (msg) => updates.push(structuredClone(msg));
  const go = (dir) =>
    port2.onmessage(new window.MessageEvent("message", { data: dir }));

  window.dispatchEvent(
    new window.MessageEvent("message", {
      source: window.parent,
      data: {
        type: "teachpad:start",
        checkpoint: "untouched-student-state",
        review: true,
        pageContext: true,
      },
      ports: [port2],
    }),
  );

  press("Contents");
  const stops = getAll(".toc-stop");
  assert.equal(stops.length, pages.length);
  assert.ok(stops.every((b) => !b.disabled));
  press("Close");

  const seenIds = new Set();
  const seenTitles = new Set();

  for (let i = 0; i < pages.length; i++) {
    const latest = updates.at(-1);
    assert.equal(latest.checkpoint, "");
    assert.equal(latest.previous, i > 0);
    assert.equal(latest.next, i < pages.length - 1);
    checkPageContext(latest.page);
    assert.equal(latest.page.number, i + 1);
    assert.ok(!seenIds.has(latest.page.id));
    assert.ok(!seenTitles.has(latest.page.title));
    seenIds.add(latest.page.id);
    seenTitles.add(latest.page.title);

    // Ensure prewritten quiz feedback never leaks into tutor context
    for (const block of pages[i].blocks) {
      if (block.kind !== "pop_quiz") continue;
      for (const opt of block.options) {
        if (opt.feedback) {
          assert.ok(
            !latest.page.user.includes(opt.feedback),
            `Feedback leaked on ${latest.page.id}`,
          );
          assert.ok(
            !latest.page.system.includes(opt.feedback),
            `Feedback leaked in system on ${latest.page.id}`,
          );
        }
      }
    }

    if (i < pages.length - 1) go("next");
  }

  for (let i = pages.length - 1; i > 0; i--) {
    go("previous");
    assert.equal(updates.at(-1).page.number, i);
  }
  assert.equal(app.savedState(), "untouched-student-state");
});
