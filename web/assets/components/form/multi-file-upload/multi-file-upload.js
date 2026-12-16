import { checkFile, describeAccept, formatFileSize } from "../../../js/lib/file.js";
import { messages } from "../../../js/messages.js";
import { cx, h, icon, replace, uid } from "../../../js/lib/dom.js";
import { button } from "../../ui/button/button.js";
import { errorText, helperText } from "../field/field.js";

/**
 * แนบได้หลายไฟล์ (สูงสุด maxFiles) · หน้าตากล่องเดียวกับ FileUpload variant "drop" + รายการไฟล์ที่แนบ
 * - เลือกหรือลากมาวางได้ทีละหลายไฟล์ · เกินจำนวนที่เหลือ = แนบเท่าที่ได้ แล้วเตือนว่าไฟล์ไหนไม่ได้แนบ
 * - ครบจำนวนแล้วซ่อนกล่องเลือกไฟล์ (ลบไฟล์เดิมก่อนจึงเพิ่มได้)
 * ค่าที่แสดงมาจากผู้เรียก: setItems([{ name, size, url?, uploading? }])
 * onAdd(files: File[]) · onRemove(index)
 */
export function createMultiFileUpload({
  id = uid("files"),
  accept = "",
  maxSizeMB = 5,
  maxFiles = 3,
  hint,
  ariaLabelledby,
  ariaRequired,
  describedBy,
  onAdd = () => {},
  onRemove = () => {},
  onBlur = () => {},
} = {}) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const acceptText = describeAccept(accept);
  const state = { items: [], dragOver: false, localError: null, error: null, invalid: false, describedBy };

  const input = h("input", { type: "file", accept, multiple: true, tabIndex: -1, "aria-hidden": "true", class: "sr-only" });
  const box = h("div", { class: "upload__box" });
  const list = h("ul", { class: "multi-upload__list", "aria-label": "ไฟล์ที่แนบ" });
  const errorSlot = h("div", { hidden: true });
  const hintEl = helperText(hintId, `${hint ?? `รองรับไฟล์ ${acceptText} ขนาดไม่เกิน ${maxSizeMB} MB`} · สูงสุด ${maxFiles} ไฟล์`);
  const root = h("div", { class: "upload upload--drop multi-upload" }, box, list, input, errorSlot);
  let mainButton = null;
  let errorEl = null;

  const errorMessage = () => state.localError ?? state.error;
  const remaining = () => maxFiles - state.items.length;

  function add(files) {
    const problems = [];
    const ok = [];
    for (const file of files) {
      const problem = checkFile(file, accept, maxSizeMB);
      if (problem) problems.push(problem === "type" ? `${file.name}: ${messages.fileType(acceptText)}` : `${file.name}: ${messages.fileSize(maxSizeMB)}`);
      else ok.push(file);
    }
    const room = Math.max(remaining(), 0);
    const skipped = ok.slice(room);
    if (skipped.length) problems.push(`แนบได้สูงสุด ${maxFiles} ไฟล์ · ไม่ได้แนบ ${skipped.map((file) => file.name).join(", ")}`);
    state.localError = problems.length ? problems.join(" · ") : null;
    render();
    if (ok.length && room) onAdd(ok.slice(0, room));
  }

  input.addEventListener("change", () => {
    const files = [...(input.files || [])];
    input.value = "";
    if (files.length) add(files);
  });
  box.addEventListener("dragover", (e) => {
    if (remaining() <= 0) return;
    e.preventDefault();
    if (!state.dragOver) { state.dragOver = true; render(); }
  });
  box.addEventListener("dragleave", (e) => {
    if (!box.contains(e.relatedTarget) && state.dragOver) { state.dragOver = false; render(); }
  });
  box.addEventListener("drop", (e) => {
    e.preventDefault();
    state.dragOver = false;
    const files = [...(e.dataTransfer?.files || [])];
    if (files.length) add(files); else render();
  });
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) onBlur();
  });

  function a11y(btn) {
    const invalid = Boolean(errorMessage()) || state.invalid;
    btn.setAttribute("aria-describedby", cx(state.describedBy, hintId, errorMessage() && errorId));
    if (invalid) btn.setAttribute("aria-invalid", "true"); else btn.removeAttribute("aria-invalid");
    return btn;
  }

  function render() {
    root.classList.toggle("upload--invalid", Boolean(errorMessage()) || state.invalid);
    const full = remaining() <= 0;
    box.dataset.state = full ? "full" : state.dragOver ? "dragover" : "empty";
    if (full) {
      mainButton = list.querySelector("button");
      replace(box, h("p", { class: "t-secondary c-muted multi-upload__full" }, `แนบครบ ${maxFiles} ไฟล์แล้ว · ลบไฟล์เดิมก่อนถ้าต้องการเปลี่ยน`));
    } else {
      mainButton = a11y(button({
        text: "เลือกไฟล์",
        variant: "link",
        className: "upload__pick",
        onClick: () => input.click(),
        attrs: { id, "aria-labelledby": ariaLabelledby, "aria-required": ariaRequired ? "true" : undefined },
      }));
      replace(
        box,
        h("div", { class: "upload__drop" }, icon("upload", { className: "upload__drop-icon" }), h("p", { class: "t-secondary c-text" }, state.dragOver ? "ปล่อยไฟล์ที่นี่" : ["ลากไฟล์มาวาง หรือ ", mainButton])),
        hintEl,
      );
    }
    replace(list, ...state.items.map((item, index) => {
      const isImage = /\.(jpe?g|png|gif|webp|heic)$/i.test(item.name || "");
      return h(
        "li",
        { class: "multi-upload__item" },
        h("span", { class: "upload__thumb" }, icon(item.uploading ? "loader" : isImage ? "image" : "file", { className: item.uploading ? "spin" : undefined })),
        h(
          "div",
          { class: "upload__info" },
          item.url && !item.uploading
            ? h("a", { href: item.url, target: "_blank", rel: "noopener noreferrer", class: "upload__name t-label c-text focus-ring" }, item.name)
            : h("span", { class: "upload__name t-label c-text" }, item.name),
          item.uploading
            ? h("span", { class: "t-caption c-muted" }, "กำลังอัปโหลด…")
            : h("span", { class: "upload__meta" }, icon("check-circle", { size: "sm" }), `อัปโหลดแล้ว${item.size !== undefined ? ` · ${formatFileSize(item.size)}` : ""}`),
        ),
        button({ text: "ลบ", variant: "ghost", disabled: item.uploading, attrs: { "aria-label": `ลบไฟล์ ${item.name}` }, onClick: () => { state.localError = null; onRemove(index); } }),
      );
    }));
    list.hidden = state.items.length === 0;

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
    setItems(items) {
      state.items = items || [];
      render();
    },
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
