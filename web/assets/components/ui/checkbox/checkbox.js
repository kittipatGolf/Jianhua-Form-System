import { h, icon, uid } from "../../../js/lib/dom.js";

/** ช่องติ๊ก */
export function createCheckbox({ id = uid("checkbox"), label, checked = false, onChange = () => {} } = {}) {
  const input = h("input", {
    id,
    type: "checkbox",
    class: "checkbox__input focus-ring",
    onChange: (e) => onChange(e.target.checked),
  });
  input.checked = checked;
  const el = h(
    "div",
    {},
    h(
      "label",
      { for: id, class: "checkbox" },
      h("span", { class: "checkbox__mark" }, input, icon("check", { size: "sm", strokeWidth: 3, className: "checkbox__check" })),
      h("span", {}, label),
    ),
  );
  return {
    el,
    focusEl: input,
    setValue(v) {
      input.checked = Boolean(v);
    },
  };
}
