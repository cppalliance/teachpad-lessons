import manifest from "./manifest.json";
import { activeClipId, stopAudio, toggleClip } from "./audio";
import { connect, publish } from "./bridge";
import { buildTutorPage } from "./context";
import { renderInline, renderMarkdown } from "./markdown";
import { buildPages, SKETCH_NOTES, STUDENT_CANTUS } from "./model";
import type { AudioClip, BarItem, LessonPage, PageBlock } from "./model";
import {
  freshNotebook,
  isPagePassed,
  judgePicks,
  restoreNotebook,
  showChoice,
} from "./quiz";
import type { Notebook } from "./quiz";
import { renderScoreSvg } from "./staff";

const SVG_NS = "http://www.w3.org/2000/svg";
const SHORT_OPTION = 12;
const FEWEST_FOR_COLUMNS = 4;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function svgIcon(name: string): SVGSVGElement {
  const root = document.createElementNS(SVG_NS, "svg");
  root.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#i-${name}`);
  root.append(use);
  return root;
}

function find<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  id: string,
): HTMLElementTagNameMap[K] {
  const node = document.getElementById(id);
  if (!node || node.localName !== tag) {
    throw new Error(`Missing <${tag} id="${id}">`);
  }
  return node as HTMLElementTagNameMap[K];
}

const pages = buildPages();
const whereEl = find("span", "where");
const contentsBtn = find("button", "contents-btn");
const progressEl = find("progress", "progress");
const statusEl = find("p", "status");
const pageArticle = find("article", "page");
const rhTitleEl = find("span", "rh-title");
const rhPageEl = find("span", "rh-page");
const chapterNumEl = find("p", "chapter-num");
const chapterTitleEl = find("h1", "chapter-title");
const sectionTitleEl = find("h2", "section-title");
const blocksEl = find("div", "blocks");
const footnotesEl = find("footer", "footnotes");
const standaloneNav = find("nav", "standalone-nav");
const prevBtn = find("button", "prev");
const nextBtn = find("button", "next");
const pageCountEl = find("span", "page-count");
const drawer = find("dialog", "drawer");

let book: Notebook = freshNotebook(manifest.revision);
let review = false;
const listenButtons = new Map<string, { btn: HTMLButtonElement; label: string }>();

function currentPage(): LessonPage {
  const found = pages[book.page];
  if (!found) throw new Error(`Invalid page index ${book.page}`);
  return found;
}

function placeLabel(page: LessonPage): string {
  return `${page.sectionNumber} · ${page.sectionTitle}`;
}

function syncAudioButtons(): void {
  const playing = activeClipId();
  for (const [id, { btn, label }] of listenButtons) {
    const isPlaying = playing === id;
    btn.setAttribute("aria-pressed", isPlaying ? "true" : "false");
    btn.replaceChildren(
      svgIcon(isPlaying ? "stop" : "play"),
      isPlaying ? "Stop" : label,
    );
  }
}

function highlightScoreBar(
  container: ParentNode,
  barIndex: number | undefined,
): void {
  for (const rect of container.querySelectorAll(".score-bar-highlight")) {
    const matches =
      barIndex !== undefined &&
      rect.getAttribute("data-bar") === String(barIndex);
    rect.classList.toggle("active", matches);
  }
}

function renderAudioRow(
  clips: readonly AudioClip[],
  scoreScope?: ParentNode,
): HTMLElement {
  const row = el("div", "audio-row");
  for (const clip of clips) {
    const btn = el("button", "btn listen");
    btn.type = "button";
    btn.setAttribute("aria-pressed", "false");
    btn.append(svgIcon("play"), clip.label);
    listenButtons.set(clip.id, { btn, label: clip.label });
    btn.addEventListener("click", () => {
      toggleClip(clip.id, clip.bars, {
        ...(scoreScope
          ? { onBar: (idx) => highlightScoreBar(scoreScope, idx) }
          : {}),
        onStateChange: syncAudioButtons,
      });
    });
    row.append(btn);
  }
  return row;
}

function renderBarChart(
  figure: string,
  caption: string,
  bars: readonly BarItem[],
): HTMLElement {
  const chart = { width: 460, height: 215, left: 30, right: 430, base: 170, tallest: 140 };
  const drawing = document.createElementNS(SVG_NS, "svg");
  drawing.setAttribute("viewBox", `0 0 ${chart.width} ${chart.height}`);
  drawing.setAttribute("role", "img");
  drawing.setAttribute(
    "aria-label",
    `Bar chart, ${caption}: ${bars.map((b) => `${b.label} ${b.value}`).join(", ")}`,
  );

  const axis = document.createElementNS(SVG_NS, "line");
  axis.setAttribute("class", "chart-axis");
  axis.setAttribute("x1", String(chart.left));
  axis.setAttribute("y1", String(chart.base));
  axis.setAttribute("x2", String(chart.right));
  axis.setAttribute("y2", String(chart.base));
  drawing.append(axis);

  const slot = (chart.right - chart.left) / Math.max(bars.length, 1);
  const top = Math.max(...bars.map((b) => b.value), 1);

  for (const [index, bar] of bars.entries()) {
    const width = Math.round(slot * 0.7 * 10) / 10;
    const x = Math.round((chart.left + slot * index + (slot - width) / 2) * 10) / 10;
    const height = Math.round(((chart.tallest * bar.value) / top) * 10) / 10;
    const y = Math.round((chart.base - height) * 10) / 10;
    const middle = Math.round((x + width / 2) * 10) / 10;

    const rect = document.createElementNS(SVG_NS, "rect");
    rect.setAttribute("class", `bar ${bar.tone}`);
    rect.setAttribute("x", String(x));
    rect.setAttribute("y", String(y));
    rect.setAttribute("width", String(width));
    rect.setAttribute("height", String(height));

    const valLabel = document.createElementNS(SVG_NS, "text");
    valLabel.setAttribute("class", "chart-label");
    valLabel.setAttribute("x", String(middle));
    valLabel.setAttribute("y", String(y - 8));
    valLabel.textContent = String(bar.value);

    const keyLabel = document.createElementNS(SVG_NS, "text");
    keyLabel.setAttribute("class", "chart-label");
    keyLabel.setAttribute("x", String(middle));
    keyLabel.setAttribute("y", String(chart.base + 22));
    keyLabel.textContent = bar.label;

    drawing.append(rect, valLabel, keyLabel);
  }

  const fig = el("figure");
  const cap = el("figcaption");
  const capText = el("span", "fig-text");
  capText.append(renderInline(caption));
  cap.append(el("span", "fig-no", `Figure ${figure}`), capText);
  fig.append(drawing, cap);
  return fig;
}

function renderCallout(
  block: Extract<PageBlock, { kind: "callout" }>,
  clips?: readonly AudioClip[],
): HTMLElement {
  const isDone = block.variant === "section_complete";
  const defaultTitle =
    block.variant === "tip"
      ? "Tip"
      : block.variant === "key_idea"
        ? "Key Idea"
        : block.variant === "remember"
          ? "Remember"
          : "Section complete";
  const box = el("aside", `callout ${isDone ? "ok" : "info"}`);
  const heading = el("p", "callout-title");
  heading.append(
    svgIcon(isDone ? "check" : "info"),
    renderInline(block.title ?? defaultTitle),
  );
  box.append(heading, ...renderMarkdown(block.markdown, true));
  if (clips && clips.length > 0) {
    box.append(renderAudioRow(clips));
  }
  return box;
}

function renderQuiz(
  block: Extract<PageBlock, { kind: "pop_quiz" }>,
): HTMLElement {
  // TeachPad sandboxes lesson frames with `allow-scripts allow-downloads`
  // (no `allow-forms`), which suppresses HTML `<form>` submission before any
  // JS `submit` listener runs. Use a `<div>` with `type="button"` instead.
  const box = el("div", "callout quiz");
  box.append(el("p", "callout-title", "Pop Quiz"));

  const history = book.attempts[block.id] ?? [];
  const shown = showChoice(block.options, block.multiple, history);

  const fieldset = el("fieldset", "choices");
  const legend = el("legend", "q");
  legend.append(renderInline(block.question));
  fieldset.append(legend);
  if (block.multiple) {
    fieldset.append(el("p", "q-note", "Select all that apply."));
  }

  const inputs: HTMLInputElement[] = [];
  const optionsWrap = el("div", "options");
  let isShort = block.options.length >= FEWEST_FOR_COLUMNS;
  let submitBtn: HTMLButtonElement | undefined;

  const syncSubmit = (): void => {
    if (!submitBtn) return;
    submitBtn.disabled = !inputs.some((inp) => inp.checked && !inp.disabled);
  };

  const checkAnswer = (): void => {
    const picks = inputs.flatMap((inp, idx) => (inp.checked ? [idx] : []));
    const currentHistory = book.attempts[block.id] ?? [];
    const judged = judgePicks(
      block.options,
      block.multiple,
      currentHistory,
      picks,
    );
    if (!judged) return;
    book.attempts[block.id] = [...currentHistory, judged];
    const replacement = renderQuiz(block);
    box.replaceWith(replacement);
    saveState();
  };

  for (const [index, option] of block.options.entries()) {
    const optState = shown.options[index] ?? { state: "open", checked: false };
    const input = el("input");
    input.type = block.multiple ? "checkbox" : "radio";
    input.name = block.id;
    input.checked = optState.checked;
    input.disabled = shown.solved || optState.state !== "open";
    input.addEventListener("change", syncSubmit);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        checkAnswer();
      }
    });
    inputs.push(input);

    const prefix = `${String.fromCodePoint(65 + index)}. `;
    const textSpan = el("span", "opt-text", prefix);
    const content = renderInline(option.text);
    isShort &&= (content.textContent ?? "").length <= SHORT_OPTION;
    textSpan.append(content);
    textSpan.normalize();

    const label = el("label", "opt");
    label.append(input, textSpan);
    if (optState.state === "right") {
      label.classList.add("correct");
      label.append(el("span", "tag", "\u2713 Correct"));
    } else if (optState.state === "disabled") {
      label.classList.add("wrong");
      label.append(el("span", "tag", "Not quite"));
    }
    optionsWrap.append(label);
  }

  optionsWrap.classList.toggle("grid", isShort);
  fieldset.append(optionsWrap);
  box.append(fieldset);

  for (const line of shown.feedback) {
    const fb = el("p", shown.solved ? "feedback good" : "feedback");
    fb.append(renderInline(line));
    box.append(fb);
  }
  if (shown.missing) {
    box.append(el("p", "feedback", "There is more to select."));
  }

  if (!shown.solved) {
    const submit = el("button", "btn quiz", "Check answer");
    submit.type = "button";
    submit.addEventListener("click", checkAnswer);
    submitBtn = submit;
    syncSubmit();
    box.append(submit);
  }

  return box;
}

function stripOctave(pitch: string): string {
  return pitch.replace(/\d+$/, "");
}

function renderSketchpad(): HTMLElement {
  const section = el("section", "sketchpad");
  section.append(
    el("h3", "sketchpad-head", "Optional keyboard sketchpad"),
    el(
      "p",
      "sketchpad-note",
      "Writing on paper works great. If you want to hear your eight bars above the cantus firmus, pick notes here and press Listen.",
    ),
  );

  const grid = el("div", "sketch-grid");
  for (const [i, lowPitch] of STUDENT_CANTUS.entries()) {
    const cell = el("div", "sketch-cell");
    const selectId = `sketch-bar-${i + 1}`;
    const label = el("label", "sketch-label", `Bar ${i + 1}`);
    label.htmlFor = selectId;

    const select = el("select", "sketch-select");
    select.id = selectId;
    const emptyOpt = el("option", undefined, "—");
    emptyOpt.value = "";
    select.append(emptyOpt);
    for (const note of SKETCH_NOTES) {
      const opt = el("option", undefined, stripOctave(note));
      opt.value = note;
      select.append(opt);
    }
    select.value = book.sketch[i] ?? "";
    select.addEventListener("change", () => {
      stopAudio();
      book.sketch[i] = select.value;
      updatePlayBtn();
      saveState();
    });

    const cantus = el(
      "span",
      "sketch-cantus",
      `Lower: ${stripOctave(lowPitch)}`,
    );
    cell.append(label, select, cantus);
    grid.append(cell);
  }
  section.append(grid);

  const row = el("div", "audio-row");
  const playBtn = el("button", "btn listen");
  playBtn.type = "button";
  const playId = "sketch-play";
  const playLabel = "Play my eight bars";
  listenButtons.set(playId, { btn: playBtn, label: playLabel });

  function updatePlayBtn(): void {
    const hasAny = book.sketch.some((n) => n !== "");
    playBtn.disabled = !hasAny;
  }

  playBtn.addEventListener("click", () => {
    const bars = STUDENT_CANTUS.map((low, idx) => {
      const up = book.sketch[idx] ?? "";
      return up !== "" ? { lower: low, upper: up } : { lower: low };
    });
    toggleClip(playId, bars, { onStateChange: syncAudioButtons });
  });

  const clearBtn = el("button", "btn listen", "Clear sketch");
  clearBtn.type = "button";
  clearBtn.addEventListener("click", () => {
    stopAudio();
    book.sketch = STUDENT_CANTUS.map(() => "");
    section.replaceWith(renderSketchpad());
    syncAudioButtons();
    saveState();
  });

  updatePlayBtn();
  syncAudioButtons();
  row.append(playBtn, clearBtn);
  section.append(row);
  return section;
}

function renderSketchSummary(): HTMLElement | undefined {
  if (!book.sketch.some((n) => n !== "")) return undefined;
  const box = el("aside", "callout info");
  const title = el("p", "callout-title");
  title.append(svgIcon("info"), "Your sketch from Section 2.4");
  box.append(title);

  const wrap = el("div", "table-scroll");
  const table = el("table", "data");
  const thead = el("thead");
  const headRow = el("tr");
  headRow.append(el("th", undefined, "Voice"));
  for (let i = 1; i <= STUDENT_CANTUS.length; i++) {
    const th = el("th", undefined, String(i));
    th.scope = "col";
    headRow.append(th);
  }
  thead.append(headRow);

  const tbody = el("tbody");
  const upperRow = el("tr");
  upperRow.append(el("td", undefined, "Yours"));
  for (const note of book.sketch) {
    upperRow.append(el("td", undefined, note ? stripOctave(note) : "?"));
  }
  const lowerRow = el("tr");
  lowerRow.append(el("td", undefined, "Lower"));
  for (const low of STUDENT_CANTUS) {
    lowerRow.append(el("td", undefined, stripOctave(low)));
  }
  tbody.append(upperRow, lowerRow);
  table.append(thead, tbody);
  wrap.append(table);
  box.append(wrap);

  const clip: AudioClip = {
    id: "sketch-summary-play",
    label: "Play my sketch",
    bars: STUDENT_CANTUS.map((low, idx) => {
      const up = book.sketch[idx] ?? "";
      return up !== "" ? { lower: low, upper: up } : { lower: low };
    }),
  };
  box.append(renderAudioRow([clip]));
  return box;
}

function saveState(): void {
  const page = currentPage();
  const passed = isPagePassed(page, book);
  const canNext = book.page < pages.length - 1 && (review || passed);
  if (canNext && !review) {
    book.frontier = Math.max(
      book.frontier,
      Math.min(pages.length - 1, book.page + 1),
    );
  }
  const canPrev = book.page > 0;
  prevBtn.disabled = !canPrev;
  nextBtn.disabled = !canNext;
  nextBtn.textContent = page.continueLabel
    ? `${page.continueLabel} →`
    : "Next →";
  pageCountEl.textContent = `Page ${page.number} of ${pages.length}`;

  // Show the start-over button once the final section is solved in student mode.
  const existingReset = pageArticle.querySelector(".reset-row");
  if (!review && book.page === pages.length - 1 && passed) {
    if (!existingReset) {
      const resetWrap = el("div", "reset-row");
      const resetBtn = el("button", "btn neutral", "Start lesson over");
      resetBtn.type = "button";
      resetBtn.addEventListener("click", openResetDialog);
      resetWrap.append(resetBtn);
      footnotesEl.after(resetWrap);
    }
  } else if (existingReset) {
    existingReset.remove();
  }

  const ok = publish(
    canPrev,
    canNext,
    placeLabel(page),
    () => JSON.stringify(book),
    () => buildTutorPage(page, book, review),
  );
  if (!ok) {
    statusEl.textContent =
      "Session storage is unavailable. Keep this window open to preserve your progress.";
    statusEl.hidden = false;
  }
}

function render(): void {
  stopAudio();
  listenButtons.clear();
  const page = currentPage();

  const place = `Chapter ${page.chapterNumber} · Section ${page.sectionNumber}`;
  whereEl.textContent = review ? `Expert review · ${place}` : place;
  progressEl.max = pages.length;
  progressEl.value = page.number;

  rhTitleEl.textContent = `Chapter ${page.chapterNumber} \u00a0 ${page.chapterTitle}`;
  rhPageEl.textContent = String(page.number);

  chapterNumEl.textContent = `Chapter ${page.chapterNumber}`;
  chapterNumEl.hidden = !page.chapterOpener;
  chapterTitleEl.textContent = page.chapterTitle;
  chapterTitleEl.className = page.chapterOpener
    ? "chapter-title"
    : "chapter-title visually-hidden";

  sectionTitleEl.textContent = `${page.sectionNumber} ${page.sectionTitle}`;

  const renderedBlocks: HTMLElement[] = [];
  if (!review && page.showSketchSummary) {
    const summary = renderSketchSummary();
    if (summary) renderedBlocks.push(summary);
  }

  for (const [idx, block] of page.blocks.entries()) {
    const inlineClips = page.inlineClips?.get(idx);
    switch (block.kind) {
      case "exposition": {
        for (const node of renderMarkdown(block.markdown, true)) {
          if (node.tagName === "TABLE") {
            const scroll = el("div", "table-scroll");
            scroll.append(node);
            renderedBlocks.push(scroll);
          } else {
            renderedBlocks.push(node);
          }
        }
        if (inlineClips && inlineClips.length > 0) {
          renderedBlocks.push(renderAudioRow(inlineClips));
        }
        break;
      }
      case "bar_chart": {
        renderedBlocks.push(
          renderBarChart(block.figure, block.caption, block.bars),
        );
        if (inlineClips && inlineClips.length > 0) {
          renderedBlocks.push(renderAudioRow(inlineClips));
        }
        break;
      }
      case "callout": {
        renderedBlocks.push(renderCallout(block, inlineClips));
        break;
      }
      case "pop_quiz": {
        renderedBlocks.push(renderQuiz(block));
        break;
      }
    }

    if (page.score && page.score.afterBlockIndex === idx) {
      const fig = el("figure", "score-figure");
      const scoreSvg = renderScoreSvg(page.score.bars, page.score.caption);
      const cap = el("figcaption");
      const capText = el("span", "fig-text");
      capText.append(renderInline(page.score.caption));
      cap.append(el("span", "fig-no", `Figure ${page.score.figure}`), capText);
      fig.append(
        scoreSvg,
        renderAudioRow(page.score.clips, fig),
        cap,
      );
      renderedBlocks.push(fig);
    }
  }

  if (page.hasSketchpad) {
    renderedBlocks.push(renderSketchpad());
  }

  blocksEl.replaceChildren(...renderedBlocks);

  const oldReset = pageArticle.querySelector(".reset-row");
  if (oldReset) oldReset.remove();

  const footnoteNodes = page.footnotes.map((note, idx) => {
    const p = el("p");
    p.append(el("sup", "fn-ref", String(idx + 1)), " ", renderInline(note));
    return p;
  });
  footnotesEl.replaceChildren(...footnoteNodes);
  footnotesEl.hidden = footnoteNodes.length === 0;

  saveState();
}

function jumpTo(targetIndex: number): void {
  if (targetIndex < 0 || targetIndex >= pages.length) return;
  if (!review && targetIndex > book.frontier) return;
  book.page = targetIndex;
  render();
  pageArticle.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function navigate(by: 1 | -1): void {
  if (drawer.open) return;
  if (by === -1 && book.page > 0) {
    jumpTo(book.page - 1);
  } else if (by === 1 && !nextBtn.disabled && book.page < pages.length - 1) {
    if (!review) {
      book.frontier = Math.max(book.frontier, book.page + 1);
    }
    jumpTo(book.page + 1);
  }
}

function openModal(title: string, ...body: HTMLElement[]): void {
  const bar = el("div", "drawer-bar");
  const heading = el("h2", undefined, title);
  heading.id = "drawer-title";
  const closeBtn = el("button", "btn neutral top-btn", "Close");
  closeBtn.type = "button";
  closeBtn.addEventListener("click", () => drawer.close());
  bar.append(heading, closeBtn);
  drawer.replaceChildren(bar, ...body);
  drawer.showModal();
}

function openContentsDialog(): void {
  const chapters = new Map<number, { title: string; items: LessonPage[] }>();
  for (const p of pages) {
    const group = chapters.get(p.chapterNumber) ?? {
      title: p.chapterTitle,
      items: [],
    };
    group.items.push(p);
    chapters.set(p.chapterNumber, group);
  }

  const sections: HTMLElement[] = [];
  for (const [num, group] of chapters) {
    const sec = el("section", "toc-chapter");
    sec.append(el("h3", undefined, `Chapter ${num} · ${group.title}`));
    for (const item of group.items) {
      const idx = item.number - 1;
      const stopBtn = el(
        "button",
        "btn toc-stop",
        `${item.sectionNumber} ${item.sectionTitle}`,
      );
      stopBtn.type = "button";
      stopBtn.disabled = !review && idx > book.frontier;
      if (idx === book.page) {
        stopBtn.setAttribute("aria-current", "page");
      }
      stopBtn.addEventListener("click", () => {
        drawer.close();
        jumpTo(idx);
      });
      sec.append(stopBtn);
    }
    sections.push(sec);
  }
  openModal("Contents", ...sections);
}

function openResetDialog(): void {
  const copy = el(
    "p",
    "drawer-copy",
    "Start over from Section 1.1 and clear your current quiz answers and eight-bar sketch?",
  );
  const actions = el("div", "drawer-actions");
  const cancel = el("button", "btn neutral", "Cancel");
  cancel.type = "button";
  cancel.addEventListener("click", () => drawer.close());

  const confirm = el("button", "btn quiz", "Start over");
  confirm.type = "button";
  confirm.addEventListener("click", () => {
    drawer.close();
    book = freshNotebook(manifest.revision);
    jumpTo(0);
  });
  actions.append(cancel, confirm);
  openModal("Start lesson over", copy, actions);
}

contentsBtn.addEventListener("click", openContentsDialog);
prevBtn.addEventListener("click", () => navigate(-1));
nextBtn.addEventListener("click", () => navigate(1));

if (window === window.parent) {
  standaloneNav.hidden = false;
}

connect((raw, reviewing) => {
  review = reviewing;
  const restored = restoreNotebook(raw, pages, manifest.revision);
  if (raw !== "" && !restored) {
    statusEl.textContent =
      "Saved progress could not be restored. Starting fresh at Section 1.1.";
    statusEl.hidden = false;
  }
  book = restored ?? freshNotebook(manifest.revision);
  render();
}, navigate);
