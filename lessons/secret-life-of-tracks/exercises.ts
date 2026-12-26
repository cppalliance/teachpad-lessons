import type { Walk, Investigation } from "./model";
import { drawHunt, freshSeed, redraw, deal } from "./draw";
import { worksheet, grade, evidence, ready } from "./investigation";
import type { Journal, Trial } from "./notebook";
import {
  firstVisit,
  found,
  newTrial,
  supported,
  passed,
  independent,
} from "./notebook";
import { el, button, enlarge, plate } from "./reader";
import { picture } from "./photo";

export interface Actions {
  refresh: () => void;
  save: () => void;
  review: boolean;
}

// Review starts at a reproducible draw. It never fabricates submitted answers.
export function preview(walk: Walk): Journal {
  const journal = firstVisit(walk);
  for (const [n, round] of journal.hunts.entries()) round.seed = n + 1;
  for (const [n, set] of journal.practices.entries()) set.seed = n + 1;
  journal.exams.push(newTrial(walk, 1, 0));
  return journal;
}

function forms(current: 0 | 1, select: (form: 0 | 1) => void): HTMLElement {
  const controls = el("div", "segments");
  for (const form of [0, 1] as const) {
    const tab = button(form ? "Form B" : "Form A", () => select(form), "subtle");
    tab.disabled = current === form;
    controls.append(tab);
  }
  return controls;
}

function begin(
  title: string,
  description: string,
  start: () => void,
): HTMLElement {
  const box = el("section", "begin");
  box.append(
    el("p", "eyebrow", "Fresh draw"),
    el("h2", "", title),
    el("p", "", description),
    button("I’m ready", start),
  );
  return box;
}

function feedback(message: string, right = false): HTMLElement {
  const note = el("p", right ? "positive" : "advice", message);
  note.setAttribute("role", "status");
  return note;
}

export function hunt(
  walk: Walk,
  task: number,
  journal: Journal,
  actions: Actions,
): HTMLElement {
  const round = journal.hunts[task]!;
  if (!round.seed)
    return begin(
      "A change of perspective",
      "Four photographs are waiting in the field collection. Draw a set and look at the shapes before choosing.",
      () => {
        round.seed = freshSeed();
        if (task > 0) {
          const last = journal.hunts[task - 1]!;
          for (
            let i = 0;
            i < 24 &&
            drawHunt(walk, task, round.seed).clue ===
              drawHunt(walk, task - 1, last.seed).clue;
            i++
          )
            round.seed = freshSeed();
        }
        actions.refresh();
      },
    );
  const caseFile = drawHunt(walk, task, round.seed);
  const count = caseFile.photos.filter((p) => p.match).length;
  const page = el("section", "hunt");
  const grid = el("div", "choices");
  const result = found(walk, task, journal);
  const controls = el("div", "controls");
  function drawAnother(): void {
    round.seed = redraw(walk, task, round.seed);
    round.help = false;
    round.checked = false;
    round.missed = !actions.review;
    round.picks = [];
    actions.refresh();
  }
  if (actions.review)
    page.append(button("Preview another set", drawAnother, "subtle"));
  const check = button("Check selection", () => {
    round.checked = true;
    actions.refresh();
  });
  check.disabled = round.picks.length !== count;
  page.append(el("h2", "", caseFile.title), el("p", "intro", caseFile.task));
  if (caseFile.reference)
    page.append(plate(caseFile.reference, "First photograph"));
  page.append(grid);
  for (const [n, card] of caseFile.photos.entries()) {
    const cell = el("div", "cell");
    const toggle = button(
      "",
      () => {
        const picked = round.picks.indexOf(n);
        if (picked !== -1) round.picks.splice(picked, 1);
        else {
          if (round.picks.length === count) round.picks.shift();
          round.picks.push(n);
        }
        grid
          .querySelectorAll(".choose")
          .forEach((b, i) =>
            b.setAttribute("aria-pressed", String(round.picks.includes(i))),
          );
        check.disabled = round.picks.length !== count;
        actions.save();
      },
      "choose",
    );
    toggle.disabled = round.checked;
    toggle.setAttribute("aria-pressed", String(round.picks.includes(n)));
    toggle.append(picture(card.photo));
    const caption = el("div", "caption");
    const number = "Photo " + (n + 1);
    caption.append(
      el("span", "", number),
      button("Enlarge", () => enlarge(card.photo, number), "link"),
    );
    cell.append(toggle, caption);
    if (round.checked && round.picks.includes(n))
      cell.append(feedback(card.why, card.match));
    grid.append(cell);
  }
  if (!round.checked) {
    if (round.help) page.append(feedback(caseFile.clue));
    else
      controls.append(
        button(
          "Show a clue",
          () => {
            round.help = true;
            actions.refresh();
          },
          "link",
        ),
      );
    controls.append(check);
  } else if (actions.review) {
    page.append(feedback("Preview only. No selection is saved."));
  } else if (!result || (round.help && !round.missed)) {
    page.append(
      feedback(
        result
          ? "Good comparison. Try another set on your own."
          : "Read the evidence under your selection, then try a different set.",
        result,
      ),
    );
    controls.append(button("Draw another set", drawAnother));
  } else
    page.append(
      feedback(
        "You found the distinguishing marks. Continue when ready.",
        true,
      ),
    );
  page.append(controls);
  return page;
}

export function practice(
  walk: Walk,
  task: number,
  journal: Journal,
  actions: Actions,
): HTMLElement {
  const set = journal.practices[task]!;
  if (!set.seed)
    return begin(
      "Work on the photograph",
      "Tap the photo once for each spot the question asks you to mark. Each tap adds a numbered pin. Below the photo, choose an answer and a reason for each pin. You can move or remove pins before you check.",
      () => {
        set.seed = freshSeed();
        set.form = set.seed % 2 ? 0 : 1;
        actions.refresh();
      },
    );
  const draft = set.cases[set.form]!;
  const item = deal(walk.practice[task]![set.form], set.seed);
  const page = el("section", "investigate");
  if (actions.review)
    page.append(forms(set.form, (form) => {
      set.form = form;
      actions.refresh();
    }));
  page.append(el("h2", "", item.title), el("p", "intro", item.task));
  if (draft.checked) {
    const ok = supported(item, draft);
    page.append(
      feedback(
        ok
          ? "Your evidence fits."
          : "Look at the details on your pins. Try comparing the repeating features.",
        ok,
      ),
      evidence(item, draft.pins),
    );
    if (actions.review) {
      page.append(button("Revise preview", () => {
        draft.checked = false;
        actions.refresh();
      }));
    } else if (!ok || (draft.help && !set.retry)) {
      page.append(
        button(set.retry ? "Revise the evidence" : "Try another scene", () => {
          if (set.retry) {
            draft.checked = false;
            draft.help = true;
          } else {
            set.form = set.form === 0 ? 1 : 0;
            set.retry = true;
          }
          actions.refresh();
        }),
      );
    }
    return page;
  }
  const check = button("Check evidence", () => {
    draft.checked = true;
    actions.refresh();
  });
  check.disabled = !ready(item, draft.pins);
  const tip = button(
    "Show a clue",
    () => {
      draft.help = true;
      tip.replaceWith(feedback(item.clue));
      actions.save();
    },
    "link",
  );
  page.append(draft.help ? feedback(item.clue) : tip);
  page.append(
    worksheet(item, draft.pins, (pins) => {
      draft.pins = pins;
      check.disabled = !ready(item, pins);
      actions.save();
    }),
    check,
  );
  return page;
}

export function exam(
  walk: Walk,
  journal: Journal,
  actions: Actions,
): HTMLElement {
  const trial = journal.exams.at(-1);
  if (!trial)
    return begin(
      "The field exam",
      "A new scene brings several visitors together. Match the evidence. You can change every pin until you submit the whole exam. A clue turns this form into practice.",
      () => {
        const seed = freshSeed();
        journal.exams.push(newTrial(walk, seed, seed % 2 ? 0 : 1));
        actions.refresh();
      },
    );
  const panel = el("section", "investigate");
  const items = walk.exams[trial.form];
  if (actions.review)
    panel.append(forms(trial.form, (form) => {
      if (journal.exams.length === 1)
        journal.exams.push(newTrial(walk, 1, form));
      else journal.exams.reverse();
      actions.refresh();
    }));
  if (trial.reviewed) {
    if (actions.review) {
      panel.append(
        el("h2", "", "Preview feedback"),
        results(items, trial),
        button("Revise preview", () => {
          trial.reviewed = false;
          for (const response of trial.cases) response.checked = false;
          actions.refresh();
        }),
      );
      return panel;
    }
    const complete = passed(walk, trial);
    const intro = complete
      ? independent(trial)
        ? "Independent reading complete"
        : "Reading complete with support"
      : "Review the evidence";
    panel.append(
      el("h2", "", intro),
      el(
        "p",
        "intro",
        complete
          ? "Compare your observations with the field notes."
          : "Inspect the photographs and compare the evidence before another attempt.",
      ),
    );
    panel.append(results(items, trial));
    if (!complete || (!independent(trial) && !trial.repeat)) {
      const retry = button(
        trial.repeat
          ? "Revise your reading"
          : journal.exams.length === 1
            ? "Open a fresh exam"
            : "Practice again",
        () => {
          if (trial.repeat) {
            trial.reviewed = false;
            trial.station = 0;
            for (const response of trial.cases) response.checked = false;
          } else {
            journal.exams.push(
              newTrial(
                walk,
                freshSeed(),
                trial.form === 0 ? 1 : 0,
                journal.exams.length === 2,
              ),
            );
          }
          actions.refresh();
          window.scrollTo(0, 0);
        },
      );
      if (journal.exams.length >= 2)
        panel.append(
          feedback(
            "Both scene sets have been seen. Further practice can complete the walk. Independent demonstration is still pending.",
          ),
        );
      panel.append(retry);
    }
    return panel;
  }

  const station = trial.station;
  const item = deal(items[station]!, trial.seed + station);
  const answer = trial.cases[station]!;
  const switcher = el("div", "segments");
  const submit = button("Submit field exam", () => {
    if (!items.every((entry, n) => ready(entry, trial.cases[n]!.pins))) return;
    for (const response of trial.cases) response.checked = true;
    trial.reviewed = true;
    actions.refresh();
    window.scrollTo(0, 0);
  });
  const next = button(
    "Next scene",
    () => {
      trial.station++;
      actions.refresh();
      window.scrollTo(0, 0);
    },
    "subtle",
  );
  function updateButtons(): void {
    const filled = items.map((entry, n) => ready(entry, trial!.cases[n]!.pins));
    submit.disabled = !filled.every(Boolean);
    next.disabled = !actions.review && !filled[station];
    Array.from(switcher.children).forEach((tab, n) => {
      tab.textContent = `Scene ${n + 1}${filled[n] ? " · marked" : ""}`;
    });
  }
  for (let i = 0; i < items.length; i++) {
    const tab = button(
      "",
      () => {
        trial.station = i;
        actions.refresh();
      },
      "subtle",
    );
    tab.disabled = i === station;
    switcher.append(tab);
  }
  updateButtons();
  if (items.length > 1) panel.append(switcher);
  panel.append(el("h2", "", item.title), el("p", "intro", item.task));
  if (answer.help) panel.append(feedback(item.clue));
  else
    panel.append(
      button(
        "Get a clue · counts as practice",
        () => {
          answer.help = true;
          actions.refresh();
        },
        "link",
      ),
    );
  const unfinished = items.findIndex(
    (entry, i) => i !== station && !ready(entry, trial.cases[i]!.pins),
  );
  const nextStep =
    unfinished < 0
      ? "Choose “Submit field exam” below when you’re ready."
      : station + 1 < items.length
        ? "Choose “Next scene” below."
        : `Open Scene ${unfinished + 1} above to finish it.`;
  panel.append(
    worksheet(
      item,
      answer.pins,
      (pins) => {
        answer.pins = pins;
        updateButtons();
        actions.save();
      },
      nextStep,
    ),
  );
  const controls = el("div", "controls");
  if (station + 1 < items.length) controls.append(next);
  controls.append(submit);
  panel.append(controls);
  return panel;
}

export function results(items: Investigation[], trial: Trial): HTMLElement {
  const record = el("div", "record");
  for (const [n, item] of items.entries()) {
    const pins = trial.cases[n]!.pins;
    const verdicts = grade(item, pins);
    const details = el("details", "observations");
    details.open = !verdicts.every(Boolean);
    details.append(
      el(
        "summary",
        "",
        `${item.title} · ${verdicts.filter(Boolean).length} of ${verdicts.length} supported`,
      ),
      evidence(item, pins),
    );
    record.append(details);
  }
  return record;
}
