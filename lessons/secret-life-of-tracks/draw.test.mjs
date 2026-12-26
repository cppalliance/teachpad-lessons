import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const { outputFiles } = buildSync({
  entryPoints: [fileURLToPath(new URL("draw.ts", import.meta.url))],
  write: false,
  bundle: true,
  format: "iife",
  globalName: "draw",
});
const { drawHunt, redraw, deal } = runInNewContext(
  outputFiles[0].text + ";draw",
);
const walk = {
  bank: ["hare", "deer", "squirrel"].map((label) => ({
    label,
    clue: "Look for " + label,
    why: "Matched " + label,
    photos: [0, 1, 2].map((i) => ({ file: label + i })),
  })),
  hunts: ["find", "pair", "odd", "match"],
};

for (const [task, mode] of walk.hunts.entries()) {
  test(mode + " assembles valid varied sets and restores a saved draw", () => {
    const targets = new Set(),
      positions = new Set(),
      questionSet = new Set();
    for (let seed = 1; seed <= 1000; seed++) {
      const round = drawHunt(walk, task, seed);
      assert.deepEqual(drawHunt(walk, task, seed), round);
      assert.equal(new Set(round.photos.map((p) => p.photo.file)).size, 4);
      const winners = round.photos.filter((p) => p.match);
      assert.equal(winners.length, mode === "pair" ? 2 : 1);
      const source = round.clue.slice("Look for ".length);
      if (mode === "match") {
        assert.ok(round.reference.file.startsWith(source));
        assert.ok(
          round.photos.every((p) => p.photo.file !== round.reference.file),
        );
      } else assert.equal(round.reference, undefined);
      for (const card of round.photos)
        assert.equal(
          card.match,
          mode === "odd"
            ? !card.photo.file.startsWith(source)
            : card.photo.file.startsWith(source),
        );
      targets.add(source);
      positions.add(round.photos.map((p) => Number(p.match)).join(""));
      questionSet.add(round.photos.map((p) => p.photo.file).join("."));
      const next = drawHunt(walk, task, redraw(walk, task, seed));
      assert.notEqual(next.clue, round.clue);
      assert.ok(
        next.photos.some(
          (p) => !round.photos.some((old) => old.photo === p.photo),
        ),
      );
    }
    assert.equal(targets.size, 3);
    assert.equal(positions.size, mode === "pair" ? 6 : 4);
    assert.ok(questionSet.size > 80);
  });
}

test("the same scene keeps its visitor and feature order on resume", () => {
  const scene = {
    options: ["hare", "deer", "squirrel"],
    reasons: ["tracks", "feather", "fur"],
    targets: [{ label: "deer" }],
  };
  const first = deal(scene, 912);
  assert.deepEqual(first, deal(scene, 912));
  assert.notDeepEqual(first, deal(scene, 89372));
  assert.equal(scene.options[0], "hare");
  assert.equal(first.targets, scene.targets);
});
