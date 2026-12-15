import { cx, h } from "../../../js/lib/dom.js";

/** ป้ายขนาดเล็ก · tone: primary | success | warning | danger | neutral · size: md | sm | status */
export function badge({ text, tone = "primary", size = "md", style = "subtle", dot = true } = {}) {
  return h(
    "span",
    { class: cx("badge", `badge--${tone}`, style !== "subtle" && `badge--${style}`, size !== "md" && `badge--${size}`) },
    dot && h("span", { "aria-hidden": "true", class: "badge__dot" }),
    text,
  );
}
