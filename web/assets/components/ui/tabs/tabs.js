import { attr, cx, h } from "../../../js/lib/dom.js";

/** แท็บแบบปุ่มหรือลิงก์ พร้อมลูกศรซ้าย/ขวา */
export function tabs({ items = [], active, label, onChange = () => {} } = {}) {
  const root = h("div", { role: "tablist", "aria-label": label, class: "tabs" });
  const controls = items.map((item) => {
    const selected = item.value === active;
    const props = {
      role: "tab",
      "aria-selected": selected ? "true" : "false",
      tabIndex: selected ? 0 : -1,
      class: cx("tabs__item", selected && "tabs__item--active"),
    };
    const control = item.href ? h("a", { ...props, href: item.href }, item.label) : h("button", { ...props, type: "button" }, item.label);
    control.addEventListener("click", (event) => {
      if (!item.href) event.preventDefault();
      select(item.value);
      onChange(item.value);
    });
    root.append(control);
    return { item, control };
  });
  const select = (value) => {
    active = value;
    controls.forEach(({ item, control }) => {
      const selected = item.value === active;
      attr(control, "aria-selected", selected);
      control.tabIndex = selected ? 0 : -1;
      control.classList.toggle("tabs__item--active", selected);
    });
  };
  root.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const current = controls.findIndex(({ control }) => control === document.activeElement);
    const step = event.key === "ArrowLeft" ? -1 : 1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? controls.length - 1 : (current + step + controls.length) % controls.length;
    controls[next]?.control.focus();
  });
  return { el: root, setActive: select };
}
