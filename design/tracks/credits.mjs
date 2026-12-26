// Run with Node after packaging the photos, before bundling the lesson.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const notes = new URL("./", import.meta.url);
const lesson = new URL("../../lessons/secret-life-of-tracks/", notes);
const read = (url) => readFileSync(url, "utf8").replace(/^\uFEFF/, "");

function rightsUrl(usage, source) {
  const cc = /^(?:Public domain in the US and )?CC (BY|BY-SA) ([234]\.0)$/.exec(
    usage,
  );
  if (cc)
    return `https://creativecommons.org/licenses/${cc[1].toLowerCase()}/${cc[2]}/`;
  if (usage === "CC0 1.0")
    return "https://creativecommons.org/publicdomain/zero/1.0/";
  if (usage === "Free use per Atlas FAQ")
    return "https://www.fws.gov/lab/featheratlas/faq.html";
  if (usage === "Presumed US public domain under NPS policy")
    return "https://www.nps.gov/aboutus/disclaimer.htm?mobile-app=true&theme=wiki";
  // For public-domain works the individual source record carries the statement.
  if (
    /^Public domain( in the US( \([A-Z]+\))?| worldwide by author)?$/i.test(
      usage,
    )
  )
    return source;
  throw new Error(`Unknown rights statement "${usage}" on ${source}`);
}

const sources = new Map();
for (const file of readdirSync(notes)
  .filter((name) => name.endsWith("-sources.md"))
  .sort()) {
  for (const row of read(new URL(file, notes)).split(/\r?\n/)) {
    if (!/^\|\s*[WBDFS]-/.test(row)) continue;
    // Only copy the public fields. Leave the review notes and grading criteria here.
    const [, reference, source, , creator, usage] = row
      .split("|")
      .map((cell) => cell.trim());
    if (sources.has(reference))
      throw new Error(`Duplicate source ${reference} in ${file}`);
    if (!creator || !usage || new URL(source).protocol !== "https:")
      throw new Error(`Invalid credit for ${reference} in ${file}`);
    sources.set(reference, { creator, source, usage });
  }
}

// The build ships exactly the catalog. An old receipt or a spare file must
// never add an unpublished photograph to the credits.
const catalog = JSON.parse(read(new URL("catalog.json", lesson)));
const credits = {};
for (const id of Object.keys(catalog).sort()) {
  if (!/^[wbdfs]\d{2,3}$/.test(id))
    throw new Error(`Unexpected photo ID ${id}`);
  const receipt = JSON.parse(read(new URL(`production/${id}.json`, notes)));
  if (
    receipt.id !== id ||
    receipt.file !== `web/images/${id}.jpg` ||
    receipt.credit !== catalog[id].credit
  )
    throw new Error(`Receipt does not match the catalog for ${id}`);
  const bytes = readFileSync(new URL(receipt.file, lesson));
  const hash = createHash("sha256").update(bytes).digest("hex");
  if (hash !== receipt.jpegSha256.toLowerCase())
    throw new Error(`JPEG changed since the receipt for ${id}`);
  if (receipt.credit === "Photographic reconstruction") continue;
  const record = sources.get(receipt.reference);
  if (!record) throw new Error(`No source for ${id} (${receipt.reference})`);
  if (receipt.credit !== `${record.creator} · ${record.usage}`)
    throw new Error(`Source and packaged credit disagree for ${id}`);
  credits[id] = { ...record, terms: rightsUrl(record.usage, record.source) };
}

writeFileSync(
  new URL("credits.json", lesson),
  JSON.stringify(credits, null, 2) + "\n",
);
console.log(`Recorded ${Object.keys(credits).length} photograph credits.`);
