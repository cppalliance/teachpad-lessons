import type { Walk, Pin, Resident, Study, Investigation } from "./model";
import { grade, maxDraftPins, ready } from "./investigation";
import { drawHunt } from "./draw";

export type Page =
  | { kind: "arrival" }
  | { kind: "portrait"; resident: Resident }
  | { kind: "lesson"; study: Study; resident?: Resident }
  | { kind: "hunt"; task: number }
  | { kind: "practice"; task: number }
  | { kind: "exam" }
  | { kind: "report" };

export function itinerary(walk: Walk): Page[] {
  const pages: Page[] = [{ kind: "arrival" }];
  for (const resident of walk.residents)
    pages.push({ kind: "portrait", resident });
  for (const resident of walk.residents)
    for (const study of resident.studies)
      pages.push({ kind: "lesson", study, resident });
  for (const study of walk.comparisons) pages.push({ kind: "lesson", study });
  for (
    let task = 0;
    task < Math.max(walk.hunts.length, walk.practice.length);
    task++
  ) {
    if (walk.hunts[task]) pages.push({ kind: "hunt", task });
    if (walk.practice[task]) pages.push({ kind: "practice", task });
  }
  pages.push({ kind: "exam" }, { kind: "report" });
  return pages;
}

export interface Draft {
  pins: Pin[];
  help: boolean;
  checked: boolean;
}

export interface Trial {
  seed: number;
  form: 0 | 1;
  station: number;
  cases: Draft[];
  reviewed: boolean;
  repeat: boolean;
}

export interface Journal {
  hunts: {
    seed: number;
    picks: number[];
    help: boolean;
    checked: boolean;
    missed: boolean;
  }[];
  practices: { seed: number; form: 0 | 1; cases: Draft[]; retry: boolean }[];
  exams: Trial[];
  /** The furthest unlocked page, indexed within this walk. */
  frontier: number;
}
export interface Notebook {
  revision: number;
  chapter: number;
  page: number;
  journals: Journal[];
}

export function blank(): Draft {
  return { pins: [], help: false, checked: false };
}

export function newTrial(
  walk: Walk,
  seed: number,
  form: 0 | 1,
  repeat = false,
): Trial {
  return {
    seed,
    form,
    station: 0,
    cases: walk.exams[form].map(blank),
    reviewed: false,
    repeat,
  };
}

export function firstVisit(walk: Walk): Journal {
  return {
    hunts: walk.hunts.map(() => ({
      seed: 0,
      picks: [],
      help: false,
      checked: false,
      missed: false,
    })),
    practices: walk.practice.map(() => ({
      seed: 0,
      form: 0,
      cases: [blank(), blank()],
      retry: false,
    })),
    exams: [],
    frontier: 0,
  };
}

export function found(walk: Walk, task: number, journal: Journal): boolean {
  const round = journal.hunts[task]!;
  const hunt = drawHunt(walk, task, round.seed);
  return (
    round.checked &&
    hunt.photos.every((p, n) => p.match === round.picks.includes(n))
  );
}

export function supported(item: Investigation, draft: Draft): boolean {
  return (
    draft.checked &&
    ready(item, draft.pins) &&
    grade(item, draft.pins).every(Boolean)
  );
}

export function passed(walk: Walk, trial: Trial): boolean {
  return (
    trial.reviewed &&
    walk.exams[trial.form].every((item, index) => {
      const answer = trial.cases[index];
      return answer !== undefined && supported(item, answer);
    })
  );
}

export function independent(trial: Trial): boolean {
  return !trial.repeat && !trial.cases.some((c) => c.help);
}

export function canContinue(walk: Walk, page: Page, journal: Journal): boolean {
  if (page.kind === "hunt") {
    const round = journal.hunts[page.task]!;
    return found(walk, page.task, journal) && (round.missed || !round.help);
  }
  if (page.kind === "practice") {
    const set = journal.practices[page.task]!;
    const draft = set.cases[set.form]!;
    return (
      supported(walk.practice[page.task]![set.form], draft) &&
      (set.retry || !draft.help)
    );
  }
  if (page.kind === "exam") {
    const trial = journal.exams.at(-1);
    if (!trial) return false;
    return passed(walk, trial) && (independent(trial) || trial.repeat);
  }
  return true;
}

// Check a restored draft against the current content before rendering it.
function validDraft(value: unknown, item: Investigation): value is Draft {
  if (
    !value ||
    typeof value !== "object" ||
    !("pins" in value) ||
    !Array.isArray(value.pins) ||
    !("help" in value) ||
    typeof value.help !== "boolean" ||
    !("checked" in value) ||
    typeof value.checked !== "boolean"
  )
    return false;
  return (
    value.pins.length <= maxDraftPins &&
    value.pins.every((pin: unknown) => {
      if (
        !pin ||
        typeof pin !== "object" ||
        !("x" in pin) ||
        !("y" in pin) ||
        !("label" in pin) ||
        !("reason" in pin)
      )
        return false;
      return (
        typeof pin.x === "number" &&
        pin.x >= 0 &&
        pin.x <= 100 &&
        typeof pin.y === "number" &&
        pin.y >= 0 &&
        pin.y <= 100 &&
        (pin.label === "" || item.options.some((o) => o.label === pin.label)) &&
        (pin.reason === "" || item.reasons.some((r) => r === pin.reason))
      );
    })
  );
}

function isIndex(n: unknown, max: number): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n < max;
}

function validJournal(value: unknown, walk: Walk): value is Journal {
  if (
    !value ||
    typeof value !== "object" ||
    !("hunts" in value) ||
    !Array.isArray(value.hunts) ||
    value.hunts.length !== walk.hunts.length
  )
    return false;
  for (const round of value.hunts as unknown[]) {
    if (
      !round ||
      typeof round !== "object" ||
      !("seed" in round) ||
      !isIndex(round.seed, 2 ** 32) ||
      !("checked" in round) ||
      typeof round.checked !== "boolean" ||
      !("help" in round) ||
      typeof round.help !== "boolean" ||
      !("missed" in round) ||
      typeof round.missed !== "boolean" ||
      !("picks" in round) ||
      !Array.isArray(round.picks) ||
      round.picks.length > 4 ||
      !round.picks.every((v: unknown) => isIndex(v, 4))
    )
      return false;
  }
  if (
    !value ||
    typeof value !== "object" ||
    !("practices" in value) ||
    !Array.isArray(value.practices) ||
    value.practices.length !== walk.practice.length ||
    !("exams" in value) ||
    !Array.isArray(value.exams) ||
    !isIndex(value.exams.length, 4) ||
    !("frontier" in value) ||
    !isIndex(value.frontier, itinerary(walk).length)
  )
    return false;
  return (
    value.practices.every((p: unknown, i: number) => {
      if (
        !p ||
        typeof p !== "object" ||
        !("seed" in p) ||
        !isIndex(p.seed, 2 ** 32) ||
        !("retry" in p) ||
        typeof p.retry !== "boolean" ||
        !("form" in p) ||
        !isIndex(p.form, 2) ||
        !("cases" in p) ||
        !Array.isArray(p.cases) ||
        p.cases.length !== 2
      )
        return false;
      return p.cases.every((d: unknown, f: number) =>
        validDraft(d, walk.practice[i]![f]!),
      );
    }) &&
    value.exams.every((t: unknown, index: number) => {
      if (
        !t ||
        typeof t !== "object" ||
        !("seed" in t) ||
        !isIndex(t.seed, 2 ** 32) ||
        !("form" in t) ||
        !isIndex(t.form, 2) ||
        !("station" in t) ||
        !("reviewed" in t) ||
        typeof t.reviewed !== "boolean" ||
        !("repeat" in t) ||
        t.repeat !== (index === 2) ||
        !("cases" in t) ||
        !Array.isArray(t.cases)
      )
        return false;
      const items = walk.exams[t.form]!;
      return (
        t.cases.length === items.length &&
        isIndex(t.station, items.length) &&
        t.cases.every((draft: unknown, n: number) =>
          validDraft(draft, items[n]!),
        )
      );
    })
  );
}

export function restore(
  raw: string,
  walks: Walk[],
  revision: number,
): Notebook | undefined {
  try {
    const value: unknown = JSON.parse(raw);
    if (
      !value ||
      typeof value !== "object" ||
      !("revision" in value) ||
      value.revision !== revision ||
      !("journals" in value) ||
      !Array.isArray(value.journals) ||
      value.journals.length > walks.length ||
      !("chapter" in value) ||
      !isIndex(value.chapter, value.journals.length) ||
      !("page" in value)
    )
      return;
    const journals: Journal[] = [];
    for (const [i, journal] of value.journals.entries()) {
      if (!validJournal(journal, walks[i]!)) return;
      journals.push(journal);
    }
    if (!isIndex(value.page, journals[value.chapter]!.frontier + 1)) return;
    return { revision, chapter: value.chapter, page: value.page, journals };
  } catch {
    return;
  }
}
