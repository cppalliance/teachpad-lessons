import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { JSDOM } from "jsdom";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInContext } from "node:vm";

const { outputFiles } = buildSync({
  entryPoints: [fileURLToPath(new URL("investigation.ts", import.meta.url))],
  bundle: true,
  write: false,
  globalName: "fieldCase",
  format: "iife",
  target: "es2022",
});
const item = {
  title: "Beside the stream",
  task: "Pin two groups and explain an isolated mark.",
  clue: "Compare the smaller impressions.",
  photo: {
    file: "test.jpg",
    frame: [2, 2, 3],
    alt: "A snowy bank with several marks.",
  },
  options: [
    { label: "Visitor", portrait: { file: "guest.jpg", alt: "Portrait." } },
    { label: "Unknown" },
    { label: "Another" },
  ],
  reasons: ["Close together", "Staggered", "No rim"],
  targets: [
    {
      label: "Unknown",
      reason: "No rim",
      areas: [[25, 75, 9, 8]],
      explain: "No rim survives in the isolated mark.",
    },
    {
      label: "Visitor",
      reason: "Staggered",
      areas: [
        [25, 25, 10, 8],
        [75, 25, 10, 8],
      ],
      explain: "Small impressions line up on both sides.",
    },
  ],
  decoys: [[75, 75, 8, 9]],
};
const solution = [
  { x: 75, y: 25, label: "Visitor", reason: "Staggered" },
  { x: 25, y: 75, label: "Unknown", reason: "No rim" },
  { x: 25, y: 25, label: "Visitor", reason: "Staggered" },
];

function open(t, draft = []) {
  const dom = new JSDOM("<!doctype html><html lang='en'><body></body></html>", {
    runScripts: "outside-only",
  });
  t.after(() => dom.window.close());
  const { window } = dom;
  runInContext(outputFiles[0].text, dom.getInternalVMContext());
  const api = window.fieldCase;
  const changes = [];
  const sheet = api.worksheet(item, draft, (pins) =>
    changes.push(structuredClone(pins)),
  );
  window.document.body.append(sheet);
  const one = (selector) => sheet.querySelector(selector);
  const all = (selector) => Array.from(sheet.querySelectorAll(selector));
  const named = (text) => {
    const button = all("button").find((button) => button.textContent === text);
    assert.ok(button && !button.disabled && !button.hidden, text);
    return button;
  };
  const select = (text) => {
    one("select").value = text;
    one("select").dispatchEvent(new window.Event("change", { bubbles: true }));
  };
  const send = (el, type, params = {}) =>
    el.dispatchEvent(
      new window.MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        ...params,
      }),
    );
  const click = (x, y) =>
    send(one(".case-map"), "click", { clientX: x, clientY: y, detail: 1 });
  const key = (el, key) =>
    el.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
      }),
    );
  const photo = one(".case-stage > .photo");
  photo.getBoundingClientRect = () => ({
    left: 10,
    top: 20,
    width: 400,
    height: 200,
  });
  return {
    api,
    window,
    sheet,
    one,
    all,
    named,
    select,
    send,
    click,
    key,
    photo,
    changes,
  };
}

test("the same evidence grades alike in any order, for each target independently", (t) => {
  const { api } = open(t);
  for (const response of [solution, solution.toReversed()]) {
    assert.ok(api.ready(item, response));
    assert.deepEqual(Array.from(api.grade(item, response)), [true, true]);
  }
  for (const change of [
    { x: 25, y: 25 },
    { x: 75, y: 75 },
    { label: "Another" },
    { reason: "Close together" },
  ]) {
    const draft = solution.with(0, { ...solution[0], ...change });
    assert.ok(api.ready(item, draft));
    assert.deepEqual(Array.from(api.grade(item, draft)), [true, false]);
  }
  for (const draft of [
    solution.slice(0, 2),
    solution.concat(solution[0]),
    ...[
      { reason: "" },
      { label: "" },
      { reason: "unlisted" },
      { label: "unlisted" },
      { x: -1 },
      { y: 101 },
      { y: NaN },
    ].map((update) => solution.with(0, { ...solution[0], ...update })),
  ]) {
    assert.equal(api.ready(item, draft), false);
    assert.equal(api.grade(item, draft).every(Boolean), false);
  }
});

test("one pin cannot fulfill two overlapping anchors", (t) => {
  const { api } = open(t);
  const overlap = {
    ...item,
    targets: [
      {
        ...item.targets[1],
        areas: [
          [20, 25, 10, 10],
          [30, 25, 10, 10],
        ],
      },
    ],
  };
  const points = (x1, x2) => [x1, x2].map((x) => ({ ...solution[0], x }));
  assert.ok(api.grade(overlap, points(20, 30))[0]);
  assert.equal(api.grade(overlap, points(21, 22))[0], false);
  assert.equal(api.grade(overlap, points(25, 26))[0], false);
});

test("pin-first, link another, visitor-first and later changes never mutate prior pins", (t) => {
  const { changes, named, select, click, api, sheet, one } = open(t);
  assert.ok(!sheet.textContent.includes(item.targets[0].explain));
  click(310, 70);
  assert.deepEqual(changes.at(-1), [{ x: 75, y: 25, label: "", reason: "" }]);
  named("Visitor").click();
  select("Staggered");
  named("Link another pin").click();
  click(110, 70);
  assert.deepEqual(changes.at(-1), [solution[0], solution[2]]);
  select("Close together");
  assert.equal(changes.at(-1)[0].reason, "Staggered");
  named("Undo").click();
  named("Unknown").click();
  click(110, 170);
  select("No rim");
  assert.ok(api.grade(item, changes.at(-1)).every(Boolean));
  assert.ok(!sheet.textContent.includes(item.targets[1].explain));
  assert.equal(one(".case-book .photo img").style.left, "-100%");
});

test("three taps first, then finish each pin without changing the others", (t) => {
  const { click, one, named, select, changes, api, sheet } = open(t);
  const guide = () => one(".case-guide").textContent;
  assert.ok(sheet.firstElementChild.classList.contains("case-guide"));
  assert.match(guide(), /0 of 3 pins placed/);
  assert.match(guide(), /Tap once for each print or group/);
  assert.match(guide(), /visitor and evidence for each pin/);
  click(310, 70);
  assert.match(guide(), /pin 1 below the photo/);
  click(110, 170);
  assert.match(guide(), /next spot for pin 3/);
  click(110, 70);
  assert.match(guide(), /3 of 3 pins placed · 0 complete/);
  assert.doesNotMatch(guide(), /next spot/);
  named("Visitor").click();
  assert.match(guide(), /Choose evidence for pin 3/);
  select("Staggered");
  assert.match(guide(), /Select pin 1/);
  named("Finish pin 1").click();
  named("Use pin 3’s answers").click();
  assert.match(guide(), /Select pin 2/);
  assert.deepEqual(changes.at(-1)[0], solution[0]);
  assert.deepEqual(changes.at(-1)[2], solution[2]);
  named("Undo").click();
  assert.equal(changes.at(-1)[0].reason, "");
  named("Pin 1").click();
  named("Use pin 3’s answers").click();
  named("Pin 2").click();
  named("Unknown").click();
  select("No rim");
  assert.deepEqual(changes.at(-1), solution);
  assert.ok(api.ready(item, changes.at(-1)));
  assert.match(guide(), /3 of 3 pins placed · 3 complete/);
  assert.match(guide(), /Check evidence/);
  assert.equal(one(".case-finding"), null);
});

test("restoring an unfinished or overfilled sheet shows the next action", (t) => {
  const extra = { x: 75, y: 75, label: "", reason: "" };
  const { one, named, changes } = open(t, [...solution, extra]);
  assert.match(one(".case-guide").textContent, /Too many pins.*Remove/);
  named("Remove").click();
  assert.deepEqual(changes.at(-1), solution);
  assert.match(one(".case-guide").textContent, /Check evidence/);
  const missing = open(t, solution.with(1, { ...solution[1], reason: "" }));
  assert.match(missing.one(".case-guide").textContent, /Choose evidence for pin 2/);
  missing.named("Move").click();
  assert.match(missing.one(".case-guide").textContent, /new spot for pin 2/);
});

test("keyboard crop choices include the distractor, and Escape cancels a proposed move", (t) => {
  const { changes, one, all, named, key, window } = open(t, solution);
  const map = one(".case-map");
  map.click();
  assert.ok(one("details").open);
  const regions = all(".case-region");
  assert.equal(regions.length, 4);
  assert.equal(window.document.activeElement, regions[0]);
  key(regions[0], "ArrowLeft");
  assert.equal(window.document.activeElement, regions[3]);
  regions[3].click();
  assert.equal(changes.at(-1).length, 4);
  named("Remove").click();
  assert.deepEqual(changes.at(-1), solution);
  all(".case-entry")[0].click();
  named("Move").click();
  key(map, "Escape");
  assert.equal(changes.length, 2);
  assert.deepEqual(changes.at(-1), solution);
  assert.ok(!one("details").open);
  named("Clear").click();
  assert.deepEqual(changes.at(-1), []);
  named("Undo").click();
  assert.deepEqual(changes.at(-1), solution);
});

test("repeated taps leave one removable spare pin and Undo restores the answer", (t) => {
  const { changes, click, named, one } = open(t, solution);
  click(310, 170);
  for (let i = 0; i < 35; i++) click(20 + i * 10, 120);
  assert.equal(changes.length, 1);
  assert.equal(changes[0].length, solution.length + 1);
  assert.match(one(".case-status").textContent, /Too many pins/);
  named("Undo").click();
  assert.deepEqual(changes.at(-1), solution);
});

test("zoom and scroll use the visible exposure rectangle, and editing a restored draft preserves the caller's snapshot", (t) => {
  const saved = structuredClone(solution);
  const { changes, named, all, click, photo } = open(t, saved);
  all(".case-entry")[0].click();
  named("Move").click();
  named("Zoom 2×").click();
  photo.getBoundingClientRect = () => ({
    left: -200,
    top: -35,
    width: 800,
    height: 400,
  });
  click(200, 265);
  assert.deepEqual(changes.at(-1)[0], { ...solution[0], x: 50, y: 75 });
  assert.deepEqual(saved, solution);
  named("Undo").click();
  assert.deepEqual(changes.at(-1), solution);
});

test("dragging a local portrait creates a draft at drop only, and outside or external drops do nothing", (t) => {
  const { one, named, changes, send } = open(t);
  const stage = one(".case-stage");
  const guest = named("Visitor");
  const spot = { clientX: 110, clientY: 70 };
  send(stage, "drop", spot);
  send(guest, "dragstart");
  send(stage, "drop", { clientX: 0, clientY: 0 });
  send(guest, "dragend");
  assert.equal(changes.length, 0);
  send(guest, "dragstart");
  send(stage, "drop", spot);
  send(guest, "dragend");
  assert.deepEqual(changes, [[{ ...solution[2], reason: "" }]]);
});

test("only the report reveals the explanations, and a crop locates the student's own pin", (t) => {
  const { api } = open(t);
  const report = api.evidence(item, solution);
  const entry = report.querySelector(".case-entry");
  assert.match(entry.textContent, /Staggered/);
  assert.ok(report.textContent.includes(item.targets[0].explain));
  const source = report.querySelector(".case-source");
  assert.ok(source.hidden);
  entry.click();
  assert.equal(source.hidden, false);
  assert.equal(source.querySelector(".case-mark").style.left, "75%");
  entry.click();
  assert.ok(source.hidden);
});
