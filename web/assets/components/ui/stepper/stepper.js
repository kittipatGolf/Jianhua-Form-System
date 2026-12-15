import { cx, h } from "../../../js/lib/dom.js";

/**
 * แถบลำดับขั้น (Figma "Stepper" node 55:79)
 * current: -1 = ยังไม่เริ่ม · 0..n-1 = ขั้นปัจจุบัน · n = ครบทุกขั้น · ขั้นที่ผ่านแล้วกดย้อนกลับได้ถ้ามี href
 */
export function stepper({ steps, current, idleLabel = "ยังไม่เริ่ม", completeLabel = "กรอกครบทุกขั้นแล้ว", ariaLabel }) {
  const total = steps.length;
  const mobileText =
    current < 0 ? idleLabel : current >= total ? completeLabel : `ขั้นที่ ${current + 1}/${total} · ${steps[current].label}`;
  return h(
    "nav",
    { "aria-label": ariaLabel },
    h(
      "ol",
      { class: "stepper__list" },
      steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        const body = [
          h("span", { class: "t-caption stepper__step" }, `ขั้นที่ ${i + 1}`, done && " · กรอกแล้ว"),
          h("span", { class: "t-label stepper__label" }, step.label),
        ];
        return h(
          "li",
          {
            "aria-current": active ? "step" : undefined,
            class: cx("stepper__item", active && "stepper__item--active", done && "stepper__item--done"),
          },
          done && step.href
            ? h("a", { href: step.href, class: "stepper__cell focus-ring" }, body)
            : h("div", { class: "stepper__cell" }, body),
        );
      }),
    ),
    h(
      "div",
      { class: "stepper__mobile" },
      h("p", { class: "t-label c-text" }, mobileText),
      h(
        "div",
        { "aria-hidden": "true", class: "stepper__progress" },
        steps.map((_, i) => h("span", { class: i <= current ? "is-on" : undefined })),
      ),
    ),
  );
}
