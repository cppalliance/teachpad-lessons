import { STUDENT_CANTUS } from "./model";
import type { LessonPage, PageBlock } from "./model";
import type { Notebook } from "./quiz";

export interface TutorPage {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly system: string;
  readonly user: string;
}

function letter(index: number): string {
  return `${String.fromCodePoint(65 + index)}.`;
}

// Describe visible blocks without answer keys or prewritten option feedback.
function describeBlock(block: PageBlock, book: Notebook, review: boolean): string {
  switch (block.kind) {
    case "exposition":
      return block.markdown;
    case "bar_chart":
      return `Figure ${block.figure} (${block.caption}): ${block.bars.map((b) => `${b.label}=${b.value}`).join(", ")}`;
    case "callout":
      return `[${block.title ?? block.variant}] ${block.markdown}`;
    case "pop_quiz": {
      const choices = block.options
        .map((opt, idx) => `${letter(idx)} ${opt.text}`)
        .join(" / ");
      const history = review ? [] : (book.attempts[block.id] ?? []);
      const solved = history.at(-1)?.correct === true;
      const status = review
        ? "Preview open."
        : solved
          ? "Quiz solved."
          : history.length > 0
            ? `${history.length} attempt(s) so far; awaiting solution.`
            : "Unanswered.";
      return [
        `Pop Quiz: ${block.question}`,
        ...(block.multiple ? ["Select all that apply."] : []),
        `Choices: ${choices}`,
        status,
      ].join("\n");
    }
  }
}

export function buildTutorPage(
  page: LessonPage,
  book: Notebook,
  review: boolean,
): TutorPage {
  const title =
    `Chapter ${page.chapterNumber} · ${page.sectionNumber} ${page.sectionTitle}`.slice(
      0,
      160,
    );
  const systemParts = [
    review
      ? "Expert review. Help the reviewer evaluate clarity, pacing and musical accuracy. All sections are open and nothing counts toward student progress."
      : "Coach the student on this page of Modal Counterpoint. Invite them to count letter names or trace voice directions before hinting. Never reveal an unanswered quiz choice.",
    page.assistantLead ? `Author lead for this page: ${page.assistantLead}` : "",
  ].filter(Boolean);

  const userParts: string[] = [
    `${page.chapterTitle} — ${page.sectionNumber} ${page.sectionTitle}`,
  ];
  for (const block of page.blocks) {
    userParts.push(describeBlock(block, book, review));
  }
  if (!review && (page.hasSketchpad || page.showSketchSummary)) {
    const filled = book.sketch.some((note) => note !== "");
    if (filled) {
      const pairs = STUDENT_CANTUS.map(
        (low, idx) => `Bar ${idx + 1}: ${book.sketch[idx] || "?"}/${low}`,
      ).join(", ");
      userParts.push(`Student sketch: ${pairs}`);
    }
  }
  if (page.footnotes.length > 0) {
    userParts.push(`Footnotes: ${page.footnotes.join(" | ")}`);
  }

  return {
    id: page.id,
    number: page.number,
    title,
    system: systemParts.join(" ").slice(0, 2000),
    user: userParts.join("\n\n").slice(0, 4000),
  };
}
