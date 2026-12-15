import { cx, h } from "../../../js/lib/dom.js";

/** ป้ายขนาดเล็ก · tone: primary (ฝั่งผู้ปกครองใช้แค่ตัวนี้) · size: md | sm */
export function badge({ text, tone = "primary", size = "md", dot = true } = {}) {
  return h(
    "span",
    { class: cx("badge", `badge--${tone}`, size === "sm" && "badge--sm") },
    dot && h("span", { "aria-hidden": "true", class: "badge__dot" }),
    text,
  );
}
