import { SKETCH_NOTES, STUDENT_CANTUS } from "./model";
import type { LessonPage, QuizOption } from "./model";

export interface ChoiceAttempt {
  readonly picks: readonly number[];
  readonly correct: boolean;
}

export type OptionState = "open" | "disabled" | "right";

export interface OptionShown {
  readonly state: OptionState;
  readonly checked: boolean;
}

export interface ChoiceShown {
  readonly solved: boolean;
  readonly missing: boolean;
  readonly options: readonly OptionShown[];
  readonly feedback: readonly string[];
}

export interface Notebook {
  revision: number;
  page: number;
  frontier: number;
  attempts: Record<string, ChoiceAttempt[]>;
  sketch: string[];
}

export function showChoice(
  options: readonly QuizOption[],
  multiple: boolean,
  attempts: readonly ChoiceAttempt[],
): ChoiceShown {
  const latest = attempts.at(-1);
  const solved = latest?.correct === true;
  const inLatest = (index: number): boolean =>
    latest !== undefined && latest.picks.includes(index);

  const shownOptions: OptionShown[] = options.map((option, index) => {
    const wasPicked = attempts.some((attempt) => attempt.picks.includes(index));
    let state: OptionState = "open";
    if (solved && option.correct) {
      state = "right";
    } else if (wasPicked && !option.correct) {
      state = "disabled";
    }
    const checked = option.correct && (solved || (multiple && inLatest(index)));
    return { state, checked };
  });

  const missing =
    multiple &&
    !solved &&
    latest !== undefined &&
    options.some((option, index) => option.correct && !inLatest(index));

  const feedback: string[] =
    latest === undefined
      ? []
      : latest.picks.flatMap((index) => {
          const option = options[index];
          if (option === undefined) return [];
          if (!latest.correct && option.correct) return [];
          return option.feedback !== undefined ? [option.feedback] : [];
        });

  return {
    solved,
    missing,
    options: shownOptions,
    feedback,
  };
}

export function judgePicks(
  options: readonly QuizOption[],
  multiple: boolean,
  attempts: readonly ChoiceAttempt[],
  rawPicks: readonly number[],
): ChoiceAttempt | undefined {
  const shown = showChoice(options, multiple, attempts);
  if (shown.solved) return undefined;

  const unique = [...new Set(rawPicks)].sort((a, b) => a - b);
  if (unique.length === 0) return undefined;
  if (!multiple && unique.length > 1) return undefined;

  for (const pick of unique) {
    const opt = shown.options[pick];
    if (opt === undefined || opt.state === "disabled") return undefined;
  }

  const correct = options.every(
    (option, index) => option.correct === unique.includes(index),
  );
  return { picks: unique, correct };
}

export function isPagePassed(page: LessonPage, book: Notebook): boolean {
  for (const block of page.blocks) {
    if (block.kind !== "pop_quiz") continue;
    const history = book.attempts[block.id] ?? [];
    if (history.at(-1)?.correct !== true) return false;
  }
  return true;
}

export function freshNotebook(revision: number): Notebook {
  return {
    revision,
    page: 0,
    frontier: 0,
    attempts: {},
    sketch: STUDENT_CANTUS.map(() => ""),
  };
}

export function restoreNotebook(
  raw: string,
  pages: readonly LessonPage[],
  revision: number,
): Notebook | undefined {
  if (raw === "") return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return undefined;
  }
  const obj = parsed as Record<string, unknown>;
  if (obj["revision"] !== revision) return undefined;
  const page = obj["page"];
  const frontier = obj["frontier"];
  if (
    typeof page !== "number" ||
    !Number.isInteger(page) ||
    page < 0 ||
    page >= pages.length ||
    typeof frontier !== "number" ||
    !Number.isInteger(frontier) ||
    frontier < page ||
    frontier >= pages.length
  ) {
    return undefined;
  }

  const quizLookup = new Map<
    string,
    { options: readonly QuizOption[]; multiple: boolean }
  >();
  for (const p of pages) {
    for (const block of p.blocks) {
      if (block.kind === "pop_quiz") {
        quizLookup.set(block.id, {
          options: block.options,
          multiple: block.multiple,
        });
      }
    }
  }

  const attempts: Record<string, ChoiceAttempt[]> = {};
  const rawAttempts = obj["attempts"];
  if (
    rawAttempts !== null &&
    typeof rawAttempts === "object" &&
    !Array.isArray(rawAttempts)
  ) {
    for (const [quizId, list] of Object.entries(
      rawAttempts as Record<string, unknown>,
    )) {
      const spec = quizLookup.get(quizId);
      if (!spec || !Array.isArray(list)) continue;
      const replayed: ChoiceAttempt[] = [];
      for (const item of list) {
        if (item === null || typeof item !== "object") return undefined;
        const picks = (item as Record<string, unknown>)["picks"];
        if (
          !Array.isArray(picks) ||
          !picks.every((n): n is number => typeof n === "number" && Number.isInteger(n))
        ) {
          return undefined;
        }
        const judged = judgePicks(spec.options, spec.multiple, replayed, picks);
        if (!judged) return undefined;
        replayed.push(judged);
      }
      if (replayed.length > 0) {
        attempts[quizId] = replayed;
      }
    }
  }

  const allowedNotes = new Set<string>(["", ...SKETCH_NOTES]);
  const rawSketch = obj["sketch"];
  const sketch = STUDENT_CANTUS.map((_, index) => {
    if (!Array.isArray(rawSketch)) return "";
    const val = rawSketch[index];
    return typeof val === "string" && allowedNotes.has(val) ? val : "";
  });

  return {
    revision,
    page,
    frontier,
    attempts,
    sketch,
  };
}
