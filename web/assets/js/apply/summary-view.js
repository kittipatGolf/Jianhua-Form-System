/** วาดสรุปใบสมัคร 4 ขั้น (S10 และหน้าพิมพ์) */
import { reviewList, reviewSection } from "../../components/form/review-section/review-section.js";
import { h, replace } from "../lib/dom.js";
import { stepHref } from "./steps.js";
import { buildApplicationSummary } from "./summary.js";

/** สรุป 4 ขั้น (พับได้ · ลิงก์ "แก้ไข" กลับไปขั้นนั้น) */
export function renderSummary(container, data, options, { print = false } = {}) {
  // จำว่ากลุ่มไหนพับอยู่ ให้วาดใหม่แล้วไม่เด้งกลับ
  const closed = new Set(
    [...container.querySelectorAll(".review-section:not(.review-section--open)")].map((s) => s.dataset.slug),
  );
  replace(
    container,
    buildApplicationSummary(data, options).map((section) => {
      const el = reviewSection({
        title: section.title,
        editHref: print ? undefined : stepHref(section.slug),
        collapsible: !print,
        children: h("div", { class: "review-groups" }, section.groups.map((g) => reviewList(g))),
      });
      el.dataset.slug = section.slug;
      if (closed.has(section.slug)) el.querySelector(".review-section__toggle")?.click();
      return el;
    }),
  );
}
