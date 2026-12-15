import { attr, h, uid } from "../../../js/lib/dom.js";

export function createTextarea({
  id = uid("textarea"),
  value = "",
  placeholder,
  rows = 4,
  disabled = false,
  readOnly = false,
  maxLength,
  ariaLabel,
  ariaRequired,
  describedBy,
  onInput = () => {},
  onBlur = () => {},
} = {}) {
  const el = h("textarea", {
    id,
    rows,
    placeholder,
    disabled,
    readOnly,
    maxlength: maxLength,
    "aria-label": ariaLabel,
    "aria-required": ariaRequired ? "true" : undefined,
    class: "control textarea focus-ring",
  });
  el.value = value;
  attr(el, "aria-describedby", describedBy);
  el.addEventListener("input", () => onInput(el.value));
  el.addEventListener("blur", onBlur);
  return {
    el,
    focusEl: el,
    setValue(next) { el.value = next ?? ""; },
    setDisabled(next) { el.disabled = next; },
    setInvalid(next) { attr(el, "aria-invalid", next || undefined); },
    setDescribedBy(ids) { attr(el, "aria-describedby", ids); },
  };
}
