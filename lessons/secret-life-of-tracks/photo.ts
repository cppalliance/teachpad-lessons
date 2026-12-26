import type { Photo } from "./model";

/** Keep the point under the middle of the viewport still, even after a pan. */
export function zoomPhoto(view: HTMLElement, content: HTMLElement, scale: number): void {
  const focus = (start: number, visible: number, size: number) =>
    size > visible ? (start + visible / 2) / size : 0.5;
  const x = focus(view.scrollLeft, view.clientWidth, content.offsetWidth);
  const y = focus(view.scrollTop, view.clientHeight, content.offsetHeight);
  content.style.setProperty("--zoom", String(scale));
  view.scrollLeft = x * content.offsetWidth - view.clientWidth / 2;
  view.scrollTop = y * content.offsetHeight - view.clientHeight / 2;
}

/** Display the entire source, or a named exposure on a photographic contact sheet. */
export function picture(photo: Photo): HTMLElement {
  const el = document.createElement("span");
  el.className = "photo";
  const image = document.createElement("img");
  const [cols, rows, index] = photo.frame ?? [1, 1, 0];
  const width = photo.width ?? 1536;
  const height = photo.height ?? 1024;
  el.style.aspectRatio = String(width / cols / (height / rows));
  image.style.width = cols * 100 + "%";
  image.style.height = rows * 100 + "%";
  image.style.left = -(index % cols) * 100 + "%";
  image.style.top = -Math.floor(index / cols) * 100 + "%";
  image.draggable = false;
  image.src = "images/" + photo.file;
  image.width = width;
  image.height = height;
  image.alt = photo.alt;
  el.append(image);
  return el;
}
