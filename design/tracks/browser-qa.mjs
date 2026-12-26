// From the repository root after npm run build
// node design/tracks/browser-qa.mjs [--screenshots]
// Walk every built chapter in a fresh headless browser. Set CHROME_PATH for a custom Chromium executable.
// Use one clue, then complete the alternate exam independently at each viewport.
// The report and any PNGs go to target/tracks-qa. A failed click, missing image or overflow fails the run.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { buildSync } from "esbuild";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const repo = new URL("../../", import.meta.url);
const web = new URL(
  "target/lessons/secret-life-of-tracks/web/index.html",
  repo,
);
const output = fileURLToPath(new URL("target/tracks-qa/", repo));
const capture = process.argv.includes("--screenshots");
const executable = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
assert(executable, "Set CHROME_PATH to a Chrome, Edge or Chromium executable.");
assert(existsSync(web), "Run npm run build first.");
const manifest = JSON.parse(
  readFileSync(new URL("../manifest.json", web), "utf8"),
);
const storageKey = manifest.id + "/revision-" + manifest.revision;
mkdirSync(output, { recursive: true });

// Use the same test oracle as the lesson walkthrough. The actual UI comes from the standalone build.
const bundle = buildSync({
  stdin: {
    contents:
      'export {walks} from "./walks"; export {itinerary} from "./notebook"; export {drawHunt} from "./draw";',
    resolveDir: fileURLToPath(new URL("lessons/secret-life-of-tracks/", repo)),
  },
  bundle: true,
  write: false,
  globalName: "guide",
  format: "iife",
});
const { walks, itinerary, drawHunt } = runInNewContext(
  bundle.outputFiles[0].text + "; guide",
);
assert(walks.length, "No walks in walks.ts");

// A private debugging pipe limits this run to the browser instance we start.
function protocol(browser) {
  const pending = new Map();
  let serial = 0;
  let buffer = "";
  function fail(error) {
    for (const request of pending.values()) request.reject(error);
    pending.clear();
  }
  browser.on("error", fail);
  browser.once("exit", (code) =>
    fail(new Error("Browser exited with code " + code)),
  );
  const input = browser.stdio[3];
  const output = browser.stdio[4];
  input.on("error", fail);
  output.on("error", fail);
  output.setEncoding("utf8");
  output.on("data", (chunk) => {
    const messages = (buffer + chunk).split("\0");
    buffer = messages.pop();
    for (const raw of messages) {
      const message = JSON.parse(raw);
      const request = pending.get(message.id);
      if (!request) continue;
      pending.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    }
  });
  return (method, params = {}, sessionId) => {
    const id = ++serial;
    const timeout = setTimeout(() => {
      pending.get(id)?.reject(new Error(method + " timed out"));
      pending.delete(id);
    }, 15000);
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      input.write(JSON.stringify({ id, method, params, sessionId }) + "\0");
    }).finally(() => clearTimeout(timeout));
  };
}

const measurements = [];
async function walkthrough(send, width, height) {
  const { targetId } = await send("Target.createTarget", {
    url: "about:blank",
  });
  const { sessionId } = await send("Target.attachToTarget", {
    targetId,
    flatten: true,
  });
  const command = (method, params) => send(method, params, sessionId);
  async function page(fn, ...args) {
    const { result, exceptionDetails } = await command("Runtime.evaluate", {
      expression: "(" + fn.toString() + ")(..." + JSON.stringify(args) + ")",
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails)
      throw new Error(
        exceptionDetails.exception?.description ?? exceptionDetails.text,
      );
    return result.value;
  }
  async function screenshot(name) {
    const { data } = await command("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
    });
    writeFileSync(
      join(output, width + "-" + name + ".png"),
      Buffer.from(data, "base64"),
    );
  }
  async function click(selector, label, index = 0, x = 50, y = 50) {
    const point = await page(
      (selector, label, index, x, y) => {
        const control = [...document.querySelectorAll(selector)].filter(
          (b) => !label || b.textContent.trim() === label,
        )[index];
        if (!control || control.disabled)
          throw new Error("Missing or disabled " + (label || selector));
        control.scrollIntoView({
          block: "center",
          inline: "nearest",
          behavior: "instant",
        });
        const rect = control.getBoundingClientRect();
        const point = {
          x: rect.left + (rect.width * x) / 100,
          y: rect.top + (rect.height * y) / 100,
        };
        if (!control.contains(document.elementFromPoint(point.x, point.y)))
          throw new Error("Unreachable " + (label || selector));
        return point;
      },
      selector,
      label,
      index,
      x,
      y,
    );
    for (const type of ["mousePressed", "mouseReleased"])
      await command("Input.dispatchMouseEvent", {
        type,
        ...point,
        button: "left",
        clickCount: 1,
      });
  }
  const press = (label) => click("button", label);
  const state = () =>
    page((key) => JSON.parse(sessionStorage.getItem(key)), storageKey);
  async function checkZoom(name, worksheet) {
    if (!worksheet) await press("Enlarge");
    const selector = worksheet ? ".case-viewport" : ".magnify[open] .zoom-view";
    const zoom = (label) => click(worksheet ? ".case-tools button" : ".magnify[open] button", label);
    const measure = () =>
      page((selector) => {
        const view = document.querySelector(selector);
        const frame = view.getBoundingClientRect();
        const photo = view.querySelector(".photo").getBoundingClientRect();
        return {
          width: photo.width,
          x: (frame.x + view.clientWidth / 2 - photo.x) / photo.width,
          y: (frame.y + view.clientHeight / 2 - photo.y) / photo.height,
          overflow: Math.max(view.scrollWidth - view.clientWidth, view.scrollHeight - view.clientHeight),
        };
      }, selector);
    function centered(actual, expected = { x: 0.5, y: 0.5 }) {
      for (const axis of ["x", "y"])
        assert(Math.abs(actual[axis] - expected[axis]) < 0.008,
          `${name} zoom shifted ${axis} from ${expected[axis]} to ${actual[axis]}`);
    }
    const fit = await measure();
    centered(fit);
    assert(fit.overflow <= 1, name + " does not fit initially");
    await zoom(worksheet ? "Zoom 2×" : "Zoom in");
    const enlarged = await measure();
    centered(enlarged);
    assert(enlarged.width > fit.width * 1.8, name + " did not zoom");
    if (worksheet) {
      await page((selector) => {
        const view = document.querySelector(selector);
        view.scrollLeft = (view.scrollWidth - view.clientWidth) * 0.75;
        view.scrollTop = (view.scrollHeight - view.clientHeight) * 0.25;
      }, selector);
      const panned = await measure();
      await zoom("Zoom 3×");
      centered(await measure(), panned);
    }
    await zoom("Fit photo");
    const reset = await measure();
    centered(reset);
    assert(reset.overflow <= 1, name + " did not return to fit");
    if (!worksheet) await zoom("Close");
  }
  async function inspect(step, shot = false) {
    const row = await page(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter((img) => img.getClientRects().length)
          .map((img) => img.decode()),
      );
      const root = document.documentElement;
      const overflow = root.scrollWidth - root.clientWidth;
      const clipped = [...document.querySelectorAll("button,select,a,h1,h2,p")]
        .filter((el) => {
          if (!el.getClientRects().length || el.closest("dialog:not([open])"))
            return false;
          const rect = el.getBoundingClientRect();
          return rect.left < -1 || rect.right > root.clientWidth + 1;
        })
        .map((el) => el.id || el.className || el.tagName);
      return {
        page: document.querySelector("#count").textContent,
        viewport: innerWidth,
        available: root.clientWidth,
        overflow,
        clipped,
        height: root.scrollHeight,
      };
    });
    measurements.push({ width, step, ...row });
    if (capture && shot) await screenshot(step);
    assert.equal(row.viewport, width);
    assert.equal(row.overflow, 0, "Horizontal overflow on " + step);
    assert.deepEqual(row.clipped, [], "Off-screen controls or text on " + step);
  }
  async function answer(target) {
    await click(".case-visitor", target.label);
    const count = await page((reason) => {
      const select = document.querySelector(".case-reason");
      select.focus();
      return [...select.options].findIndex((o) => o.value === reason);
    }, target.reason);
    assert(count > 0, "Missing observation");
    for (let i = 0; i < count; i++) {
      for (const type of ["keyDown", "keyUp"])
        await command("Input.dispatchKeyEvent", {
          type,
          key: "ArrowDown",
          code: "ArrowDown",
          windowsVirtualKeyCode: 40,
        });
    }
    assert.equal(
      await page(() => document.querySelector(".case-reason").value),
      target.reason,
    );
  }
  async function pin(item) {
    const total = item.targets.flatMap((target) => target.areas).length;
    const guide = () => page(() => {
      const box = document.querySelector(".case-guide");
      const photo = document.querySelector(".case-viewport");
      if (box.getBoundingClientRect().bottom > photo.getBoundingClientRect().top)
        throw new Error("Pin instructions must appear above the photo");
      return box.innerText;
    });
    assert((await guide()).includes(`0 of ${total} pin`), item.title);
    if (item.title === "Connect the steps") {
      const pair = item.targets[0];
      await inspect("connect-start", true);
      for (const [x, y] of pair.areas) await click(".case-map", null, 0, x, y);
      assert.match(await guide(), /2 of 2 pins placed · 0 complete/);
      await inspect("connect-placed", true);
      await answer(pair);
      await press("Finish pin 1");
      await press("Use pin 2’s answers");
      assert.match(await guide(), /Check evidence/);
      return;
    }
    for (const target of item.targets)
      for (const [x, y] of target.areas) {
        await click(".case-map", null, 0, x, y);
        await answer(target);
      }
    assert((await guide()).includes(`${total} complete`), item.title);
  }
  async function exam(name, walk, form, assisted) {
    if (assisted) await press("Get a clue · counts as practice");
    const items = walk.exams[form];
    for (const [i, item] of items.entries()) {
      if (i) await press("Next scene");
      await inspect(name + "-scene-" + i);
      await checkZoom(name + "-scene-" + i, true);
      await pin(item);
      await inspect(name + "-marked-" + i, true);
    }
    await press("Submit field exam");
  }
  try {
    await command("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const navigation = await command("Page.navigate", { url: web.href });
    assert(!navigation.errorText, navigation.errorText);
    await page(async () => {
      while (!document.querySelector("#count")?.textContent)
        await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    for (const [chapter, walk] of walks.entries()) {
      const pages = itinerary(walk);
      assert.equal(
        await page(() => document.querySelector("#distance").max),
        pages.length,
        "Chapter length differs from source. Rebuild the lesson.",
      );
      for (const [n, current] of pages.entries()) {
        const { kind } = current;
        const name =
          walk.id + "-" + String(n + 1).padStart(2, "0") + "-" + kind;
        const position = await state();
        assert.equal(position.chapter, chapter, name);
        assert.equal(position.page, n, name);
        await inspect(name, kind === "arrival" || kind === "report");
        if (kind === "arrival" || kind === "portrait")
          await checkZoom(name, false);
        if (current.study?.alternate) {
          await press(current.study.alternate.label);
          await inspect(name + "-other");
        }
        if (["hunt", "practice", "exam"].includes(kind)) {
          assert(await page(() => document.querySelector("#next").disabled));
          await press("I’m ready");
          await inspect(
            name + "-started",
            kind === "hunt" && current.task === 0,
          );
          const journal = (await state()).journals[chapter];
          if (kind === "hunt") {
            const deal = drawHunt(
              walk,
              current.task,
              journal.hunts[current.task].seed,
            );
            for (const [i, photo] of deal.photos.entries())
              if (photo.match) await click(".choose", null, i);
            await press("Check selection");
          } else if (kind === "practice") {
            await pin(
              walk.practice[current.task][journal.practices[current.task].form],
            );
            await inspect(name + "-marked", current.task === 0);
            await press("Check evidence");
          } else {
            const first = journal.exams.at(-1).form;
            await exam(name + "-assisted", walk, first, true);
            await inspect(name + "-assisted-checked");
            assert(
              await page(() => document.querySelector("#next").disabled),
              "A coached first exam should need another reading",
            );
            await press("Open a fresh exam");
            const second = (await state()).journals[chapter].exams.at(-1).form;
            assert.notEqual(first, second, "Repeated the assisted exam");
            await exam(name, walk, second, false);
          }
          await inspect(name + "-checked");
          assert(
            await page(() => !document.querySelector("#next").disabled),
            "Unable to complete " + name,
          );
        }
        if (chapter < walks.length - 1 || n < pages.length - 1)
          await click("#next");
      }
      console.log(width + "px " + walk.biome + " · " + pages.length + " pages");
    }

    // Send real host commands across an iframe boundary after a full student run.
    const count = walks.flatMap(itinerary).length;
    const visited = await page(async () => {
      const frame = document.createElement("iframe");
      frame.src = location.href;
      const loaded = new Promise((resolve) => (frame.onload = resolve));
      document.body.append(frame);
      await loaded;
      const { port1, port2 } = new MessageChannel();
      const ids = new Set();
      try {
        const update = () => new Promise((resolve) => (port1.onmessage = (event) => resolve(event.data)));
        frame.contentWindow.postMessage(
          { type: "teachpad:start", checkpoint: "", review: true, pageContext: true },
          "*",
          [port2],
        );
        while (true) {
          const { page, checkpoint, next } = await update();
          if (checkpoint || page.number !== ids.size + 1 || ids.has(page.id))
            throw new Error("Unexpected review update at " + page.title);
          ids.add(page.id);
          if (!next) return ids.size;
          port1.postMessage("next");
        }
      } finally {
        frame.remove();
        port1.close();
      }
    });
    assert.equal(visited, count);
    console.log(width + "px expert review · " + visited + " pages via MessagePort");
  } catch (error) {
    await screenshot("failure").catch(() => {});
    console.error(width, measurements.at(-1));
    throw error;
  } finally {
    await send("Target.closeTarget", { targetId }).catch(() => {});
  }
}

const profile = mkdtempSync(join(tmpdir(), "teachpad-tracks-"));
const browser = spawn(
  executable,
  [
    "--headless",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--remote-debugging-pipe",
    "--user-data-dir=" + profile,
    "about:blank",
  ],
  { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"], windowsHide: true },
);
const closed = once(browser, "close").catch(() => {});
const send = protocol(browser);
try {
  const { product } = await send("Browser.getVersion");
  console.log(product);
  for (const width of [390, 750]) await walkthrough(send, width, 844);
  console.log(
    measurements.length + " layout checks passed. Report in " + output,
  );
} finally {
  if (browser.exitCode === null && browser.pid)
    await send("Browser.close").catch(() => {});
  const timeout = setTimeout(() => browser.kill(), 3000);
  await closed;
  clearTimeout(timeout);
  rmSync(profile, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 200,
  });
  writeFileSync(
    join(output, "layout.json"),
    JSON.stringify(measurements, null, 2) + "\n",
  );
}
