/**
 * ช่องกรอกข้อความ · mask "id13" (x-xxxx-xxxxx-xx-x) / "phone" (0xx-xxx-xxxx) ใส่ขีดอัตโนมัติขณะพิมพ์
 * onInput ได้ค่าที่ใส่ขีดแล้ว (ใช้ unmask() ตัดขีดก่อนส่ง backend)
 */
import { caretAfterDigits, formatMask, maskMaxLength, unmask } from "../../../js/lib/mask.js";
import { attr, h, icon, uid } from "../../../js/lib/dom.js";

export function createInput({
  id = uid("input"),
  value = "",
  mask,
  type = "text",
  placeholder,
  inputMode,
  maxLength,
  autoComplete,
  readOnly = false,
  disabled = false,
  iconLeft,
  ariaLabel,
  ariaRequired,
  describedBy,
  onInput = () => {},
  onBlur = () => {},
} = {}) {
  const el = h("input", {
    id,
    type,
    placeholder,
    "aria-label": ariaLabel,
    "aria-required": ariaRequired ? "true" : undefined,
    inputmode: inputMode ?? (mask ? "numeric" : undefined),
    maxlength: maxLength ?? (mask ? maskMaxLength(mask) : undefined),
    autocomplete: autoComplete ?? (mask ? (mask === "phone" ? "tel" : "off") : undefined),
    readOnly,
    disabled,
    class: "control focus-ring",
  });
  el.value = mask ? formatMask(value, mask) : value;
  attr(el, "aria-describedby", describedBy);

  el.addEventListener("keydown", (e) => {
    if (!mask) return;
    // ลบข้ามขีด: caret อยู่หลัง/หน้าขีด ให้ขยับข้ามขีดก่อน เพื่อให้ลบตัวเลขได้จริง
    const start = el.selectionStart;
    if (start === null || start !== el.selectionEnd) return;
    if (e.key === "Backspace" && el.value[start - 1] === "-") el.setSelectionRange(start - 1, start - 1);
    else if (e.key === "Delete" && el.value[start] === "-") el.setSelectionRange(start + 1, start + 1);
  });
  el.addEventListener("input", () => {
    if (mask) {
      const caret = el.selectionStart ?? el.value.length;
      const digitsBeforeCaret = unmask(el.value.slice(0, caret)).length;
      const formatted = formatMask(el.value, mask);
      if (formatted !== el.value) {
        el.value = formatted;
        const pos = caretAfterDigits(formatted, digitsBeforeCaret);
        el.setSelectionRange(pos, pos);
      }
    }
    onInput(el.value);
  });
  el.addEventListener("blur", () => onBlur());

  const root = iconLeft ? h("div", { class: "control-wrap" }, icon(iconLeft, { size: "sm" }), el) : el;
  return {
    el: root,
    focusEl: el,
    setValue(v) {
      const next = mask ? formatMask(v ?? "", mask) : (v ?? "");
      if (el.value !== next) el.value = next;
    },
    setReadOnly(v) {
      el.readOnly = v;
    },
    setDisabled(v) {
      el.disabled = v;
    },
    setInvalid(v) {
      attr(el, "aria-invalid", v || undefined);
    },
    setDescribedBy(ids) {
      attr(el, "aria-describedby", ids);
    },
  };
}
