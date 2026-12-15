/** RadioGroup (plain | boxed · inline | stacked) · ใช้ input native คีย์บอร์ดแบบเบราว์เซอร์ */
import { attr, cx, h, uid } from "../../../js/lib/dom.js";

/** กลุ่มปุ่มเลือก 1 ค่า (Figma "Radio" node 51:333) · setOptions = เปลี่ยนตัวเลือกภายหลัง (โหลดจาก API) */
export function createRadioGroup({
  id = uid("radio"),
  name = id,
  options = [],
  value = "",
  variant = "plain",
  layout = "inline",
  ariaLabel,
  ariaLabelledby,
  ariaRequired,
  describedBy,
  onChange = () => {},
  onBlur = () => {},
} = {}) {
  let inputs = [];
  const state = { value, invalid: false, options: null };
  const group = h("div", {
    id,
    role: "radiogroup",
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-required": ariaRequired ? "true" : undefined,
    class: "radio-group__list",
  });
  group.addEventListener("focusout", (e) => {
    if (!group.contains(e.relatedTarget)) onBlur();
  });
  attr(group, "aria-describedby", describedBy);
  const root = h(
    "div",
    { class: cx("radio-group", `radio-group--${variant}`, layout === "inline" && "radio-group--inline") },
    group,
  );

  function setOptions(next) {
    if (state.options === next) return;
    state.options = next;
    inputs = next.map((option) => {
      const input = h("input", {
        type: "radio",
        name,
        value: option.value,
        disabled: option.disabled,
        class: "radio__input focus-ring",
        onChange: (e) => e.target.checked && onChange(option.value),
      });
      input.checked = option.value === state.value;
      attr(input, "aria-invalid", state.invalid || undefined);
      return input;
    });
    group.replaceChildren(
      ...next.map((option, i) =>
        h(
          "label",
          { class: cx("radio", variant === "boxed" && "radio--boxed") },
          h("span", { class: "radio__mark" }, inputs[i], h("span", { "aria-hidden": "true", class: "radio__dot" })),
          h("span", {}, option.label),
        ),
      ),
    );
  }
  setOptions(options);

  return {
    el: root,
    get focusEl() {
      return inputs.find((i) => i.checked) ?? inputs[0];
    },
    setOptions,
    setValue(v) {
      state.value = v;
      for (const input of inputs) input.checked = input.value === v;
    },
    setInvalid(v) {
      state.invalid = v;
      attr(group, "aria-invalid", v || undefined);
      for (const input of inputs) attr(input, "aria-invalid", v || undefined);
    },
    setDescribedBy(ids) {
      attr(group, "aria-describedby", ids);
    },
  };
}
