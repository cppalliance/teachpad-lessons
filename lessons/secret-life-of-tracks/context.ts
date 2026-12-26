import { deal, drawHunt } from "./draw";
import type { Investigation, Photo, Walk } from "./model";
import type { Draft, Journal, Page } from "./notebook";

export interface TutorPage {
  id: string;
  number: number;
  title: string;
  system: string;
  user: string;
}

function view(photo: Photo): string {
  const file = photo.file.replace(/\.jpg$/, "");
  return photo.frame ? file + "." + (photo.frame[2] + 1) : file;
}

// Only send what the reader can use. Quiz alt text, clues and grading data
// can identify the visitor even when no answer has been selected.
function worksheet(item: Investigation, draft: Draft): string[] {
  const count = item.targets.reduce((n, target) => n + target.areas.length, 0);
  const answered = draft.pins.filter((pin) => pin.label && pin.reason).length;
  return [
    "Photograph " + view(item.photo),
    item.task,
    "Labels in order — " + item.options.map((option) => option.label).join(" / "),
    item.reasonPrompt ?? "What do you see here?",
    item.reasons.join(" / "),
    `Pins placed ${draft.pins.length} of ${count}. Answers filled in for ${answered}. ` +
      (draft.checked ? "Feedback is open." : "One tap per requested spot, then a label and evidence for each pin below."),
  ];
}

export function tutorPage(
  walk: Walk,
  page: Page,
  journal: Journal,
  state: { number: number; alternate: boolean; review: boolean },
): TutorPage {
  function describe(
    key: string,
    heading: string,
    advice: string,
    ...text: string[]
  ): TutorPage {
    const title = `${walk.biome} · ${heading}`;
    return {
      id: walk.id + "." + key,
      number: state.number,
      title,
      system: [
        state.review
          ? "Expert review. Help the reviewer assess clarity. All pages are open and nothing counts toward progress."
          : "Tutor the reader on this page. Let them make their own observations.",
        title + ". " + advice,
        "The photo references identify views only. You cannot see the images. Never draw tracks in text.",
      ].join(" "),
      user: [walk.place + " · " + walk.season, title, ...text].join("\n"),
    };
  }
  switch (page.kind) {
    case "arrival":
      return describe("arrival", walk.title,
        "Invite a reader to tap an animal or choose Next. Explain that the scene combines separate sightings.",
        walk.intro, "Opening view " + view(walk.opening),
        walk.residents.map((animal) => animal.name).join(", "));
    case "portrait": {
      const animal = page.resident;
      return describe("portrait." + view(animal.portrait), animal.name,
        "Use the fact card to link the animal’s appearance and behavior. Answer directly without quizzing.",
        animal.latin, animal.detail, animal.fact, animal.portrait.alt);
    }
    case "lesson": {
      const { study, resident } = page;
      const other = state.alternate ? study.alternate : undefined;
      const photo = other?.photo ?? study.photo;
      const sequence = resident ? resident.studies : walk.comparisons;
      const group = resident ? view(resident.portrait) : "compare";
      const key = `study.${group}.${sequence.indexOf(study) + 1}`;
      return describe(key + (other ? ".alternate" : ""),
        [resident?.name, study.title, other?.label].filter(Boolean).join(" · "),
        study.alternate
          ? "Compare the two views. Ask what stayed visible when the perspective changed."
          : "Explain the observation in plain language. Separate visible details from what a tracker can infer.",
        "View " + view(photo) + " — " + photo.alt, other?.body ?? study.body, study.detail ?? "");
    }
    case "hunt": {
      const round = journal.hunts[page.task]!;
      const key = "hunt." + (page.task + 1);
      const title = "Photo hunt " + (page.task + 1);
      if (!round.seed)
        return describe(key, title,
          "Explain that the photos are drawn when the reader selects I’m ready.",
          "Four-photo comparison. No photographs drawn yet.");
      const hunt = drawHunt(walk, page.task, round.seed);
      const photos = hunt.photos.map(({ photo }) => view(photo));
      if (hunt.reference) photos.unshift(view(hunt.reference));
      return describe(key + "." + photos.join("-"),
        [title, hunt.title, photos.join(" / ")].join(" · "),
        "Clarify the selection rule. Suggest comparing a repeated feature. Never choose, eliminate or confirm a photograph.",
        hunt.task, (hunt.reference ? "Reference then photos" : "Photos") + " in order — " + photos.join(", "),
        `${round.picks.length} selected. ${round.checked ? "Feedback is open." : "Awaiting check."}`);
    }
    case "practice": {
      const set = journal.practices[page.task]!;
      const key = "practice." + (page.task + 1);
      const title = "Practice " + (page.task + 1);
      if (!set.seed)
        return describe(key, title,
          "Explain how to place, move and remove a pin, then choose evidence for it.",
          "Select I’m ready to draw a photograph.");
      const item = deal(walk.practice[page.task]![set.form], set.seed);
      const form = set.form ? "B" : "A";
      return describe(key + "." + form, `${title}${form} · ${item.title}`,
        "Explain the pin counter. Invite one comparison before offering a hint. Never choose a location, label or reason.",
        ...worksheet(item, set.cases[set.form]!));
    }
    case "exam": {
      const trial = journal.exams.at(-1);
      if (!trial)
        return describe("exam", "Field exam",
          "Explain submission and the effect of a clue. Do not suggest answers.",
          "Select I’m ready to see the first scene. No exam has started.");
      const form = trial.form ? "B" : "A";
      const key = "exam." + form;
      const title = "Field exam " + form;
      const items = walk.exams[trial.form];
      if (trial.reviewed)
        return describe(key + ".feedback", title + " · Feedback",
          "Discuss the observations and feedback the reader shares. Do not infer a score or reveal the other form.",
          ...items.map((item, i) => `Scene ${i + 1} · ${item.title} · ${view(item.photo)}`));
      const scene = trial.station + 1;
      const item = deal(items[trial.station]!, trial.seed + trial.station);
      return describe(key + "." + scene, `${title} · Scene ${scene} · ${item.title}`,
        "Explain the controls and task wording only. Do not give hints, pin locations or answers. Get a clue makes a student attempt practice.",
        `Scene ${scene} of ${items.length}. Feedback comes after submitting all scenes.`,
        ...worksheet(item, trial.cases[trial.station]!));
    }
    case "report":
      return describe("report", "Field report",
        "Invite reflection on a detail that changed the reading. Do not infer a score.",
        walk.takeaway, state.review ? "Report preview. No student work." : "Submitted evidence and field notes.");
  }
}
