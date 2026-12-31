import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { unzipSync } from "fflate";

const json = (bytes) => JSON.parse(Buffer.from(bytes).toString("utf8"));
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

test("each catalog card downloads the complete pack and the exact cover inside it", () => {
  const { lessons } = json(readFileSync("dist/manifest.json"));
  const order = existsSync("lessons/order.json") ? json(readFileSync("lessons/order.json")) : [];
  const rank = (name) => {
    const index = order.indexOf(name);
    return index === -1 ? order.length : index;
  };
  const folders = readdirSync("lessons")
    .filter((name) => existsSync(join("lessons", name, "manifest.json")))
    .sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0));
  assert(lessons.length > 0);
  assert.equal(lessons.length, folders.length);
  for (const [i, name] of folders.entries()) {
    const card = lessons[i];
    const source = join("lessons", name);
    const manifest = json(readFileSync(join(source, "manifest.json")));
    for (const key of ["id", "title", "summary", "author", "level", "estimatedMinutes", "style", "accent"])
      assert.equal(card[key], manifest[key], key);
    for (const filename of [card.archive, card.cover])
      assert.match(filename, /^[a-zA-Z0-9._-]+$/);
    const zip = readFileSync(join("dist", card.archive));
    const cover = readFileSync(join("dist", card.cover));
    assert.equal(zip.length, card.bytes);
    assert.match(card.updatedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    assert.equal(new Date(card.updatedAt).toISOString(), card.updatedAt.replace("Z", ".000Z"));
    assert.match(card.sha1, /^[a-f0-9]{40}$/);
    assert.equal(createHash("sha1").update(zip).digest("hex"), card.sha1);
    assert.equal(hash(zip), card.sha256);
    assert.equal(hash(cover), card.coverSha256);
    assert.equal(card.archive, `${name}-${card.sha256}.teachpad`);
    assert.equal(card.cover, `${name}-${hash(cover)}.jpg`);
    const files = unzipSync(zip);
    assert.deepEqual(json(files["manifest.json"]), manifest);
    assert.deepEqual(Buffer.from(files[manifest.cover]), cover);
    assert(files[manifest.entry].length);
    for (const step of json(files[manifest.plan]).milestones)
      if (step.tutor) assert(files[step.tutor]?.length, step.tutor);
    const paths = Object.keys(files);
    assert(!paths.some((path) => /\.(ts|tsx|map)$/.test(path)));
    if (existsSync(join(source, "lesson.ts"))) {
      const shipped = readFileSync(join("target", "lessons", name, "web/lesson.js"));
      assert.deepEqual(Buffer.from(files["web/lesson.js"]), shipped);
    }
    const catalog = join(source, "catalog.json");
    if (existsSync(catalog)) {
      assert.deepEqual(
        paths.filter((path) => path.startsWith("web/images/")).sort(),
        Object.keys(json(readFileSync(catalog))).map((key) => "web/images/" + key + ".jpg").sort(),
      );
    }
  }
});
