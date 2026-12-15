import { h } from "../../../js/lib/dom.js";

/** กล่องเทารายการขั้นตอนแบบมีเลข (Figma S13 "ขั้นตอนการตรวจสอบสถานะ") */
export function numberedSteps({ title, items }) {
  return h(
    "div",
    { class: "num-steps" },
    title && h("p", { class: "t-body-medium c-text" }, title),
    h(
      "ol",
      { class: "num-steps__list" },
      items.map((text, i) =>
        h(
          "li",
          { class: "num-steps__item" },
          h("span", { "aria-hidden": "true", class: "num-steps__no t-label" }, String(i + 1)),
          h("span", { class: "t-body c-text" }, text),
        ),
      ),
    ),
  );
}
