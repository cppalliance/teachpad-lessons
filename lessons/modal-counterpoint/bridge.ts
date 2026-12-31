import manifest from "./manifest.json";
import type { TutorPage } from "./context";

const storageKey = `${manifest.id}/revision-${manifest.revision}`;
let host: MessagePort | undefined;
let pageContext = false;
let review = false;

export function publish(
  previous: boolean,
  next: boolean,
  place: string,
  serialize: () => string,
  page: () => TutorPage,
): boolean {
  const checkpoint = review ? "" : serialize();
  if (host) {
    if (checkpoint.length > 65536) return false;
    const state = { previous, next, place, checkpoint };
    host.postMessage(pageContext ? { ...state, page: page() } : state);
    return true;
  }
  if (review) return true;
  try {
    sessionStorage.setItem(storageKey, checkpoint);
    return true;
  } catch {
    return false;
  }
}

export function connect(
  start: (raw: string, review: boolean) => void,
  navigate: (by: 1 | -1) => void,
): void {
  if (window === window.parent) {
    let raw = "";
    try {
      raw = sessionStorage.getItem(storageKey) ?? "";
    } catch {
      /* Storage is optional in a standalone file preview. */
    }
    start(raw, false);
    return;
  }
  window.addEventListener("message", (event: MessageEvent<unknown>) => {
    const message = event.data;
    if (
      host ||
      event.source !== window.parent ||
      !event.ports[0] ||
      message === null ||
      typeof message !== "object" ||
      !("type" in message) ||
      message.type !== "teachpad:start" ||
      !("checkpoint" in message) ||
      typeof message.checkpoint !== "string"
    ) {
      return;
    }
    host = event.ports[0];
    host.onmessage = (command: MessageEvent<unknown>) => {
      if (command.data === "previous") navigate(-1);
      if (command.data === "next") navigate(1);
    };
    pageContext = "pageContext" in message && message.pageContext === true;
    review = "review" in message && message.review === true;
    start(review ? "" : message.checkpoint, review);
  });
}
