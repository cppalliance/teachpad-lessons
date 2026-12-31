import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { buildSync } from "esbuild";
import { zipSync } from "fflate";

const limit = 64 * 1024 * 1024;
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const lessons = [];
mkdirSync("dist", { recursive: true });

// Date the files that built this archive. A fresh checkout, unrelated lesson
// or change to catalog metadata should not make every lesson look new.
function updatedAt(inputs) {
  const git = (...args) =>
    spawnSync("git", [...args, "--", ...inputs], { encoding: "utf8" });
  const revision = git("log", "-1", "--format=%cI");
  const date = revision.stdout?.trim();
  if (date && git("status", "--porcelain").stdout === "")
    return new Date(date).toISOString().slice(0, 19) + "Z";
  // Source downloads and local edits have no commit for these exact bytes.
  const latest = Math.max(...inputs.map((path) => statSync(path).mtimeMs));
  return new Date(latest).toISOString().slice(0, 19) + "Z";
}

const order = existsSync("lessons/order.json") ? json("lessons/order.json") : [];
const rank = (name) => {
  const index = order.indexOf(name);
  return index === -1 ? order.length : index;
};
const folders = readdirSync("lessons")
  .filter((name) => existsSync(join("lessons", name, "manifest.json")))
  .sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0));

for (const name of folders) {
  const source = join("lessons", name);
  assert.match(name, /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/);
  const manifest = json(join(source, "manifest.json"));
  const { id, title, summary, author, estimatedMinutes, level, style, accent } = manifest;
  for (const text of [id, title, summary, author, level])
    assert(typeof text === "string" && text.trim(), `Incomplete card in ${name}`);
  assert(!lessons.some((lesson) => lesson.id === id), `Duplicate ID ${id}`);
  assert(Number.isSafeInteger(estimatedMinutes) && estimatedMinutes > 0);
  assert(["serif", "sans", "mono"].includes(style), `Invalid style in ${name}`);
  assert.match(accent, /^#[0-9a-fA-F]{6}$/);

  // Only the web and tutor folders are public. A photo catalog is an
  // explicit inventory, so unreviewed shots never enter a release.
  const files = new Map();
  const include = (path) => files.set(path, readFileSync(join(source, path)));
  include("manifest.json");
  include("plan.json");
  const catalog = join(source, "catalog.json");
  function collect(folder) {
    if (folder === "web/images" && existsSync(catalog)) {
      for (const key of Object.keys(json(catalog)).sort()) {
        assert.match(key, /^[a-zA-Z0-9_-]+$/);
        include(`web/images/${key}.jpg`);
      }
      return;
    }
    for (const entry of readdirSync(join(source, folder), { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const path = folder + "/" + entry.name;
      if (entry.isDirectory()) collect(path);
      else if (entry.isFile() && !/\.(ts|tsx|map)$/i.test(path)) include(path);
    }
  }
  collect("web");
  if (existsSync(join(source, "tutor"))) collect("tutor");
  const inputs = [...files.keys()].map((key) => `lessons/${name}/${key}`);
  const entry = join(source, "lesson.ts");
  if (existsSync(entry)) {
    const result = buildSync({
      entryPoints: [entry],
      bundle: true,
      format: "iife",
      target: "es2022",
      metafile: true,
      write: false,
    });
    inputs.push(...Object.keys(result.metafile.inputs));
    files.set("web/lesson.js", result.outputFiles[0].contents);
  }
  for (const path of [manifest.entry, manifest.plan, manifest.cover])
    assert(files.has(path), `Missing ${path} in ${name}`);
  assert.match(manifest.cover, /\.jpg$/i);
  const coverBytes = files.get(manifest.cover);
  const coverSha256 = hash(coverBytes);
  const cover = `${name}-${coverSha256}.jpg`;

  const entries = Object.create(null);
  let total = 0;
  for (const key of [...files.keys()].sort()) {
    const bytes = files.get(key);
    total += bytes.length;
    assert(total <= limit, `${name} expands past 64 MiB`);
    const preview = join("target", "lessons", name, key);
    mkdirSync(dirname(preview), { recursive: true });
    writeFileSync(preview, bytes);
    entries[key] = key.endsWith(".jpg") ? [bytes, { level: 0 }] : bytes;
  }
  // The ZIP records local time. Use fixed calendar fields on every machine.
  const zip = zipSync(entries, { mtime: new Date(2000, 0, 1) });
  assert(zip.length <= limit, `${name} archive exceeds 64 MiB`);
  const sha256 = hash(zip);
  const sha1 = createHash("sha1").update(zip).digest("hex");
  const archive = `${name}-${sha256}.teachpad`;
  writeFileSync(join("dist", archive), zip);
  writeFileSync(join("dist", cover), coverBytes);
  lessons.push({
    id, title, summary, author, estimatedMinutes, level, style, accent,
    cover, coverSha256, archive, sha1, sha256, bytes: zip.length,
    updatedAt: updatedAt(inputs),
  });
  console.log(`dist/${archive} (${files.size} files)`);
}

assert(lessons.length, "No lesson manifests found");
writeFileSync("dist/manifest.json", JSON.stringify({ lessons }, null, 2) + "\n");
