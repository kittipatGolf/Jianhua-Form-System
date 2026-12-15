import { attr, h, uid } from "../../../js/lib/dom.js";

/** สวิตช์ 44×24 พร้อมเหตุผลเมื่อปิดใช้งาน */
export function createSwitch({
  id = uid("switch"),
  label,
  description,
  checked = false,
  disabled = false,
  disabledReason,
  onChange = () => {},
} = {}) {
  const reasonId = disabledReason ? `${id}-reason` : undefined;
  const control = h(
    "button",
    {
      id,
      type: "button",
      role: "switch",
      "aria-checked": checked ? "true" : "false",
      "aria-describedby": reasonId,
      disabled,
      class: "switch__control focus-ring",
    },
    h("span", { class: "switch__thumb", "aria-hidden": "true" }),
  );
  const state = { checked };
  control.addEventListener("click", () => {
    state.checked = !state.checked;
    attr(control, "aria-checked", state.checked);
    onChange(state.checked);
  });
  const el = h(
    "div",
    { class: "switch" },
    h("div", { class: "switch__copy" }, label && h("label", { for: id, class: "switch__label" }, label), description && h("p", { class: "switch__description" }, description), disabledReason && h("p", { id: reasonId, class: "switch__reason" }, disabledReason)),
    control,
  );
  return {
    el,
    focusEl: control,
    setValue(value) {
      state.checked = Boolean(value);
      attr(control, "aria-checked", state.checked);
    },
    setDisabled(value) {
      control.disabled = Boolean(value);
    },
  };
}
