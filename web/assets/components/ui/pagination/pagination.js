import { cx, h } from "../../../js/lib/dom.js";

/** Pagination แบบแถบติดกัน พร้อม aria-current */
export function pagination({ current = 1, total = 1, previousLabel = "หน้าก่อน", nextLabel = "หน้าถัดไป", label = "หน้า", onChange = () => {} } = {}) {
  const root = h("nav", { "aria-label": label, class: "pagination" });
  const add = ({ text, page, disabled = false, active = false, ariaLabel }) => {
    const control = h("button", { type: "button", disabled, "aria-label": ariaLabel, "aria-current": active ? "page" : undefined, class: cx("pagination__item", active && "pagination__item--active") }, text);
    control.addEventListener("click", () => onChange(page));
    root.append(control);
  };
  add({ text: "‹", page: current - 1, disabled: current <= 1, ariaLabel: previousLabel });
  for (let page = 1; page <= total; page += 1) add({ text: page, page, active: page === current, ariaLabel: `${label} ${page}` });
  add({ text: "›", page: current + 1, disabled: current >= total, ariaLabel: nextLabel });
  return root;
}
