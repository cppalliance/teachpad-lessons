import type { ScoreBar } from "./model";

const SVG_NS = "http://www.w3.org/2000/svg";

function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
  text?: string,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, String(value));
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

const STEP_MAP: Readonly<Record<string, { step: number; sharp: boolean }>> = {
  D4: { step: 0, sharp: false },
  E4: { step: 1, sharp: false },
  F4: { step: 2, sharp: false },
  G4: { step: 3, sharp: false },
  A4: { step: 4, sharp: false },
  B4: { step: 5, sharp: false },
  C5: { step: 6, sharp: false },
  "C♯5": { step: 6, sharp: true },
  D5: { step: 7, sharp: false },
  E5: { step: 8, sharp: false },
  F5: { step: 9, sharp: false },
  G5: { step: 10, sharp: false },
};

function drawTrebleClef(x: number, staffTop: number, gap: number): SVGGElement {
  const gY = staffTop + 3 * gap;
  const group = svg("g", {
    transform: `translate(${x}, ${gY}) scale(0.54)`,
    class: "score-clef",
  });
  group.append(
    svg("path", {
      d: "M 2 28 C 2 35, -8 37, -10 31 C -11 27, -5 25, -3 28 M 2 28 L 2 -48 C 2 -60, 14 -60, 14 -47 C 14 -32, -14 -16, -14 2 C -14 16, 0 23, 12 18 C 22 14, 23 1, 14 -5 C 5 -10, -5 -3, -3 6 C -2 11, 3 13, 6 11",
    }),
  );
  return group;
}

function drawCutTime(x: number, staffTop: number, gap: number): SVGGElement {
  const cy = staffTop + 2 * gap;
  const group = svg("g", { class: "score-meter" });
  group.append(
    svg("path", {
      d: `M ${x + 5.5} ${cy - 7} A 8 8.5 0 1 0 ${x + 5.5} ${cy + 7}`,
    }),
    svg("line", { x1: x + 0.5, y1: cy - 13, x2: x + 0.5, y2: cy + 13 }),
  );
  return group;
}

function drawWholeNote(
  cx: number,
  cy: number,
  sharp: boolean,
): SVGGElement {
  const group = svg("g", { class: "score-note" });
  if (sharp) {
    group.append(
      svg(
        "text",
        {
          x: cx - 15,
          y: cy + 5.5,
          class: "score-sharp",
        },
        "♯",
      ),
    );
  }
  const head = svg("g", { transform: `translate(${cx}, ${cy})` });
  head.append(
    svg("ellipse", { cx: 0, cy: 0, rx: 6.8, ry: 4.6, class: "note-outer" }),
    svg("ellipse", {
      cx: 0,
      cy: 0,
      rx: 3.3,
      ry: 2.8,
      transform: "rotate(-24)",
      class: "note-inner",
    }),
  );
  group.append(head);
  return group;
}

export function renderScoreSvg(
  bars: readonly ScoreBar[],
  caption: string,
): SVGSVGElement {
  const width = 620;
  const height = 220;
  const gap = 9;
  const topStaff = 32;
  const botStaff = 122;
  const xLeft = 18;
  const xRight = 606;
  const clefEnd = 78;
  const barWidth = (xRight - clefEnd) / Math.max(bars.length, 1);

  const yFor = (staffTop: number, step: number): number =>
    staffTop + 4 * gap + gap / 2 - step * (gap / 2);

  const labelSummary = bars
    .map(
      (b, idx) =>
        `bar ${idx + 1} upper ${b.upper} lower ${b.lower} interval ${b.interval}`,
    )
    .join(", ");

  const root = svg("svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": `Musical score, ${caption}: ${labelSummary}`,
    class: "score-svg",
  });

  for (const [i] of bars.entries()) {
    const bx = (clefEnd + i * barWidth).toFixed(1);
    root.append(
      svg("rect", {
        x: bx,
        y: topStaff - 10,
        width: barWidth.toFixed(1),
        height: botStaff + 4 * gap - topStaff + 22,
        rx: 4,
        class: "score-bar-highlight",
        "data-bar": i,
      }),
    );
  }

  for (const st of [topStaff, botStaff]) {
    for (let line = 0; line < 5; line++) {
      const y = st + line * gap;
      root.append(
        svg("line", {
          x1: xLeft,
          y1: y,
          x2: xRight,
          y2: y,
          class: "score-line",
        }),
      );
    }
    root.append(drawTrebleClef(xLeft + 20, st, gap));
    root.append(drawCutTime(xLeft + 48, st, gap));
  }

  root.append(
    svg("line", {
      x1: xLeft,
      y1: topStaff,
      x2: xLeft,
      y2: botStaff + 4 * gap,
      class: "score-brace",
    }),
  );

  for (let i = 1; i <= bars.length; i++) {
    const x = Number((clefEnd + i * barWidth).toFixed(1));
    if (i < bars.length) {
      root.append(
        svg("line", {
          x1: x,
          y1: topStaff,
          x2: x,
          y2: topStaff + 4 * gap,
          class: "score-barline",
        }),
        svg("line", {
          x1: x,
          y1: botStaff,
          x2: x,
          y2: botStaff + 4 * gap,
          class: "score-barline",
        }),
      );
    } else {
      root.append(
        svg("line", {
          x1: x - 4.5,
          y1: topStaff,
          x2: x - 4.5,
          y2: botStaff + 4 * gap,
          class: "score-barline",
        }),
        svg("line", {
          x1: x,
          y1: topStaff,
          x2: x,
          y2: botStaff + 4 * gap,
          class: "score-endbar",
        }),
      );
    }
  }

  for (const [i, bar] of bars.entries()) {
    const cx = Number((clefEnd + (i + 0.52) * barWidth).toFixed(1));
    const upperSpec = STEP_MAP[bar.upper] ?? { step: 4, sharp: false };
    const lowerSpec = STEP_MAP[bar.lower] ?? { step: 0, sharp: false };
    const uy = yFor(topStaff, upperSpec.step);
    const ly = yFor(botStaff, lowerSpec.step);

    root.append(
      svg(
        "text",
        {
          x: (clefEnd + i * barWidth + 4).toFixed(1),
          y: topStaff - 8,
          class: "score-barnum",
        },
        String(i + 1),
      ),
      drawWholeNote(cx, uy, upperSpec.sharp),
      drawWholeNote(cx, ly, lowerSpec.sharp),
      svg(
        "text",
        {
          x: cx,
          y: botStaff + 4 * gap + 30,
          class:
            bar.interval === "5" || bar.interval === "8"
              ? "score-interval perfect"
              : "score-interval",
        },
        bar.interval,
      ),
    );
  }

  return root;
}
