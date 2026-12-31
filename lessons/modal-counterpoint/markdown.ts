// Pure DOM builder for the subset of Markdown used in lesson pages:
// paragraphs, headings, pipe tables, lists, blockquotes, emphasis, code and
// `[^n]` footnote markers. Never calls innerHTML.

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const INLINE_TOKEN = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[\^\d+\])/g;

export function renderInline(source: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  let lastIndex = 0;
  for (const match of source.matchAll(INLINE_TOKEN)) {
    const at = match.index ?? 0;
    if (at > lastIndex) {
      fragment.append(source.slice(lastIndex, at));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      const strong = el("strong");
      strong.append(renderInline(token.slice(2, -2)));
      fragment.append(strong);
    } else if (token.startsWith("*") && token.endsWith("*")) {
      const em = el("em");
      em.append(renderInline(token.slice(1, -1)));
      fragment.append(em);
    } else if (token.startsWith("`") && token.endsWith("`")) {
      fragment.append(el("code", undefined, token.slice(1, -1)));
    } else if (token.startsWith("[^") && token.endsWith("]")) {
      fragment.append(el("sup", "fn-ref", token.slice(2, -1)));
    }
    lastIndex = at + token.length;
  }
  if (lastIndex < source.length) {
    fragment.append(source.slice(lastIndex));
  }
  return fragment;
}

function splitRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function isSeparatorRow(line: string): boolean {
  const cells = splitRow(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function renderTable(lines: readonly string[]): HTMLTableElement {
  const table = el("table", "data");
  const headCells = splitRow(lines[0] ?? "");
  const sepCells = splitRow(lines[1] ?? "");
  const alignments = sepCells.map((cell) => {
    if (cell.startsWith(":") && cell.endsWith(":")) return "";
    if (cell.endsWith(":")) return "align-right";
    if (cell.startsWith(":")) return "align-left";
    return "";
  });

  const thead = el("thead");
  const headRow = el("tr");
  for (const [i, text] of headCells.entries()) {
    const th = el("th", alignments[i] || undefined);
    th.scope = "col";
    th.append(renderInline(text));
    headRow.append(th);
  }
  thead.append(headRow);
  table.append(thead);

  const tbody = el("tbody");
  for (const rowLine of lines.slice(2)) {
    const tr = el("tr");
    const cells = splitRow(rowLine);
    for (let i = 0; i < headCells.length; i++) {
      const td = el("td", alignments[i] || undefined);
      td.append(renderInline(cells[i] ?? ""));
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(tbody);
  return table;
}

function styleListItemLead(li: HTMLLIElement): void {
  const first = li.firstChild;
  if (first instanceof HTMLElement && first.tagName === "EM") {
    first.className = "lead";
  }
}

export function renderMarkdown(
  source: string,
  hasHeadingAbove: boolean,
): HTMLElement[] {
  const lines = source.split(/\r?\n/);
  const nodes: HTMLElement[] = [];
  let hasSecondLevel = hasHeadingAbove;
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();
    if (trimmed === "") {
      i++;
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.*)$/.exec(trimmed);
    if (headingMatch) {
      const hashes = headingMatch[1] ?? "#";
      const text = headingMatch[2] ?? "";
      const isDeep = hashes.length > 2;
      const tag = isDeep && hasSecondLevel ? "h3" : "h2";
      if (tag === "h2") hasSecondLevel = true;
      const heading = el(tag);
      heading.append(renderInline(text));
      nodes.push(heading);
      i++;
      continue;
    }

    if (
      trimmed.startsWith("|") &&
      i + 1 < lines.length &&
      isSeparatorRow(lines[i + 1] ?? "")
    ) {
      const tableLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) {
        tableLines.push(lines[i] ?? "");
        i++;
      }
      nodes.push(renderTable(tableLines));
      continue;
    }

    if (/^-\s+/.test(trimmed)) {
      const ul = el("ul");
      while (i < lines.length && /^-\s+/.test((lines[i] ?? "").trim())) {
        const itemText = (lines[i] ?? "").trim().replace(/^-\s+/, "");
        const li = el("li");
        li.append(renderInline(itemText));
        styleListItemLead(li);
        ul.append(li);
        i++;
      }
      nodes.push(ul);
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const ol = el("ol");
      while (i < lines.length && /^\d+\.\s+/.test((lines[i] ?? "").trim())) {
        const itemText = (lines[i] ?? "").trim().replace(/^\d+\.\s+/, "");
        const li = el("li");
        li.append(renderInline(itemText));
        styleListItemLead(li);
        ol.append(li);
        i++;
      }
      nodes.push(ol);
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        quoteLines.push((lines[i] ?? "").trim().replace(/^>\s?/, ""));
        i++;
      }
      const blockquote = el("blockquote");
      const p = el("p");
      p.append(renderInline(quoteLines.join(" ")));
      blockquote.append(p);
      nodes.push(blockquote);
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = (lines[i] ?? "").trim();
      if (
        cur === "" ||
        /^(#{1,6})\s+/.test(cur) ||
        cur.startsWith("|") ||
        /^-\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur) ||
        cur.startsWith(">")
      ) {
        break;
      }
      paraLines.push(cur);
      i++;
    }
    const p = el("p");
    p.append(renderInline(paraLines.join(" ")));
    nodes.push(p);
  }

  return nodes;
}
