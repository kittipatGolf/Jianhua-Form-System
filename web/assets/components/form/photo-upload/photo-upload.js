import { checkFile } from "../../../js/lib/file.js";
import { messages } from "../../../js/messages.js";
import { button } from "../../ui/button/button.js";
import { cx, h, icon, replace, uid } from "../../../js/lib/dom.js";
import { errorText, helperText } from "../field/field.js";

const PHOTO_ACCEPT = ".jpg,.jpeg,.png";
const PHOTO_MAX_MB = 5;

/**
 * ช่องรูปพร้อมรูปตัวอย่าง: กรอบ 1:1.25 · รับเฉพาะ JPG/PNG
 * ค่าตั้งต้น = รูปถ่าย 1 นิ้วของฟอร์มสมัคร · ช่อง "อัปโหลดรูป" ที่แอดมินเพิ่มเองส่ง caption / maxSizeMB / hint ของช่องนั้น
 */
export function createPhotoUpload({ id = uid("photo"), ariaLabelledby, ariaRequired, describedBy, caption = "รูปถ่าย 1 นิ้ว", maxSizeMB = PHOTO_MAX_MB, hint = messages.photo1in, onChange = () => {}, onBlur = () => {} } = {}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const state = { value: null, disabled: false, localError: null, error: null, invalid: false, describedBy };
  let objectUrl = null;

  const input = h("input", { type: "file", accept: PHOTO_ACCEPT, tabIndex: -1, "aria-hidden": "true", class: "sr-only" });
  const frame = h("div", { class: "photo__frame" });
  const buttons = h("div", { class: "photo__buttons" });
  let messageEl = h("div", { hidden: true });
  const root = h("div", { class: "photo" }, h("div", { class: "photo__row" }, frame, buttons), input, messageEl);
  let mainButton = null;

  input.addEventListener("change", () => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    if (checkFile(file, PHOTO_ACCEPT, maxSizeMB)) {
      state.localError = hint;
      render();
      return;
    }
    state.localError = null;
    render();
    onChange(file);
  });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) onBlur();
  });

  function render() {
    const v = state.value;
    const errorMessage = state.localError ?? state.error;
    const invalid = Boolean(errorMessage) || state.invalid;
    root.classList.toggle("photo--invalid", invalid);
    frame.classList.toggle("photo__frame--filled", Boolean(v));

    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = null;
    }
    if (v) {
      let src = v.url;
      if (v instanceof File) src = objectUrl = URL.createObjectURL(v);
      replace(frame, h("img", { src, alt: "ตัวอย่างรูปถ่าย" }));
    } else {
      replace(frame, h("span", { class: "photo__empty" }, icon("user", { size: "lg" }), h("span", { class: "t-caption" }, caption)));
    }

    mainButton = button({
      text: v ? "เปลี่ยนรูป" : "เลือกรูป",
      variant: "secondary",
      iconLeft: v ? "image" : "upload",
      disabled: state.disabled,
      onClick: () => input.click(),
      attrs: {
        id,
        "aria-describedby": cx(state.describedBy, errorMessage ? errorId : hintId) || undefined,
        "aria-labelledby": ariaLabelledby ? `${ariaLabelledby} ${id}` : undefined,
        "aria-invalid": invalid ? "true" : undefined,
        "aria-required": ariaRequired ? "true" : undefined,
      },
    });
    replace(
      buttons,
      mainButton,
      v &&
        button({
          text: "ลบ",
          variant: "ghost",
          iconLeft: "trash",
          disabled: state.disabled,
          onClick: () => {
            state.localError = null;
            onChange(null);
          },
        }),
    );
    // ข้อความแนะนำกับ error ใช้ถ้อยคำเดียวกัน จึงแสดงอย่างใดอย่างหนึ่ง
    const next = errorMessage ? errorText(errorId, errorMessage) : helperText(hintId, hint);
    messageEl.replaceWith(next);
    messageEl = next;
  }
  const rerender = render;
  render();

  return {
    el: root,
    get focusEl() {
      return mainButton;
    },
    setValue(value, uploading = false) {
      if (state.value === value && state.disabled === uploading) return;
      state.value = value;
      state.disabled = uploading;
      rerender();
    },
    setUploadError(text) {
      if (state.error === text) return;
      state.error = text;
      rerender();
    },
    setInvalid(v) {
      if (state.invalid === v) return;
      state.invalid = v;
      rerender();
    },
    setDescribedBy(ids) {
      if (state.describedBy === ids) return;
      state.describedBy = ids;
      rerender();
    },
  };
}
