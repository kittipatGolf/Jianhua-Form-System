import { h, icon, uid } from "../../../js/lib/dom.js";

/** ช่องติ๊ก */
export function createCheckbox({ id = uid("checkbox"), label, checked = false, indeterminate = false, disabled = false, reason, onChange = () => {} } = {}) {
  const input = h("input", {
    id,
    type: "checkbox",
    class: "checkbox__input focus-ring",
    disabled,
    onChange: (e) => onChange(e.target.checked),
  });
  input.checked = checked;
  input.indeterminate = indeterminate;
  const el = h(
    "div",
    {},
    h(
      "label",
      { for: id, class: "checkbox" },
      h("span", { class: "checkbox__mark" }, input, icon("check", { size: "sm", strokeWidth: 3, className: "checkbox__check" }), icon("minus", { size: "sm", strokeWidth: 3, className: "checkbox__minus" })),
      h("span", { class: "checkbox__label" }, label, reason && h("span", { class: "checkbox__reason" }, reason)),
    ),
  );
  return {
    el,
    focusEl: input,
    setValue(v) {
      input.checked = Boolean(v);
    },
    setIndeterminate(v) {
      input.indeterminate = Boolean(v);
    },
    setDisabled(v) {
      input.disabled = Boolean(v);
    },
  };
}
