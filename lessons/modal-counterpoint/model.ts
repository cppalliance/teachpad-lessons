import chapter1Raw from "./chapter-1.json";
import chapter2Raw from "./chapter-2.json";

export interface QuizOption {
  readonly text: string;
  readonly correct: boolean;
  readonly feedback?: string;
}

export interface BarItem {
  readonly label: string;
  readonly value: number;
  readonly tone: "accent" | "neutral" | "negative";
}

export type PageBlock =
  | { readonly kind: "exposition"; readonly id: string; readonly markdown: string }
  | {
      readonly kind: "bar_chart";
      readonly id: string;
      readonly figure: string;
      readonly caption: string;
      readonly bars: readonly BarItem[];
    }
  | {
      readonly kind: "callout";
      readonly id: string;
      readonly variant: "tip" | "key_idea" | "remember" | "section_complete";
      readonly title?: string;
      readonly markdown: string;
    }
  | {
      readonly kind: "pop_quiz";
      readonly id: string;
      readonly question: string;
      readonly multiple: boolean;
      readonly options: readonly QuizOption[];
    };

export interface ScoreBar {
  readonly upper: string;
  readonly lower: string;
  readonly interval: string;
}

export interface AudioClip {
  readonly id: string;
  readonly label: string;
  readonly bars: readonly { readonly upper?: string; readonly lower?: string }[];
}

export interface LessonPage {
  readonly id: string;
  readonly number: number;
  readonly chapterNumber: number;
  readonly chapterTitle: string;
  readonly chapterOpener: boolean;
  readonly sectionNumber: string;
  readonly sectionTitle: string;
  readonly assistantLead: string;
  readonly blocks: readonly PageBlock[];
  readonly footnotes: readonly string[];
  readonly continueLabel?: string;
  readonly score?: {
    readonly figure: string;
    readonly caption: string;
    readonly afterBlockIndex: number;
    readonly bars: readonly ScoreBar[];
    readonly clips: readonly AudioClip[];
  };
  readonly inlineClips?: ReadonlyMap<number, readonly AudioClip[]>;
  readonly hasSketchpad: boolean;
  readonly showSketchSummary: boolean;
}

interface RawStep {
  readonly tool?: string;
  readonly args?: Record<string, unknown>;
  readonly assistant?: string;
  readonly wait?: string;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function parseBars(raw: unknown): BarItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry) => {
    const item = entry as Record<string, unknown>;
    const tone = item["tone"];
    return {
      label: asString(item["label"]),
      value: typeof item["value"] === "number" ? item["value"] : 0,
      tone:
        tone === "neutral" || tone === "negative" ? tone : ("accent" as const),
    };
  });
}

function parseOptions(raw: unknown): QuizOption[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry) => {
    const item = entry as Record<string, unknown>;
    const feedback = item["feedback"];
    return {
      text: asString(item["text"]),
      correct: item["correct"] === true,
      ...(typeof feedback === "string" ? { feedback } : {}),
    };
  });
}

const SECTION_EXTRAS: Record<
  string,
  {
    score?: Omit<NonNullable<LessonPage["score"]>, "figure"> & {
      figureSuffix: number;
    };
    clipsByBlock?: Record<number, readonly AudioClip[]>;
    hasSketchpad?: boolean;
    showSketchSummary?: boolean;
  }
> = {
  "1.1": {
    clipsByBlock: {
      1: [
        {
          id: "cf-1-1",
          label: "Listen to cantus firmus",
          bars: [
            { lower: "D4" },
            { lower: "F4" },
            { lower: "E4" },
            { lower: "D4" },
            { lower: "G4" },
            { lower: "F4" },
            { lower: "A4" },
            { lower: "G4" },
            { lower: "F4" },
            { lower: "E4" },
            { lower: "D4" },
          ],
        },
      ],
      3: [
        {
          id: "fifth-d-a",
          label: "Play fifth (D + A)",
          bars: [{ lower: "D4", upper: "A4" }],
        },
        {
          id: "third-d-f",
          label: "Play third (D + F)",
          bars: [{ lower: "D4", upper: "F4" }],
        },
      ],
    },
  },
  "1.2": {
    clipsByBlock: {
      0: [
        {
          id: "motion-contrary",
          label: "Play contrary",
          bars: [
            { lower: "E4", upper: "G4" },
            { lower: "D4", upper: "A4" },
          ],
        },
        {
          id: "motion-oblique",
          label: "Play oblique",
          bars: [
            { lower: "D4", upper: "A4" },
            { lower: "F4", upper: "A4" },
          ],
        },
        {
          id: "motion-similar",
          label: "Play similar",
          bars: [
            { lower: "D4", upper: "F4" },
            { lower: "F4", upper: "C5" },
          ],
        },
        {
          id: "motion-parallel",
          label: "Play parallel",
          bars: [
            { lower: "A4", upper: "C5" },
            { lower: "G4", upper: "B4" },
          ],
        },
      ],
    },
  },
  "1.3": {
    score: {
      figureSuffix: 1,
      caption:
        "Fux’s first species Dorian exercise on two treble staves. Numbers below the lower staff count each vertical interval.",
      afterBlockIndex: 0,
      bars: [
        { upper: "A4", lower: "D4", interval: "5" },
        { upper: "A4", lower: "F4", interval: "3" },
        { upper: "G4", lower: "E4", interval: "3" },
        { upper: "A4", lower: "D4", interval: "5" },
        { upper: "B4", lower: "G4", interval: "3" },
        { upper: "C5", lower: "F4", interval: "5" },
        { upper: "C5", lower: "A4", interval: "3" },
        { upper: "B4", lower: "G4", interval: "3" },
        { upper: "D5", lower: "F4", interval: "6" },
        { upper: "C♯5", lower: "E4", interval: "6" },
        { upper: "D5", lower: "D4", interval: "8" },
      ],
      clips: [
        {
          id: "fux-both",
          label: "Play both voices",
          bars: [
            { upper: "A4", lower: "D4" },
            { upper: "A4", lower: "F4" },
            { upper: "G4", lower: "E4" },
            { upper: "A4", lower: "D4" },
            { upper: "B4", lower: "G4" },
            { upper: "C5", lower: "F4" },
            { upper: "C5", lower: "A4" },
            { upper: "B4", lower: "G4" },
            { upper: "D5", lower: "F4" },
            { upper: "C♯5", lower: "E4" },
            { upper: "D5", lower: "D4" },
          ],
        },
        {
          id: "fux-upper",
          label: "Upper voice alone",
          bars: [
            { upper: "A4" },
            { upper: "A4" },
            { upper: "G4" },
            { upper: "A4" },
            { upper: "B4" },
            { upper: "C5" },
            { upper: "C5" },
            { upper: "B4" },
            { upper: "D5" },
            { upper: "C♯5" },
            { upper: "D5" },
          ],
        },
        {
          id: "fux-lower",
          label: "Cantus firmus alone",
          bars: [
            { lower: "D4" },
            { lower: "F4" },
            { lower: "E4" },
            { lower: "D4" },
            { lower: "G4" },
            { lower: "F4" },
            { lower: "A4" },
            { lower: "G4" },
            { lower: "F4" },
            { lower: "E4" },
            { lower: "D4" },
          ],
        },
      ],
    },
  },
  "2.1": {
    clipsByBlock: {
      3: [
        {
          id: "cf-2-1",
          label: "Listen to cantus firmus",
          bars: [
            { lower: "D4" },
            { lower: "G4" },
            { lower: "F4" },
            { lower: "A4" },
            { lower: "G4" },
            { lower: "F4" },
            { lower: "E4" },
            { lower: "D4" },
          ],
        },
      ],
    },
  },
  "2.3": {
    clipsByBlock: {
      1: [
        {
          id: "tritone-b-f",
          label: "Play tritone (B + F)",
          bars: [{ lower: "B3", upper: "F4" }],
        },
        {
          id: "fifth-f-c",
          label: "Play perfect fifth (F + C)",
          bars: [{ lower: "F4", upper: "C5" }],
        },
      ],
    },
  },
  "2.4": {
    score: {
      figureSuffix: 1,
      caption:
        "Our completed eight-bar exercise in the Dorian mode, beginning and ending on an octave.",
      afterBlockIndex: 0,
      bars: [
        { upper: "D5", lower: "D4", interval: "8" },
        { upper: "E5", lower: "G4", interval: "6" },
        { upper: "D5", lower: "F4", interval: "6" },
        { upper: "C5", lower: "A4", interval: "3" },
        { upper: "D5", lower: "G4", interval: "5" },
        { upper: "D5", lower: "F4", interval: "6" },
        { upper: "C♯5", lower: "E4", interval: "6" },
        { upper: "D5", lower: "D4", interval: "8" },
      ],
      clips: [
        {
          id: "worked-both",
          label: "Play both voices",
          bars: [
            { upper: "D5", lower: "D4" },
            { upper: "E5", lower: "G4" },
            { upper: "D5", lower: "F4" },
            { upper: "C5", lower: "A4" },
            { upper: "D5", lower: "G4" },
            { upper: "D5", lower: "F4" },
            { upper: "C♯5", lower: "E4" },
            { upper: "D5", lower: "D4" },
          ],
        },
        {
          id: "worked-upper",
          label: "Upper voice alone",
          bars: [
            { upper: "D5" },
            { upper: "E5" },
            { upper: "D5" },
            { upper: "C5" },
            { upper: "D5" },
            { upper: "D5" },
            { upper: "C♯5" },
            { upper: "D5" },
          ],
        },
      ],
    },
    clipsByBlock: {
      1: [
        {
          id: "student-cf",
          label: "Listen to cantus firmus",
          bars: [
            { lower: "D4" },
            { lower: "F4" },
            { lower: "E4" },
            { lower: "A4" },
            { lower: "G4" },
            { lower: "F4" },
            { lower: "E4" },
            { lower: "D4" },
          ],
        },
      ],
    },
    hasSketchpad: true,
  },
  "2.5": {
    clipsByBlock: {
      0: [
        {
          id: "ans-1",
          label: "Play Answer 1",
          bars: [
            { upper: "A4", lower: "D4" },
            { upper: "D5", lower: "F4" },
            { upper: "C5", lower: "E4" },
            { upper: "C5", lower: "A4" },
            { upper: "E5", lower: "G4" },
            { upper: "D5", lower: "F4" },
            { upper: "C♯5", lower: "E4" },
            { upper: "D5", lower: "D4" },
          ],
        },
        {
          id: "ans-2",
          label: "Play Answer 2",
          bars: [
            { upper: "D5", lower: "D4" },
            { upper: "D5", lower: "F4" },
            { upper: "E5", lower: "E4" },
            { upper: "C5", lower: "A4" },
            { upper: "D5", lower: "G4" },
            { upper: "D5", lower: "F4" },
            { upper: "C♯5", lower: "E4" },
            { upper: "D5", lower: "D4" },
          ],
        },
      ],
      1: [
        {
          id: "mistake-clip",
          label: "Play student exercise",
          bars: [
            { upper: "A4", lower: "D4" },
            { upper: "D5", lower: "F4" },
            { upper: "C5", lower: "E4" },
            { upper: "E5", lower: "A4" },
            { upper: "E5", lower: "G4" },
            { upper: "D5", lower: "F4" },
            { upper: "C♯5", lower: "E4" },
            { upper: "D5", lower: "D4" },
          ],
        },
      ],
    },
    showSketchSummary: true,
  },
};

export const STUDENT_CANTUS = ["D4", "F4", "E4", "A4", "G4", "F4", "E4", "D4"] as const;
export const SKETCH_NOTES = [
  "A4",
  "B4",
  "C5",
  "C♯5",
  "D5",
  "E5",
  "F5",
  "G5",
] as const;

export function buildPages(): readonly LessonPage[] {
  const steps = [...(chapter1Raw as RawStep[]), ...(chapter2Raw as RawStep[])];
  const pages: LessonPage[] = [];
  let chapterNumber = 1;
  let chapterTitle = "";
  const chapterFigures = new Map<number, number>();

  let draft:
    | {
        chapterNumber: number;
        chapterTitle: string;
        chapterOpener: boolean;
        sectionNumber: string;
        sectionTitle: string;
        assistantLead: string;
        blocks: PageBlock[];
        footnotes: string[];
        continueLabel?: string;
      }
    | undefined;

  function flush(): void {
    const current = draft;
    if (!current) return;
    const number = pages.length + 1;
    const sectionKey = current.sectionNumber;
    const extra = SECTION_EXTRAS[sectionKey];
    let score: LessonPage["score"];
    if (extra?.score) {
      const nextFig = (chapterFigures.get(current.chapterNumber) ?? 0) + 1;
      chapterFigures.set(current.chapterNumber, nextFig);
      score = {
        figure: `${current.chapterNumber}.${nextFig}`,
        caption: extra.score.caption,
        afterBlockIndex: extra.score.afterBlockIndex,
        bars: extra.score.bars,
        clips: extra.score.clips,
      };
    }
    const blocks = current.blocks.map((block) => {
      if (block.kind !== "bar_chart") return block;
      const nextFig = (chapterFigures.get(current.chapterNumber) ?? 0) + 1;
      chapterFigures.set(current.chapterNumber, nextFig);
      return { ...block, figure: `${current.chapterNumber}.${nextFig}` };
    });
    const inlineClips = new Map<number, readonly AudioClip[]>();
    if (extra?.clipsByBlock) {
      for (const [idx, list] of Object.entries(extra.clipsByBlock)) {
        inlineClips.set(Number(idx), list);
      }
    }
    pages.push({
      id: `section-${sectionKey.replaceAll(".", "-")}`,
      number,
      chapterNumber: current.chapterNumber,
      chapterTitle: current.chapterTitle,
      chapterOpener: current.chapterOpener,
      sectionNumber: current.sectionNumber,
      sectionTitle: current.sectionTitle,
      assistantLead: current.assistantLead,
      blocks,
      footnotes: current.footnotes,
      ...(current.continueLabel !== undefined
        ? { continueLabel: current.continueLabel }
        : {}),
      ...(score !== undefined ? { score } : {}),
      ...(inlineClips.size > 0 ? { inlineClips } : {}),
      hasSketchpad: extra?.hasSketchpad === true,
      showSketchSummary: extra?.showSketchSummary === true,
    });
    draft = undefined;
  }

  let quizCounter = 0;
  let blockCounter = 0;

  for (const step of steps) {
    if (step.tool === "new_page") {
      flush();
      const args = step.args ?? {};
      const opensChapter = typeof args["chapter_number"] === "number";
      if (opensChapter) {
        chapterNumber = args["chapter_number"] as number;
      }
      if (typeof args["chapter_title"] === "string") {
        chapterTitle = args["chapter_title"];
      }
      draft = {
        chapterNumber,
        chapterTitle,
        chapterOpener: opensChapter,
        sectionNumber: asString(args["section_number"]),
        sectionTitle: asString(args["section_title"]),
        assistantLead: "",
        blocks: [],
        footnotes: [],
      };
      continue;
    }
    if (!draft) continue;
    if (typeof step.assistant === "string" && draft.assistantLead === "") {
      draft.assistantLead = step.assistant;
      continue;
    }
    const args = step.args ?? {};
    switch (step.tool) {
      case "exposition":
        draft.blocks.push({
          kind: "exposition",
          id: `b${++blockCounter}`,
          markdown: asString(args["markdown"]),
        });
        break;
      case "bar_chart":
        draft.blocks.push({
          kind: "bar_chart",
          id: `b${++blockCounter}`,
          figure: "",
          caption: asString(args["caption"]),
          bars: parseBars(args["bars"]),
        });
        break;
      case "tip":
      case "key_idea":
      case "remember":
      case "section_complete": {
        const title = args["title"];
        draft.blocks.push({
          kind: "callout",
          id: `b${++blockCounter}`,
          variant: step.tool,
          ...(typeof title === "string" ? { title } : {}),
          markdown: asString(args["markdown"]),
        });
        break;
      }
      case "pop_quiz":
        draft.blocks.push({
          kind: "pop_quiz",
          id: `q${++quizCounter}`,
          question: asString(args["question"]),
          multiple: args["multiple"] === true,
          options: parseOptions(args["options"]),
        });
        break;
      case "footnote":
        draft.footnotes.push(asString(args["markdown"]));
        break;
      case "continue_button":
        draft.continueLabel = asString(args["label"]);
        break;
      default:
        break;
    }
  }
  flush();
  return pages;
}
