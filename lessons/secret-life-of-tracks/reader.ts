import { picture, zoomPhoto } from "./photo";
import type { Photo, Resident, Study, Walk } from "./model";

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  name: string,
  text = "",
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = name;
  node.textContent = text;
  return node;
}

export function button(
  text: string,
  action: () => void,
  style = "action",
): HTMLButtonElement {
  const control = el("button", style, text);
  control.type = "button";
  control.addEventListener("click", action);
  return control;
}

export function enlarge(photo: Photo, caption: string): void {
  const layer = el("dialog", "magnify");
  const close = button("Close", () => layer.close(), "subtle");
  const image = picture(photo);
  image.style.setProperty("--ratio", image.style.aspectRatio);
  const view = el("div", "zoom-view");
  let zoom = false;
  const scale = button(
    "Zoom in",
    () => {
      zoom = !zoom;
      scale.textContent = zoom ? "Fit photo" : "Zoom in";
      zoomPhoto(view, image, zoom ? 2 : 1);
    },
    "subtle",
  );
  const bar = el("div", "toolbar");
  bar.append(el("strong", "", caption), scale, close);
  view.append(image);
  layer.append(bar, view);
  layer.addEventListener("close", () => layer.remove(), { once: true });
  document.body.append(layer);
  layer.showModal();
}

export function plate(photo: Photo, label: string): HTMLElement {
  const figure = el("figure", "plate");
  const open = button("", () => enlarge(photo, label), "open-photo");
  open.setAttribute("aria-label", "Enlarge photograph. " + photo.alt);
  open.append(picture(photo));
  const caption = el("figcaption", "caption");
  caption.append(
    el("span", "", photo.credit ?? "Photographic reconstruction"),
    button("Enlarge", () => enlarge(photo, label), "link"),
  );
  figure.append(open, caption);
  return figure;
}

export function arrival(
  walk: Walk,
  open: (index: number) => void,
): HTMLElement {
  const view = el("section", "arrival");
  const hero = el("div", "hero");
  const landscape = el("div", "landscape");
  landscape.append(picture(walk.opening));
  const name = el("div", "hero-title");
  name.append(
    el("p", "eyebrow", walk.place + " · " + walk.season),
    el("h2", "", walk.title),
  );
  hero.append(landscape, name);
  const cast = el("div", "cast");
  for (const [i, resident] of walk.residents.entries()) {
    const pin = button(String(i + 1), () => open(i), "discover");
    if (resident.position[1] > 60) pin.classList.add("foreground");
    pin.style.left = resident.position[0] + "%";
    pin.style.top = resident.position[1] + "%";
    pin.setAttribute("aria-label", "Meet " + resident.name);
    landscape.append(pin);
    const card = button("", () => open(i), "portrait-link");
    card.append(picture(resident.portrait), el("span", "", resident.name));
    cast.append(card);
  }
  const meta = el("div", "caption");
  meta.append(
    el("span", "", "Reconstructed scene · separate sightings"),
    button("Enlarge", () => enlarge(walk.opening, walk.place), "link"),
  );
  view.append(hero, meta, el("p", "intro", walk.intro), cast);
  return view;
}

export function portrait(resident: Resident, back: () => void): HTMLElement {
  const panel = el("section", "spread");
  const copy = el("div", "copy");
  const card = el("aside", "fact");
  card.append(
    el("span", "eyebrow", "One thing to remember"),
    el("p", "", resident.fact),
  );
  copy.append(
    el("p", "latin", resident.latin),
    el("h2", "", resident.name),
    el("p", "", resident.detail),
    card,
    button("Meet all the animals", back, "link"),
  );
  panel.append(plate(resident.portrait, resident.name), copy);
  return panel;
}

export function lesson(
  study: Study,
  resident: Resident | undefined,
  showAlternate: (second: boolean) => void,
): HTMLElement {
  const panel = el("section", "spread");
  const copy = el("div", "copy");
  const area = el("div", "photos");
  const observation = el("p", "", study.body);
  area.append(plate(study.photo, study.title));
  if (resident) copy.append(el("p", "eyebrow", resident.name));
  copy.append(el("h2", "", study.title), observation);
  const other = study.alternate;
  if (other) {
    let second = false;
    const toggle = button(
      other.label,
      () => {
        second = !second;
        area.replaceChildren(
          plate(second ? other.photo : study.photo, study.title),
        );
        observation.textContent = second ? other.body : study.body;
        toggle.textContent = second ? "First view" : other.label;
        showAlternate(second);
      },
      "subtle",
    );
    copy.append(toggle);
  }
  if (study.detail) copy.append(el("aside", "fact", study.detail));
  panel.append(area, copy);
  return panel;
}
