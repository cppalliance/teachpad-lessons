import type { Area, Investigation, Photo, Resident, Walk } from "./model";
import catalog from "./catalog.json";

const files: Record<string, { width: number; height: number; credit: string }> =
  catalog;

export function image(id: string, alt: string): Photo {
  const asset = files[id];
  if (!asset) throw new Error("Unknown photograph " + id);
  return { file: id + ".jpg", alt, ...asset };
}

/** One file can be a contact sheet. Each exposure is displayed on its own. */
export function frame(
  master: Photo,
  index: number,
  alt: string,
  columns = 2,
  rows = 2,
): Photo {
  return { ...master, alt, frame: [columns, rows, index] };
}

export interface Species {
  name: string;
  latin: string;
  portrait: Photo;
  position: [number, number];
  detail: string;
  fact: string;
  movement: [title: string, photo: Photo, body: string];
  print: [title: string, photo: Photo, body: string];
  angle: [photo: Photo, body: string];
  trail: [title: string, photo: Photo, body: string];
}

/** Keep introductions together, including the small observation worth remembering. */
export function resident(guide: Species): Resident {
  const {
    name,
    latin,
    portrait,
    position,
    detail,
    fact,
    movement,
    print,
    angle,
    trail,
  } = guide;
  return {
    name,
    latin,
    portrait,
    position,
    detail,
    fact,
    studies: [
      { title: movement[0], photo: movement[1], body: movement[2] },
      {
        title: print[0],
        photo: print[1],
        body: print[2],
        alternate: { photo: angle[0], body: angle[1], label: "Change angle" },
      },
      { title: trail[0], photo: trail[1], body: trail[2] },
    ],
  };
}

export type Visitor = {
  label: string;
  portrait: Photo;
  sign: string;
  why: string;
  hint: string;
  choices: Photo[];
};

export function collection(visitors: Visitor[]): Walk["bank"] {
  return visitors.map((v) => ({
    label: v.label,
    clue: v.hint,
    why: v.why,
    photos: v.choices,
  }));
}

export interface Marker {
  visitor: Visitor;
  areas: Area[];
  explain?: string;
}

export interface Scene {
  title: string;
  photo: Photo;
  task: string;
  clue: string;
  marks: Marker[];
  decoys: Area[];
  unknown?: { area: Area; why: string };
}

/** Visitors are deliberately reusable, including those absent from this scene. */
export function trace(visitors: Visitor[], scene: Scene): Investigation {
  const { title, photo, task, clue, marks, decoys, unknown } = scene;
  const options: Investigation["options"] = visitors.map((v) => ({
    label: v.label,
    portrait: v.portrait,
  }));
  const reasons = visitors.map((v) => v.sign);
  const targets = marks.map((m) => ({
    label: m.visitor.label,
    reason: m.visitor.sign,
    areas: m.areas,
    explain: m.explain ?? m.visitor.why,
  }));
  const label = "Unresolved",
    reason = "No diagnostic pattern remains";
  options.push({ label });
  reasons.push(reason);
  if (unknown)
    targets.push({
      label,
      reason,
      areas: [unknown.area],
      explain: unknown.why,
    });
  return { title, photo, task, clue, options, reasons, targets, decoys };
}
