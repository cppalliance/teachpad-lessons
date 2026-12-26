import { id, revision } from "./manifest.json";
import type { TutorPage } from "./context";

const key = `${id}/revision-${revision}`;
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
  try {
    sessionStorage.setItem(key, checkpoint);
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
      raw = sessionStorage.getItem(key) ?? "";
    } catch {
      /* Storage is optional in a file preview. */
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
      !message ||
      typeof message !== "object" ||
      !("type" in message) ||
      message.type !== "teachpad:start" ||
      !("checkpoint" in message) ||
      typeof message.checkpoint !== "string"
    )
      return;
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
