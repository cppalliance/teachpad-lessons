import type { Area, Investigation, Photo, Pin } from "./model";
import { picture, zoomPhoto } from "./photo";

type Point = Pick<Pin, "x" | "y">;

// The editor must never save a worksheet the checkpoint reader will reject.
export const maxDraftPins = 32;

function spots(item: Investigation): Area[] {
  return item.targets.flatMap((target) => target.areas);
}

/** Checking depends only on the completeness of the response. */
export function ready(item: Investigation, draft: Pin[]): boolean {
  return (
    draft.length === spots(item).length &&
    draft.length > 0 &&
    draft.every(
      (pin) =>
        Number.isFinite(pin.x) &&
        Number.isFinite(pin.y) &&
        pin.x >= 0 &&
        pin.x <= 100 &&
        pin.y >= 0 &&
        pin.y <= 100 &&
        pin.label !== "" &&
        item.options.some((option) => option.label === pin.label) &&
        pin.reason !== "" &&
        item.reasons.includes(pin.reason),
    )
  );
}

function inside(point: Point, [x, y, rx, ry]: Area): boolean {
  return Math.abs(point.x - x) <= rx && Math.abs(point.y - y) <= ry;
}

// Determine the spatial anchor before looking at the student's claim. A pin
// cannot match two overlapping anchors, even if they expect the same label.
function anchor(point: Point, areas: Area[]): Area | undefined {
  let nearest: Area | undefined;
  let distance = Infinity;
  for (const area of areas) {
    if (!inside(point, area)) continue;
    const value = Math.hypot(point.x - area[0], point.y - area[1]);
    if (value === distance) nearest = undefined;
    if (value < distance) {
      distance = value;
      nearest = area;
    }
  }
  return nearest;
}

/** Return one result per claim, independent of pin order. */
export function grade(item: Investigation, draft: Pin[]): boolean[] {
  if (!ready(item, draft)) return item.targets.map(() => false);
  const areas = spots(item);
  const marks = draft.map((pin) => ({ pin, area: anchor(pin, areas) }));
  return item.targets.map((target) =>
    target.areas.every((area) =>
      marks.some(
        (mark) =>
          mark.area === area &&
          mark.pin.label === target.label &&
          mark.pin.reason === target.reason,
      ),
    ),
  );
}

function node<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  name: string,
  text = "",
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = "case-" + name;
  el.textContent = text;
  return el;
}

function button(
  name: string,
  label: string,
  action: (event: MouseEvent) => void,
): HTMLButtonElement {
  const control = node("button", name, label);
  control.type = "button";
  control.addEventListener("click", action);
  return control;
}

function locationName({ x, y }: Point): string {
  const vertical = y < 33 ? "Upper" : y > 67 ? "Lower" : "Middle";
  const horizontal = x < 33 ? "left" : x > 67 ? "right" : "center";
  return vertical + " " + horizontal;
}

// Crop a *rendered exposure*. The inner photo still clips the other cells
// of any contact sheet, and no pixels are generated on zoom.
function crop(photo: Photo, point: Point): HTMLElement {
  const box = node("span", "crop");
  const field = picture(photo);
  box.style.aspectRatio = field.style.aspectRatio;
  box.setAttribute("aria-hidden", "true");
  const offset = (value: number) =>
    Math.max(-200, Math.min(0, 50 - 3 * value)) + "%";
  field.style.left = offset(point.x);
  field.style.top = offset(point.y);
  box.append(field);
  return box;
}

function marker(point: Point, number: number): HTMLElement {
  const mark = node("span", "mark", String(number));
  mark.style.left = point.x + "%";
  mark.style.top = point.y + "%";
  return mark;
}

function candidates(item: Investigation): Point[] {
  const areas = spots(item);
  const parts = areas.concat(item.decoys ?? []).map(([x, y]) => ({ x, y }));
  // For early author previews without field-selected distractors, include
  // several separated patches of the same scene outside the keyed regions.
  if (!item.decoys?.length) {
    for (const point of [
      { x: 68, y: 26 },
      { x: 29, y: 71 },
      { x: 48, y: 52 },
      { x: 19, y: 24 },
      { x: 79, y: 81 },
    ]) {
      if (!areas.some((area) => inside(point, area))) parts.push(point);
      if (parts.length === areas.length + 3) break;
    }
  }
  return parts.sort((a, b) => a.y - b.y || a.x - b.x);
}

function regionList(
  item: Investigation,
  place: (point: Point) => void,
): HTMLDetailsElement {
  const list = node("details", "list");
  const toggle = node("summary", "toggle", "Choose from photo details");
  const grid = node("div", "regions");
  const cells = candidates(item).map((point, i) => {
    const control = button(
      "region",
      locationName(point) + " · " + (i + 1),
      () => place(point),
    );
    control.prepend(crop(item.photo, point));
    return control;
  });
  cells.forEach((cell, i) =>
    cell.addEventListener("keydown", (event) => {
      const delta = ["ArrowLeft", "ArrowUp"].includes(event.key)
        ? -1
        : ["ArrowRight", "ArrowDown"].includes(event.key)
          ? 1
          : 0;
      if (!delta) return;
      event.preventDefault();
      cells[(i + delta + cells.length) % cells.length]?.focus();
    }),
  );
  grid.append(...cells);
  list.append(toggle, grid);
  return list;
}

/** Build a local draft editor. The caller owns checkpoints and submission. */
export function worksheet(
  item: Investigation,
  draft: Pin[],
  change: (pins: Pin[]) => void,
  nextStep = "Choose “Check evidence” below.",
): HTMLElement {
  const root = node("div", "sheet");
  const total = spots(item).length;
  const subject = item.options.some((option) => option.portrait)
    ? "visitor"
    : "label";
  const incomplete = (pin: Pin) => !pin.label || !pin.reason;
  const history: Pin[][] = [];
  let pins = draft.map((pin) => ({ ...pin }));
  let active = pins.findIndex(incomplete);
  let pending = "";
  let linkedReason = "";
  let moving = false;
  let dragged = "";

  const guide = node("div", "guide");
  guide.setAttribute("role", "status");
  const count = node("strong", "count");
  const status = node("p", "status");
  guide.append(count, status);
  const tools = node("div", "tools");
  const viewport = node("div", "viewport");
  const stage = node("div", "stage");
  const field = picture(item.photo);
  stage.style.setProperty("--ratio", field.style.aspectRatio);
  const map = button("map", "", (event) => {
    if (event.detail === 0 && !event.clientX && !event.clientY) {
      details.open = true;
      details.querySelector("button")?.focus();
    } else {
      const hit = position(event);
      if (hit) {
        const dot = markerAt(event);
        if (dot >= 0 && !moving) chooseMark(dot, pending);
        else place(hit);
      }
    }
  });
  map.setAttribute(
    "aria-label",
    "Pin the photograph. Press Enter to choose a detail.",
  );
  const markers = node("div", "markers");
  stage.append(field, map, markers);
  viewport.append(stage);
  const details = regionList(item, place);
  const palette = node("div", "palette");
  const editor = node("div", "editor");
  const reason = node("select", "reason");
  const prompt = node(
    "label",
    "prompt",
    item.reasonPrompt ?? "What do you see here?",
  );
  const empty = node("option", "placeholder", "Choose evidence");
  empty.value = "";
  reason.append(
    empty,
    ...item.reasons.map((text) => node("option", "reason-text", text)),
  );
  prompt.append(reason);
  const notebook = node("div", "book");

  function markerAt(event: MouseEvent): number {
    const rect = field.getBoundingClientRect();
    return pins.findIndex(
      (pin) =>
        Math.hypot(
          rect.left + (rect.width * pin.x) / 100 - event.clientX,
          rect.top + (rect.height * pin.y) / 100 - event.clientY,
        ) < 12,
    );
  }

  function position(event: MouseEvent): Point | undefined {
    const rect = field.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (100 * (event.clientX - rect.left)) / rect.width;
    const y = (100 * (event.clientY - rect.top)) / rect.height;
    if (x >= 0 && y >= 0 && x <= 100 && y <= 100) return { x, y };
  }

  function select(index: number): void {
    active = index;
    pending = "";
    linkedReason = "";
    moving = false;
    draw();
  }

  function revise(next: Pin[], index = -1): void {
    pins = next;
    select(index);
    change(pins.map((pin) => ({ ...pin })));
  }

  function edit(next: Pin[], index = -1): void {
    history.push(pins);
    revise(next, index);
  }

  function update(index: number, changes: Partial<Pin>): void {
    edit(
      pins.map((pin, i) => (i === index ? { ...pin, ...changes } : pin)),
      index,
    );
  }

  function chooseMark(index: number, label: string): void {
    if (!label) select(index);
    else if (linkedReason && label === pending)
      update(index, { label, reason: linkedReason });
    else update(index, { label });
  }

  function place(point: Point, label = pending): void {
    if (moving && pins[active]) {
      update(active, point);
      return;
    }
    const prior = pins.findIndex(
      (pin) => pin.x === point.x && pin.y === point.y,
    );
    if (prior >= 0) {
      chooseMark(prior, label);
      return;
    }
    if (pins.length >= maxDraftPins) {
      status.textContent =
        "Pin limit reached. Move or remove a pin before adding another.";
      return;
    }
    // Allow one extra pin for comparison, then leave the draft and Undo intact.
    if (pins.length > total) return;
    edit(
      [
        ...pins,
        { ...point, label, reason: label === pending ? linkedReason : "" },
      ],
      pins.length,
    );
  }

  function choose(label: string): void {
    if (pins[active]) update(active, { label });
    else {
      pending = pending === label ? "" : label;
      linkedReason = "";
      draw();
    }
  }

  const portraits = item.options.map((option) => {
    const choice = button("visitor", option.label, () => choose(option.label));
    if (option.portrait) {
      const thumb = picture(option.portrait);
      thumb.setAttribute("aria-hidden", "true");
      choice.prepend(thumb);
    }
    choice.draggable = true;
    choice.addEventListener("dragstart", (event) => {
      dragged = option.label;
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "copy";
        event.dataTransfer.setData("text/plain", dragged);
      }
    });
    choice.addEventListener("dragend", () => {
      dragged = "";
    });
    return choice;
  });
  palette.append(...portraits);
  stage.addEventListener("dragover", (event) => {
    if (dragged) event.preventDefault();
  });
  stage.addEventListener("drop", (event) => {
    event.preventDefault();
    const hit = position(event);
    if (hit && dragged) {
      const dot = markerAt(event);
      if (dot >= 0) chooseMark(dot, dragged);
      else place(hit, dragged);
    }
    dragged = "";
  });

  let scale = 1;
  function zoom(value: number): void {
    scale = value;
    magnify.textContent =
      scale === 1 ? "Zoom 2×" : scale === 2 ? "Zoom 3×" : "Fit photo";
    zoomPhoto(viewport, stage, scale);
  }
  const magnify = button("tool", "Zoom 2×", () =>
    zoom(scale === 3 ? 1 : scale + 1),
  );
  const undo = button("tool", "Undo", () => {
    const previous = history.pop();
    if (!previous) return;
    revise(previous);
  });
  const clear = button("tool", "Clear", () => edit([]));
  tools.append(magnify, undo, clear);
  const move = button("tool", "Move", () => {
    moving = !moving;
    draw();
    if (moving) map.focus();
  });
  const remove = button("tool", "Remove", () =>
    edit(pins.filter((_, i) => i !== active)),
  );
  const deselect = button("tool", "New pin", () => {
    select(-1);
    map.focus();
  });
  const link = button("tool", "Link another pin", () => {
    const source = pins[active];
    if (!source) return;
    active = -1;
    pending = source.label;
    linkedReason = source.reason;
    draw();
    map.focus();
  });
  const finish = button("finish", "", () => editPin(pins.findIndex(incomplete)));
  const editActions = node("div", "tools");
  editActions.append(finish, link, deselect, move, remove);
  reason.addEventListener("change", () => {
    if (pins[active]) update(active, { reason: reason.value });
  });
  editor.append(prompt, editActions);
  const answers = node("div", "answers");
  const pick = node("div", "tools");
  pick.setAttribute("role", "group");
  pick.setAttribute("aria-label", "Choose a pin to edit");
  const heading = node("strong", "heading");
  const reuse = node("div", "tools");
  answers.append(pick, heading, reuse, palette, editor);

  function editPin(index: number): void {
    select(index);
    const selected = pick.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (selected && !pick.hidden) selected.focus();
    else portraits[0]?.focus();
  }
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      dragged = "";
      select(-1);
      details.open = false;
      map.focus({ preventScroll: true });
    }
  });

  function instruction(pin: Pin | undefined): string {
    if (moving)
      return `Tap the new spot for pin ${active + 1}. Its answers will move with it.`;
    if (pins.length > total)
      return "Too many pins. Tap the extra pin and choose Remove below. Undo reverses your last change.";
    if (linkedReason)
      return `Tap once on the next spot to use the same answers (${pending} · ${linkedReason}).`;
    if (pending) {
      const action = pins.length === total ? "Tap a numbered pin" : "Tap once on a spot";
      return `${pending} selected. ${action}, then choose evidence below.`;
    }
    if (pins.length === 0) {
      const mark = subject === "visitor" ? "print or group" : "detail";
      return total === 1
        ? `Tap the requested spot once. Choose a ${subject} and evidence below the photo.`
        : `Tap once for each ${mark} listed above. Below the photo, choose a ${subject} and evidence for each pin.`;
    }
    const full = pins.length === total;
    const remaining = pins.findIndex(incomplete);
    const placeNext = `Tap once on the next spot for pin ${pins.length + 1}.`;
    if (remaining < 0) return full ? nextStep : placeNext;
    if (!pin || !incomplete(pin))
      return `Select pin ${remaining + 1} below to finish its answers.` +
        (full ? "" : " " + placeNext);
    const need = pin.label
      ? "evidence"
      : `a ${subject}` + (pin.reason ? "" : " and evidence");
    return `Choose ${need} for pin ${active + 1} below the photo.` +
      (full ? "" : " " + placeNext);
  }

  function draw(): void {
    const pin = pins[active];
    const done = pins.filter((p) => !incomplete(p)).length;
    count.textContent = `${pins.length} of ${total} ${total === 1 ? "pin" : "pins"} placed · ${done} complete`;
    guide.classList.toggle("case-extra", pins.length > total);
    undo.disabled = history.length === 0;
    clear.disabled = pins.length === 0;
    editor.hidden = !pin;
    const remaining = pins.findIndex(incomplete);
    finish.hidden = !pin || incomplete(pin) || remaining < 0 || moving || pins.length > total;
    finish.textContent = finish.hidden ? "" : `Finish pin ${remaining + 1}`;
    link.hidden = !pin?.label || !pin.reason || moving || pins.length >= total;
    deselect.hidden = pins.length >= total;
    reason.value = pin?.reason ?? "";
    move.setAttribute("aria-pressed", String(moving));
    portraits.forEach((visitor, i) =>
      visitor.setAttribute(
        "aria-pressed",
        String(item.options[i]?.label === (pin?.label ?? pending)),
      ),
    );
    status.textContent = instruction(pin);
    if (pin) {
      const action = !pin.label
        ? "Choose a " + subject
        : !pin.reason ? "Choose evidence" : "Review answers";
      heading.textContent = `Pin ${active + 1} · ${locationName(pin)} · ${action}`;
    } else {
      heading.textContent = pins.length ? "Select a pin to edit" : "Or drag a choice onto the photo";
    }
    pick.hidden = pins.length < 2 && !!pin;
    pick.replaceChildren();
    reuse.replaceChildren();
    markers.replaceChildren();
    notebook.replaceChildren();
    pins.forEach((record, i) => {
      const tab = button(
        "tool",
        `Pin ${i + 1}` + (incomplete(record) ? "" : " ✓"),
        () => editPin(i),
      );
      tab.setAttribute("aria-pressed", String(active === i));
      pick.append(tab);
      if (pin && !pin.label && !pin.reason && !moving && !incomplete(record)) {
        reuse.append(button("tool", `Use pin ${i + 1}’s answers`, () =>
          update(active, { label: record.label, reason: record.reason }),
        ));
      }
      const dot = marker(record, i + 1);
      dot.setAttribute("aria-hidden", "true");
      const entry = button("entry", "", () => editPin(i));
      const copy = node("span", "copy");
      copy.append(
        node(
          "strong",
          "name",
          "Pin " + (i + 1) + " · " + (record.label || "Choose a " + subject),
        ),
        node("span", "note", record.reason || "Add evidence"),
      );
      entry.append(crop(item.photo, record), copy);
      entry.setAttribute("aria-pressed", String(i === active));
      if (i === active) dot.classList.add("case-current");
      markers.append(dot);
      notebook.append(entry);
    });
  }

  root.append(guide, tools, viewport, details, answers, notebook);
  draw();
  return root;
}

/** Review the student's own crops in context, followed by the explanation. */
export function evidence(item: Investigation, draft: Pin[]): HTMLElement {
  const report = node("div", "report");
  const records = node("div", "book");
  const source = node("div", "source");
  source.hidden = true;
  draft.forEach((pin, i) => {
    const row = button("entry", "", () => {
      const toggle = row.getAttribute("aria-expanded") !== "true";
      for (const detail of records.querySelectorAll("button"))
        detail.setAttribute("aria-expanded", "false");
      row.setAttribute("aria-expanded", String(toggle));
      source.hidden = !toggle;
      source.replaceChildren(picture(item.photo), marker(pin, i + 1));
    });
    row.setAttribute("aria-expanded", "false");
    const copy = node("span", "copy");
    copy.append(
      node("strong", "name", "Pin " + (i + 1) + " · " + pin.label),
      node("span", "note", pin.reason),
    );
    row.append(crop(item.photo, pin), copy);
    records.append(row);
  });
  report.append(
    node("p", "status", "Select a crop to see its location."),
    records,
    source,
  );
  const scores = grade(item, draft);
  item.targets.forEach((target, i) => {
    const line = node("p", "finding");
    line.append(
      node(
        "strong",
        "name",
        (scores[i] ? "Supported" : "Review") + " · " + target.label,
      ),
      node("span", "note", target.reason + " — " + target.explain),
    );
    report.append(line);
  });
  return report;
}
