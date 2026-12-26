import type { Hunt, Investigation, Walk } from "./model";

// Draw only on Ready. Replaying the seed against the pinned revision restores
// the same scene, even when the user leaves a half-finished question.
export function freshSeed(): number {
  return 1 + Math.floor(Math.random() * 0xffffffff);
}

function deck(seed: number) {
  let state = seed;
  return <T>(list: readonly T[]): T[] => {
    const result = list.slice();
    for (let i = result.length - 1; i > 0; --i) {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      const j = Math.floor((state / 0x100000000) * (i + 1));
      [result[i], result[j]] = [result[j]!, result[i]!];
    }
    return result;
  };
}

export function drawHunt(walk: Walk, task: number, seed: number): Hunt {
  const shuffle = deck(seed);
  const mode = walk.hunts[task]!;
  const count = mode === "odd" ? 3 : mode === "pair" ? 2 : 1;
  const needed = mode === "match" ? count + 1 : count;
  const candidates = shuffle(
    walk.bank.filter((g) => g.photos.length >= needed),
  );
  const group = candidates[0]!;
  const different = shuffle(walk.bank.filter((g) => g !== group));
  const views = shuffle(group.photos);
  const selected = views.slice(0, count);
  // Include each alternative visitor before taking a second view of one of them.
  const others = different.map((g) =>
    shuffle(g.photos).map((photo) => ({
      photo,
      why: g.why,
      match: mode === "odd",
    })),
  );
  const distractors = others
    .flatMap((v) => v[0]!)
    .concat(shuffle(others.flatMap((v) => v.slice(1))));
  const photos = shuffle([
    ...selected.map((photo) => ({
      photo,
      match: mode !== "odd",
      why: group.why,
    })),
    ...distractors.slice(0, 4 - count),
  ]);
  if (mode === "match") {
    return {
      title: "Pick up the trail",
      task: "Study this first photograph. Which one of the four below shows the same kind of track from a different view?",
      reference: views[count]!,
      clue: group.clue,
      photos,
    };
  }
  const title =
    mode === "odd"
      ? "The odd trail out"
      : mode === "pair"
        ? "Two views, one visitor"
        : "Find the trail";
  const taskText =
    mode === "odd"
      ? "Three pictures show the same kind of sign. Find the one that doesn’t belong."
      : mode === "pair"
        ? `Which two photos fit this visitor? Look for ${group.label}.`
        : `Which photo is the best match for ${group.label}?`;
  return { title, task: taskText, clue: group.clue, photos };
}

export function redraw(walk: Walk, task: number, previous: number): number {
  const old = drawHunt(walk, task, previous);
  let next = previous;
  for (let i = 0; i < 80; i++) {
    next = (freshSeed() + i) >>> 0 || 1;
    const sample = drawHunt(walk, task, next);
    if (
      old.clue !== sample.clue &&
      sample.photos.some((p) => !old.photos.some((o) => o.photo === p.photo))
    )
      break;
  }
  return next;
}

export function deal(item: Investigation, seed: number): Investigation {
  const shuffle = deck(seed);
  return {
    ...item,
    options: shuffle(item.options),
    reasons: shuffle(item.reasons),
  };
}
