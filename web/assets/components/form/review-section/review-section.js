/** กลุ่มสรุปข้อมูลแบบพับได้ (Figma S10 ReviewSummary) และรายการ ป้าย–ค่า */
import { cx, h, icon, uid } from "../../../js/lib/dom.js";

/** รายการ ป้าย–ค่า: ป้ายซ้าย 260px (มือถือป้ายอยู่บน) · ค่าว่างแสดง "–" */
export function reviewList({ heading, items }) {
  return h(
    "div",
    { class: "review-list" },
    heading && h("h4", { class: "review-list__heading t-body-medium c-text" }, heading),
    h(
      "dl",
      {},
      items.map((item) =>
        h(
          "div",
          { class: "review-list__item" },
          h("dt", { class: "t-secondary c-muted" }, item.label),
          h("dd", { class: "t-body c-text" }, item.value === undefined || item.value === null || item.value === "" ? "–" : item.value),
        ),
      ),
    ),
  );
}

/** หัวข้อ · ลิงก์ "แก้ไข" · ลูกศรพับ/กาง · collapsible = false เปิดตลอด (หน้าพิมพ์) */
export function reviewSection({ title, editHref, editLabel = "แก้ไข", collapsible = true, children }) {
  const contentId = uid("review");
  let open = true;
  const content = h("div", { id: contentId, class: "review-section__content" }, children);
  const section = h("section", { class: cx("review-section", "review-section--open") });
  const toggleButton = collapsible
    ? h("button", { type: "button", "aria-expanded": "true", "aria-controls": contentId, class: "review-section__toggle focus-ring" }, title)
    : null;
  const toggle = () => {
    open = !open;
    content.hidden = !open;
    section.classList.toggle("review-section--open", open);
    toggleButton.setAttribute("aria-expanded", String(open));
  };
  toggleButton?.addEventListener("click", toggle);

  section.append(
    h(
      "div",
      { class: "review-section__head" },
      h("h3", { class: "review-section__title t-body-medium c-text" }, toggleButton ?? title),
      editHref && h("a", { href: editHref, class: "review-section__edit t-body-medium focus-ring" }, editLabel),
      // ปุ่มลูกศรซ้ำกับปุ่มหัวข้อ: ให้กดได้ด้วยเมาส์ แต่ไม่อยู่ในลำดับ tab
      collapsible &&
        h("button", { type: "button", tabIndex: -1, "aria-hidden": "true", class: "review-section__chevron", onClick: toggle }, icon("chevron-down")),
    ),
    content,
  );
  return section;
}
