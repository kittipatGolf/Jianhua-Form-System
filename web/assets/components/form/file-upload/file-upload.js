/**
 * แนบไฟล์ 1 ไฟล์ (FileUpload)
 * ตรวจชนิด/ขนาดฝั่ง client ก่อนส่ง onChange(file) · ตัวอัปโหลดจริงอยู่ที่ form-engine (bindUpload)
 * value: File (เพิ่งเลือก กำลังอัปโหลด) หรือ { name, size, url } (อัปโหลดแล้ว) หรือ null
 */
import { checkFile, describeAccept, formatFileSize } from "../../../js/lib/file.js";
import { messages } from "../../../js/messages.js";
import { button } from "../../ui/button/button.js";
import { attr, cx, h, icon, replace, uid } from "../../../js/lib/dom.js";
import { errorText, helperText } from "../field/field.js";

const isUploaded = (v) => typeof v === "object" && v !== null && !(v instanceof File) && "name" in v;

/**
 * ช่องแนบไฟล์: เลือกจากเครื่องหรือลากมาวาง · สถานะ empty · dragover · uploading · success · error
 * variant: "default" (ขั้นฟอร์ม) | "drop" (Figma S11: กล่องเต็มกว้าง ไอคอนบน ลิงก์ "เลือกไฟล์" คำแนะนำอยู่ในกล่อง · แนบแล้วมีรูปย่อ 48 + ปุ่ม ghost)
 * hint: ข้อความคำแนะนำแทนค่าตั้งต้น ("รองรับไฟล์ … ขนาดไม่เกิน … MB")
 */
export function createFileUpload({
  variant = "default",
  hint,
  id = uid("upload"),
  accept = ".jpg,.jpeg,.png,.pdf",
  maxSizeMB = 5,
  ariaLabelledby,
  ariaRequired,
  describedBy,
  onChange = () => {},
  onBlur = () => {},
} = {}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const acceptText = describeAccept(accept);
  const state = { value: null, uploading: false, dragOver: false, localError: null, error: null, invalid: false, describedBy };

  const input = h("input", { type: "file", accept, tabIndex: -1, "aria-hidden": "true", class: "sr-only" });
  const box = h("div", { class: "upload__box" });
  const errorSlot = h("div", { hidden: true });
  const drop = variant === "drop";
  const hintEl = helperText(hintId, hint ?? `รองรับไฟล์ ${acceptText} ขนาดไม่เกิน ${maxSizeMB} MB`);
  const root = h("div", { class: cx("upload", drop && "upload--drop") }, box, input, !drop && hintEl, errorSlot);
  let mainButton = null;
  let errorEl = null;

  const errorMessage = () => state.localError ?? state.error;
  const status = () => (state.uploading ? "uploading" : state.value ? "success" : "empty");

  function handleFile(file) {
    if (!file) return;
    const problem = checkFile(file, accept, maxSizeMB);
    if (problem) {
      state.localError = problem === "type" ? messages.fileType(acceptText) : messages.fileSize(maxSizeMB);
      render();
      return;
    }
    state.localError = null;
    render();
    onChange(file);
  }

  input.addEventListener("change", () => {
    handleFile(input.files?.[0]);
    // ล้างค่า เพื่อให้เลือกไฟล์เดิมซ้ำได้
    input.value = "";
  });
  box.addEventListener("dragover", (e) => {
    e.preventDefault();
    if (status() !== "uploading" && !state.dragOver) {
      state.dragOver = true;
      render();
    }
  });
  box.addEventListener("dragleave", (e) => {
    if (!box.contains(e.relatedTarget) && state.dragOver) {
      state.dragOver = false;
      render();
    }
  });
  box.addEventListener("drop", (e) => {
    e.preventDefault();
    state.dragOver = false;
    render();
    if (status() === "uploading") return;
    handleFile(e.dataTransfer?.files?.[0]);
  });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) onBlur();
  });

  const a11y = (btn) => {
    const invalid = Boolean(errorMessage()) || state.invalid;
    attr(btn, "aria-describedby", cx(state.describedBy, hintId, errorMessage() && errorId) || undefined);
    attr(btn, "aria-invalid", invalid || undefined);
    return btn;
  };

  function render() {
    const s = state.dragOver ? "dragover" : status();
    box.dataset.state = s;
    root.classList.toggle("upload--invalid", Boolean(errorMessage()) || state.invalid);
    const fileName = state.value?.name ?? "";

    if (status() === "empty" && drop) {
      mainButton = a11y(
        button({
          text: "เลือกไฟล์",
          variant: "link",
          className: "upload__pick",
          onClick: () => input.click(),
          attrs: { id, "aria-labelledby": ariaLabelledby, "aria-required": ariaRequired ? "true" : undefined },
        }),
      );
      replace(
        box,
        h(
          "div",
          { class: "upload__drop" },
          icon("upload", { className: "upload__drop-icon" }),
          h("p", { class: "t-secondary c-text" }, state.dragOver ? "ปล่อยไฟล์ที่นี่" : ["ลากไฟล์มาวาง หรือ ", mainButton]),
        ),
        hintEl,
      );
    } else if (status() === "empty") {
      mainButton = a11y(
        button({
          text: "เลือกไฟล์",
          variant: "secondary",
          iconLeft: "upload",
          onClick: () => input.click(),
          attrs: { id, "aria-labelledby": ariaLabelledby, "aria-required": ariaRequired ? "true" : undefined },
        }),
      );
      replace(
        box,
        h(
          "div",
          { class: "upload__empty" },
          h("span", { class: "upload__circle" }, icon("upload")),
          h(
            "div",
            { class: "upload__texts" },
            h("span", { class: "t-secondary c-muted" }, state.dragOver ? "ปล่อยไฟล์ที่นี่" : "ลากไฟล์มาวาง หรือกดเลือกไฟล์"),
          ),
          mainButton,
        ),
      );
    } else if (status() === "uploading") {
      mainButton = null;
      replace(
        box,
        h(
          "div",
          { class: "upload__busy", "aria-busy": "true" },
          h("div", { class: "upload__row" }, icon("loader", { className: "spin" }), h("span", { class: "upload__name t-body" }, fileName)),
          h(
            "div",
            { role: "progressbar", "aria-label": `กำลังอัปโหลด ${fileName}`, "aria-valuemin": "0", "aria-valuemax": "100", class: "upload__bar" },
            h("span", { class: "pulse" }),
          ),
        ),
      );
    } else {
      const v = state.value;
      const isImage = /\.(jpe?g|png|gif|webp|heic)$/i.test(fileName);
      mainButton = a11y(button({ text: "เปลี่ยน", variant: drop ? "ghost" : "secondary", onClick: () => input.click(), attrs: { id } }));
      replace(
        box,
        h(
          "div",
          { class: "upload__done" },
          h(
            "div",
            { class: "upload__file" },
            drop
              ? h("span", { class: "upload__thumb" }, icon(isImage ? "image" : "file"))
              : h("span", { class: "upload__circle upload__circle--done" }, icon(isImage ? "image" : "file")),
            h(
              "div",
              { class: "upload__info" },
              h("span", { class: cx("upload__name c-text", drop ? "t-label" : "t-body") }, fileName),
              h(
                "span",
                { class: "upload__meta" },
                icon("check-circle", { size: "sm" }),
                `${drop ? "อัปโหลดแล้ว" : "แนบไฟล์แล้ว"}${v.size !== undefined ? ` · ${formatFileSize(v.size)}` : ""}`,
              ),
            ),
          ),
          h(
            "div",
            { class: "upload__actions" },
            !drop && isUploaded(v) && v.url &&
              button({ text: "ดูไฟล์", variant: "ghost", iconLeft: "eye", href: v.url, target: "_blank", rel: "noopener noreferrer" }),
            mainButton,
            button({
              text: "ลบ",
              variant: "ghost",
              iconLeft: drop ? undefined : "trash",
              attrs: { "aria-label": `ลบไฟล์ ${fileName}` },
              onClick: () => {
                state.localError = null;
                onChange(null);
              },
            }),
          ),
        ),
      );
    }

    const message = errorMessage();
    if (message) {
      const next = errorText(errorId, message);
      (errorEl ?? errorSlot).replaceWith(next);
      errorEl = next;
    } else if (errorEl) {
      errorEl.replaceWith(errorSlot);
      errorEl = null;
    }
  }
  render();

  return {
    el: root,
    get focusEl() {
      return mainButton;
    },
    /** ค่าที่แสดง: File (กำลังอัปโหลด) · FileRef / {name,size,url} · null */
    setValue(value, uploading = false) {
      if (state.value === value && state.uploading === uploading) return;
      state.value = value;
      state.uploading = uploading;
      render();
    },
    /** error จากการอัปโหลด (เช่น "อัปโหลดไม่สำเร็จ") */
    setUploadError(message) {
      if (state.error === message) return;
      state.error = message;
      render();
    },
    setInvalid(v) {
      if (state.invalid === v) return;
      state.invalid = v;
      render();
    },
    setDescribedBy(ids) {
      if (state.describedBy === ids) return;
      state.describedBy = ids;
      if (mainButton) a11y(mainButton);
    },
  };
}
