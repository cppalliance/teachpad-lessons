/** Filenames are relative to web/images. A frame selects a cell in a photographic plate. */
export interface Photo {
  file: string;
  alt: string;
  frame?: [columns: number, rows: number, cell: number];
  width?: number;
  height?: number;
  credit?: string;
}

/** Center and half extents in percent of the displayed photograph. */
export type Area = [x: number, y: number, rx: number, ry: number];

export interface Investigation {
  title: string;
  task: string;
  clue: string;
  photo: Photo;
  options: { label: string; portrait?: Photo }[];
  reasonPrompt?: string;
  reasons: string[];
  targets: { label: string; reason: string; areas: Area[]; explain: string }[];
  decoys?: Area[];
}

export interface Pin {
  x: number;
  y: number;
  label: string;
  reason: string;
}

export interface Resident {
  name: string;
  latin: string;
  portrait: Photo;
  detail: string;
  fact: string;
  /** Discovery position in percent of the complete opening photo. */
  position: [number, number];
  studies: Study[];
}

export interface Study {
  title: string;
  body: string;
  photo: Photo;
  detail?: string;
  alternate?: { photo: Photo; label: string; body: string };
}

/** Four photographic alternatives. One or several can be supported. */
export interface Hunt {
  title: string;
  task: string;
  clue: string;
  reference?: Photo;
  photos: { photo: Photo; match: boolean; why: string }[];
}

export interface Walk {
  id: string;
  biome: string;
  title: string;
  place: string;
  season: string;
  opening: Photo;
  intro: string;
  residents: Resident[];
  comparisons: Study[];
  bank: { label: string; clue: string; why: string; photos: Photo[] }[];
  hunts: ("find" | "pair" | "odd" | "match")[];
  practice: [Investigation, Investigation][];
  exams: [Investigation[], Investigation[]];
  takeaway: string;
  references: [string, string][];
}
