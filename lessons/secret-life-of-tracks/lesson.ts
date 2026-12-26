import manifest from "./manifest.json";
import credits from "./credits.json";
import { walks } from "./walks";
import { connect, publish } from "./bridge";
import { tutorPage } from "./context";
import { hunt, practice, exam, results, preview } from "./exercises";
import { arrival, button, el, lesson, portrait } from "./reader";
import {
  canContinue,
  firstVisit,
  independent,
  itinerary,
  passed,
  restore,
} from "./notebook";
import type { Notebook, Page } from "./notebook";

function find<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  id: string,
): HTMLElementTagNameMap[K] {
  const n = document.getElementById(id);
  if (!n || n.localName !== tag) throw new Error("Missing " + id);
  return n as HTMLElementTagNameMap[K];
}
const stage = find("div", "stage");
const prev = find("button", "prev");
const next = find("button", "next");
const drawer = find("dialog", "drawer");
const meter = find("progress", "distance");
const count = find("span", "count");
const where = find("span", "where");
const status = find("div", "status");
const pages = walks.map(itinerary);
let book: Notebook;
let review = false;
let alternate = false;

function latest(): Notebook {
  return {
    revision: manifest.revision,
    chapter: 0,
    page: 0,
    journals: [firstVisit(walks[0]!)],
  };
}

function active() {
  const walk = walks[book.chapter]!;
  const journal = book.journals[book.chapter]!;
  const sequence = pages[book.chapter]!;
  const page = sequence[book.page]!;
  return { walk, journal, sequence, page };
}

function part(page: Page): string {
  switch (page.kind) {
    case "arrival":
      return "Meet the animals";
    case "portrait":
      return page.resident.name;
    case "lesson":
      return page.study.title;
    case "hunt":
      return "Photo hunt";
    case "practice":
      return "Field practice";
    case "exam":
      return "Field exam";
    case "report":
      return "Field report";
  }
}

function save(): void {
  const { walk, page, journal, sequence } = active();
  const forward = review || canContinue(walk, page, journal);
  if (forward && !review)
    journal.frontier = Math.max(
      journal.frontier,
      Math.min(sequence.length - 1, book.page + 1),
    );
  prev.disabled = book.page === 0 && book.chapter === 0;
  next.disabled =
    !forward || (book.chapter === walks.length - 1 && page.kind === "report");
  next.textContent = page.kind === "report" ? "Next walk →" : "Next →";
  if (
    !publish(
      !prev.disabled,
      !next.disabled,
      walk.biome + " · " + part(page),
      () => JSON.stringify(book),
      () => tutorPage(walk, page, journal, {
        number: pages.slice(0, book.chapter).reduce(
          (total, sequence) => total + sequence.length,
          book.page + 1,
        ),
        alternate,
        review,
      }),
    )
  )
    status.textContent =
      "Storage is unavailable. Keep this page open to preserve your work.";
}

function jump(chapter: number, page: number): void {
  book.chapter = chapter;
  book.page = page;
  render();
  stage.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function navigate(by: 1 | -1): void {
  if (
    document.querySelector("dialog[open]") ||
    (by === 1 ? next : prev).disabled
  )
    return;
  const { sequence } = active();
  if (by === 1 && book.page === sequence.length - 1) {
    if (book.chapter + 1 === book.journals.length)
      book.journals.push(firstVisit(walks[book.chapter + 1]!));
    jump(book.chapter + 1, 0);
  } else if (by === -1 && book.page === 0)
    jump(book.chapter - 1, pages[book.chapter - 1]!.length - 1);
  else jump(book.chapter, book.page + by);
}

function download(): void {
  const notes: string[] = [manifest.title];
  for (const [i, journal] of book.journals.entries()) {
    const walk = walks[i]!;
    notes.push(walk.biome + " · " + walk.place);
    for (const [n, trial] of journal.exams.entries()) {
      if (!trial.reviewed) continue;
      notes.push(
        `Reading ${n + 1} · ${passed(walk, trial) ? "complete" : "review"} · ${independent(trial) ? "without an in-lesson clue" : "assisted practice"}`,
      );
      for (const [s, item] of walk.exams[trial.form].entries()) {
        const draft = trial.cases[s]!;
        notes.push(item.title + (draft.help ? " (clue used)" : ""));
        for (const pin of draft.pins)
          notes.push(
            `• ${pin.label} — ${pin.reason} (${pin.x.toFixed(1)}%, ${pin.y.toFixed(1)}%)`,
          );
      }
    }
  }
  const link = el("a", "");
  link.download = "tracks-field-notes.txt";
  link.href = URL.createObjectURL(
    new Blob([notes.join("\n")], { type: "text/plain" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function report(): HTMLElement {
  const { walk, journal } = active();
  const done = book.chapter === walks.length - 1;
  const panel = el("section", "report");
  const banner = el("div", "report-banner");
  if (review) {
    banner.append(
      el("p", "eyebrow", "Report preview"),
      el("h2", "", walk.biome + " field report"),
    );
    panel.append(
      banner,
      el("p", "intro", walk.takeaway),
      el("p", "fact", "A student’s submitted evidence appears here after the exam. Expert review saves no scores or field notes."),
    );
    return panel;
  }
  const trial = journal.exams.at(-1);
  const coached = trial && !independent(trial);
  const allIndependent =
    done &&
    book.journals.every((j) => {
      const last = j.exams.at(-1);
      return last && independent(last);
    });
  let heading = coached ? "Assisted practice complete" : "Walk complete";
  if (allIndependent && walks.length > 1)
    heading = `All ${walks.length} walks complete`;
  banner.append(
    el("p", "eyebrow", heading),
    el("h2", "", walk.biome + " field report"),
  );
  panel.append(banner, el("p", "intro", walk.takeaway));
  if (trial?.reviewed) {
    panel.append(
      el(
        "p",
        "fact",
        independent(trial)
          ? "You supported these readings without an in-lesson clue."
          : "You completed a coached reading. A new scene is needed to show the skill independently.",
      ),
      results(walk.exams[trial.form], trial),
    );
  }
  panel.append(button("Save field notes", download, "subtle"));
  if (done) {
    panel.append(
      button("Begin a new expedition", () => {
        const confirm = el(
          "p",
          "",
          "This starts fresh and clears the current notebook. Save your field notes first if you want to keep them.",
        );
        modal(
          "Walk again",
          confirm,
          button("Start over", () => {
            drawer.close();
            book = latest();
            jump(0, 0);
          }),
        );
      }),
    );
  }
  return panel;
}

function draw(page: Page): HTMLElement {
  const { walk, journal } = active();
  const actions = { save, refresh: render, review };
  switch (page.kind) {
    case "arrival":
      return arrival(walk, (index) => {
        journal.frontier = Math.max(journal.frontier, index + 1);
        jump(book.chapter, index + 1);
      });
    case "portrait":
      return portrait(page.resident, () => jump(book.chapter, 0));
    case "lesson":
      return lesson(page.study, page.resident, (second) => {
        alternate = second;
        save();
      });
    case "hunt":
      return hunt(walk, page.task, journal, actions);
    case "practice":
      return practice(walk, page.task, journal, actions);
    case "exam":
      return exam(walk, journal, actions);
    case "report":
      return report();
  }
}

function render(): void {
  const { walk, sequence, page } = active();
  alternate = false;
  document.body.dataset.level = String(book.chapter);
  where.textContent = `Walk 0${book.chapter + 1} / 0${walks.length} · ${walk.biome}`;
  if (review) where.textContent = "Expert review · " + where.textContent;
  meter.max = sequence.length;
  meter.value = book.page + 1;
  count.textContent = `${book.page + 1} of ${sequence.length} · ${part(page)}`;
  stage.replaceChildren(draw(page));
  save();
}

function modal(title: string, ...content: HTMLElement[]): void {
  const bar = el("div", "toolbar");
  bar.append(
    el("h2", "", title),
    button("Close", () => drawer.close(), "subtle"),
  );
  drawer.replaceChildren(bar, ...content);
  drawer.showModal();
}

find("button", "index").addEventListener("click", () => {
  const list = el("div", "contents");
  for (const [i, walk] of walks.entries()) {
    const journal = book.journals[i];
    const entry = el("details", "");
    const summary = el(
      "summary",
      "",
      `0${i + 1} · ${walk.biome} — ${walk.place}`,
    );
    entry.append(summary);
    entry.open = i === book.chapter;
    if (!journal)
      entry.append(el("p", "", "Complete the previous walk to enter."));
    else
      pages[i]!.forEach((page, n) => {
        const control = button(
          `${n + 1}. ${part(page)}`,
          () => {
            drawer.close();
            jump(i, n);
          },
          "stop",
        );
        control.disabled = !review && n > journal.frontier;
        if (book.chapter === i && book.page === n)
          control.setAttribute("aria-current", "page");
        entry.append(control);
      });
    list.append(entry);
  }
  modal("Field guide", list);
});

function sourceLink(title: string, url: string): HTMLElement {
  if (window !== window.parent) {
    // The host blocks new tabs. Leave a selectable address for the reader.
    const text = el("span", "");
    text.append(el("strong", "", title), el("br", ""), url);
    return text;
  }
  const link = el("a", "", title);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

find("button", "sources").addEventListener("click", () => {
  const { walk } = active();
  const notes = el("section", "credits");
  const photos = el("ul", "photo-credits");
  for (const [id, { creator, usage, source, terms }] of Object.entries(
    credits,
  )) {
    if (id[0] !== walk.opening.file[0]) continue;
    const item = el("li", "");
    if (source === terms) {
      item.append(sourceLink(`${creator} · ${usage}`, source));
    } else {
      item.append(
        sourceLink(creator, source),
        el("br", ""),
        sourceLink(usage, terms),
      );
    }
    photos.append(item);
  }
  if (photos.childElementCount) {
    notes.append(
      el("h3", "", `${walk.biome} photo credits`),
      el(
        "p",
        "",
        "The original images were re-encoded as JPEG for this lesson. Some views show cropped details.",
      ),
      photos,
    );
  }
  const references = el("ul", "");
  for (const [title, url] of walk.references) {
    const item = el("li", "");
    item.append(sourceLink(title, url));
    references.append(item);
  }
  notes.append(el("h3", "", "Field references"), references);
  modal(
    "Photo notes",
    el(
      "p",
      "",
      "This field journal combines credited photographs and generated photographic reconstructions. The opening scene brings together separate sightings. Each exercise asks for the best supported reading among the examples. In nature other visitors can leave similar marks.",
    ),
    el(
      "p",
      "",
      "Leave signs in place. Keep your distance from wildlife and never handle scat, feathers or snakeskins.",
    ),
    notes,
  );
});
prev.addEventListener("click", () => navigate(-1));
next.addEventListener("click", () => navigate(1));
if (window === window.parent) prev.parentElement!.hidden = false;

connect((raw, reviewing) => {
  review = reviewing;
  const prior = restore(raw, walks, manifest.revision);
  if (raw && !prior)
    status.textContent =
      "This notebook could not be restored. A new walk has started.";
  book = prior ?? latest();
  if (review) book.journals = walks.map(preview);
  render();
}, navigate);
