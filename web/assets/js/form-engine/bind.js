/**
 * ผูกช่องกรอกกับ store: ค่า ↔ store.values · error ของ path → ข้อความใต้ช่อง
 * แต่ละตัวคืน { el, ... } พร้อมใส่ในหน้า (ใช้ภายในการ์ด / section)
 * layout: "row" = FormRow ป้ายซ้าย (ตั้งต้น) · "field" = Field ป้ายบน
 */
import { isFileRef } from "../lib/file.js";
import { OTHER_LABEL, OTHER_VALUE } from "../lib/data.js";
import { messages } from "../messages.js";
import { field, formRow } from "../../components/form/field/field.js";
import { createFileUpload } from "../../components/form/file-upload/file-upload.js";
import { createPhotoUpload } from "../../components/form/photo-upload/photo-upload.js";
import { createSignature } from "../../components/form/signature-field/signature-field.js";
import { createCheckbox } from "../../components/ui/checkbox/checkbox.js";
import { createRadioGroup } from "../../components/ui/radio/radio.js";
import { createDatePicker } from "../../components/ui/date-picker/date-picker.js";
import { h } from "../lib/dom.js";
import { createInput } from "../../components/ui/input/input.js";
import { createSelect } from "../../components/ui/select/select.js";
import { errorText } from "../../components/form/field/field.js";

const idOf = (path) => path.replace(/\./g, "-");
const wrap = (layout, opts) => (layout === "field" ? field(opts) : formRow(opts));

/** ค่าตัวเลือก: array คงที่ หรือ { subscribe(fn) } ที่ส่ง array ใหม่มาภายหลัง (โหลดจาก API) */
function bindOptions(options, setOptions) {
  if (Array.isArray(options)) setOptions(options);
  else if (options && typeof options.subscribe === "function") options.subscribe(setOptions);
}

/** ผูกค่าและ error ของ path เข้ากับ control + แถว */
function sync(store, path, row, setValue) {
  store.watch(() => {
    setValue(store.get(path));
    row.setError(store.error(path));
  });
}

/* ---------- ช่องข้อความ ---------- */

export function textField(store, path, { layout = "row", label, required = true, helper, divider, mask, readOnly, ...inputOpts } = {}) {
  const row = wrap(layout, {
    id: idOf(path),
    label,
    required,
    helper,
    divider,
    control: (p) =>
      createInput({
        ...inputOpts,
        id: p.id,
        mask,
        readOnly,
        describedBy: p.describedBy,
        ariaRequired: p.ariaRequired,
        value: store.get(path) ?? "",
        onInput: (v) => store.set(path, v),
        onBlur: () => store.touch(path),
      }),
  });
  sync(store, path, row, (v) => row.control.setValue(v ?? ""));
  return row;
}

/* ---------- Select ---------- */

export function selectField(store, path, { layout = "row", label, required = true, helper, divider, options = [], searchable, placeholder, onChange } = {}) {
  const row = wrap(layout, {
    id: idOf(path),
    label,
    required,
    helper,
    divider,
    control: (p) =>
      createSelect({
        id: p.id,
        searchable,
        placeholder,
        describedBy: p.describedBy,
        ariaRequired: p.ariaRequired,
        value: store.get(path) ?? "",
        onChange: (v) => {
          if (onChange) onChange(v);
          else store.set(path, v);
        },
        onBlur: () => store.touch(path),
      }),
  });
  bindOptions(options, (list) => row.control.setOptions(list));
  sync(store, path, row, (v) => row.control.setValue(v ?? ""));
  return row;
}

/* ---------- Radio ---------- */

export function radioField(store, path, { layout = "row", label, required = true, helper, divider, options = [], variant = "boxed", onChange } = {}) {
  const row = wrap(layout, {
    id: idOf(path),
    label,
    required,
    helper,
    divider,
    control: (p) =>
      createRadioGroup({
        id: p.id,
        name: path,
        variant,
        ariaLabelledby: p.labelId,
        ariaRequired: p.ariaRequired,
        describedBy: p.describedBy,
        value: store.get(path) ?? "",
        onChange: (v) => {
          if (onChange) onChange(v);
          else store.set(path, v);
        },
        onBlur: () => store.touch(path),
      }),
  });
  bindOptions(options, (list) => row.control.setOptions(list));
  sync(store, path, row, (v) => row.control.setValue(v ?? ""));
  return row;
}

/* ---------- วันที่ ---------- */

export function dateField(store, path, { layout = "row", label, required = true, helper, divider } = {}) {
  const row = wrap(layout, {
    id: idOf(path),
    label,
    required,
    helper,
    divider,
    control: (p) =>
      createDatePicker({
        id: p.id,
        ariaLabelledby: p.labelId,
        ariaRequired: p.ariaRequired,
        describedBy: p.describedBy,
        value: store.get(path) ?? "",
        onChange: (v) => store.set(path, v),
        onBlur: () => store.touch(path),
      }),
  });
  sync(store, path, row, (v) => row.control.setValue(v ?? ""));
  return row;
}

/* ---------- แนบไฟล์ (อัปโหลดทันทีที่เลือก) ---------- */

/** ค่าในฟอร์ม → ค่าที่ช่องแนบไฟล์แสดง */
function toDisplay(v) {
  if (v instanceof File) return v;
  if (isFileRef(v)) return { name: v.name, size: v.size, url: v.url ?? "" };
  if (v && typeof v === "object" && "name" in v) return v;
  return null;
}

/**
 * เลือกไฟล์แล้วอัปโหลดทันที เก็บ FileRef ใน store · อัปโหลดไม่สำเร็จ = ค่าเดิมไม่เปลี่ยน + แสดงข้อความ
 * ผลอัปโหลดที่มาช้ากว่าการเลือกครั้งใหม่ถูกทิ้ง
 */
export function uploadField(store, path, { layout = "row", label, required = true, helper, divider, kind = "file", accept, maxSizeMB, variant, hint } = {}) {
  let pending = null;
  let latest = 0;
  const change = (file) => {
    const request = ++latest;
    row.control.setUploadError(null);
    if (!file || !store.upload) {
      pending = null;
      store.set(path, file);
      return;
    }
    pending = file;
    row.control.setValue(file, true);
    store.upload(file).then(
      (uploaded) => {
        if (request !== latest) return;
        pending = null;
        store.set(path, uploaded);
      },
      () => {
        if (request !== latest) return;
        pending = null;
        row.control.setValue(display(store.get(path)), false);
        row.control.setUploadError(messages.uploadFailed);
      },
    );
  };

  const create = kind === "photo1in" ? createPhotoUpload : createFileUpload;
  const row = wrap(layout, {
    id: idOf(path),
    label,
    required,
    helper,
    divider,
    control: (p) =>
      create({
        id: p.id,
        variant,
        hint,
        accept,
        maxSizeMB,
        ariaLabelledby: p.labelId,
        ariaRequired: p.ariaRequired,
        describedBy: p.describedBy,
        onChange: change,
        onBlur: () => store.touch(path),
      }),
  });
  // ค่าเดิม (reference เดียวกัน) ใช้ object แสดงผลตัวเดิม ไม่ให้ช่องวาดใหม่ทุกครั้งที่ฟอร์มเปลี่ยน
  let lastRaw;
  let lastDisplay = null;
  const display = (v) => {
    if (v === lastRaw) return lastDisplay;
    lastRaw = v;
    lastDisplay = toDisplay(v);
    const raw = lastDisplay && !(lastDisplay instanceof File) ? lastDisplay.url : "";
    // url ที่ต้องแปลงก่อนเปิดได้ (mock: ไฟล์ใน IndexedDB) แสดงชื่อก่อน แล้วเติม url ทีหลัง
    if (raw && store.resolveUrl) {
      const target = lastDisplay;
      target.url = "";
      store.resolveUrl(raw).then((url) => {
        if (lastDisplay !== target || !url) return;
        lastDisplay = { ...target, url };
        if (!pending) row.control.setValue(lastDisplay, false);
      });
    }
    return lastDisplay;
  };
  sync(store, path, row, (v) => {
    if (!pending) row.control.setValue(display(v), false);
  });
  return row;
}

/* ---------- ลายมือชื่อ ---------- */

export function signatureField(store, path, { layout = "row", label, required = true, divider } = {}) {
  const row = wrap(layout, {
    id: idOf(path),
    label,
    required,
    divider,
    control: (p) =>
      createSignature({
        id: p.id,
        ariaLabelledby: p.labelId,
        ariaRequired: p.ariaRequired,
        describedBy: p.describedBy,
        onChange: (v) => store.set(path, v),
        onBlur: () => store.touch(path),
      }),
  });
  sync(store, path, row, (v) => row.control.setValue(v ?? null));
  return row;
}

/* ---------- ตัวเลือก + "อื่นๆ (ระบุ)" ---------- */

/** ช่องระบุใต้ตัวเลือกเมื่อเลือก "อื่นๆ" (แสดง/ซ่อนตามค่า) */
function otherInput(store, otherPath, { label, placeholder }) {
  const id = `${idOf(otherPath)}-other`;
  const errorId = `${id}-error`;
  const input = createInput({
    id,
    ariaLabel: typeof label === "string" ? `ระบุ${label}` : "ระบุ",
    ariaRequired: true,
    placeholder,
    value: store.get(otherPath) ?? "",
    onInput: (v) => store.set(otherPath, v),
    onBlur: () => store.touch(otherPath),
  });
  const box = h("div", { class: "other-input" }, input.el);
  let errorEl = null;
  store.watch(() => {
    input.setValue(store.get(otherPath) ?? "");
    const message = store.error(otherPath);
    input.setInvalid(Boolean(message));
    input.setDescribedBy(message ? errorId : undefined);
    if (message && errorEl?.textContent !== message) {
      errorEl?.remove();
      errorEl = errorText(errorId, message);
      box.append(errorEl);
    } else if (!message && errorEl) {
      errorEl.remove();
      errorEl = null;
    }
  });
  return box;
}

/**
 * Select หรือ RadioGroup ที่มีตัวเลือก "อื่นๆ (ระบุ)" ต่อท้าย · เปลี่ยนไปค่าอื่นแล้วล้างช่องระบุ
 * type: "select" (ตั้งต้น) | "radio"
 */
export function withOtherField(store, path, otherPath, {
  type = "select",
  layout = "field",
  label,
  required = true,
  helper,
  divider,
  options = [],
  searchable,
  variant = "boxed",
  otherLabel = OTHER_LABEL,
  otherPlaceholder = "โปรดระบุ",
  onValueChange,
} = {}) {
  const withOther = (list) => [...(list ?? []), { value: OTHER_VALUE, label: otherLabel }];
  const change = (next) => {
    store.set(path, next);
    if (next !== OTHER_VALUE) store.set(otherPath, "");
    onValueChange?.(next);
  };
  const opts = Array.isArray(options)
    ? withOther(options)
    : { subscribe: (fn) => options.subscribe((list) => fn(withOther(list))) };
  const common = { layout, label, required, helper, divider, options: opts, onChange: change };
  const row = type === "radio" ? radioField(store, path, { ...common, variant }) : selectField(store, path, { ...common, searchable });
  // ช่องระบุอยู่ใต้ตัวเลือก (ก่อนข้อความ error ของตัวเลือก)
  const slot = h("div", { class: "other-slot" });
  row.control.el.after(slot);
  attachOther(store, path, otherPath, slot, { label, placeholder: otherPlaceholder });
  return row;
}

/** แสดงช่องระบุใน slot เมื่อค่าเป็น "อื่นๆ" */
export function attachOther(store, path, otherPath, slot, opts) {
  let shown = false;
  store.watch(() => {
    const isOther = store.get(path) === OTHER_VALUE;
    if (isOther === shown) return;
    shown = isOther;
    slot.replaceChildren();
    if (isOther) slot.append(otherInput(store, otherPath, opts));
  });
}

/* ---------- Checkbox ---------- */

export function checkboxField(store, path, { label, onChange } = {}) {
  const box = createCheckbox({
    id: idOf(path),
    label,
    checked: Boolean(store.get(path)),
    onChange: (v) => (onChange ? onChange(v) : store.set(path, v)),
  });
  store.watch(() => box.setValue(Boolean(store.get(path))));
  return box;
}
