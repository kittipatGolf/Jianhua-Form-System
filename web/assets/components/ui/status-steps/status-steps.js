import { h } from "../../../js/lib/dom.js";
import { badge } from "../badge/badge.js";

/** รายการสถานะ 3 ขั้น · items: [{ title, description?, badge: { text, tone } }] */
export function statusSteps({ items = [] } = {}) {
  return h(
    "ol",
    { class: "status-steps" },
    items.map((entry, index) =>
      h(
        "li",
        { class: "status-steps__item" },
        h("span", { "aria-hidden": "true", class: "status-steps__no t-label" }, String(index + 1)),
        h(
          "div",
          { class: "status-steps__text" },
          h("p", { class: "t-body-medium c-text" }, entry.title),
          entry.description && h("p", { class: "t-secondary c-muted" }, entry.description),
        ),
        badge({ ...entry.badge, size: "status", dot: false }),
      ),
    ),
  );
}
