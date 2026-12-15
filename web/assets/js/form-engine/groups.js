/**
 * กลุ่มช่องที่ใช้ซ้ำ: ชื่อ–นามสกุล · ที่อยู่ · คำถาม ใช่/ไม่ + แนบไฟล์ · เชื้อชาติ/สัญชาติ/ศาสนา
 */
import { formatAddress } from "../lib/format.js";
import { OTHER_VALUE, PROVINCE_OPTIONS, prefixOptions } from "../lib/data.js";
import { formRow } from "../../components/form/field/field.js";
import { h } from "../lib/dom.js";
import { attachOther, checkboxField, radioField, selectField, textField, uploadField, withOtherField } from "./bind.js";
import { when } from "./store.js";

const ADDRESS_KEYS = ["houseNo", "moo", "subdistrict", "district", "province", "postcode"];

/**
 * คำนำหน้า + ชื่อ + นามสกุล (3 คอลัมน์บน desktop)
 * เลือกคำนำหน้า "อื่นๆ (ระบุ)" แล้วแสดงช่องระบุใต้ Select · เปลี่ยนกลับแล้วล้างช่องระบุ
 */
export function nameGroup(store, base, prefixSet) {
  const prefix = selectField(store, `${base}.prefix`, {
    layout: "field",
    label: "คำนำหน้า",
    options: prefixOptions(prefixSet),
    onChange: (v) => {
      store.set(`${base}.prefix`, v);
      if (v !== OTHER_VALUE) store.set(`${base}.prefixOther`, "");
    },
  });
  const slot = h("div", { class: "other-slot" });
  prefix.control.el.after(slot);
  attachOther(store, `${base}.prefix`, `${base}.prefixOther`, slot, { label: "คำนำหน้า", placeholder: "ระบุคำนำหน้า" });

  return h(
    "div",
    { class: "grid-3" },
    prefix.el,
    textField(store, `${base}.firstName`, { layout: "field", label: "ชื่อ", autoComplete: "given-name" }).el,
    textField(store, `${base}.lastName`, { layout: "field", label: "นามสกุล", autoComplete: "family-name" }).el,
  );
}

/** แถว "ชื่อ – นามสกุล" (ป้ายซ้าย) */
export const nameRow = (store, base, prefixSet, label = "ชื่อ – นามสกุล") =>
  formRow({ label, required: true, group: true, control: nameGroup(store, base, prefixSet) });

/**
 * ที่อยู่: บ้านเลขที่ · หมู่ (ไม่บังคับ) · ตำบล · อำเภอ · จังหวัด (ค้นหาได้) · รหัสไปรษณีย์ 5 หลัก
 * withUpload = มีช่อง "สำเนาทะเบียนบ้าน"
 * sameAsSource = มี checkbox "ใช้ที่อยู่เดียวกับ..." ติ๊กอยู่ = คัดลอกค่าจากต้นทางตลอดเวลา
 * sameAsReadOnly: false = ซ่อนช่องและแสดงสรุป · true = แสดงช่องที่คัดลอกมาแบบแก้ไม่ได้ (ช่องแนบยังแสดงและบังคับ)
 */
export function addressGroup(store, base, { withUpload = false, sameAsSource, sameAsReadOnly = false, sameAsLabel = "ใช้ที่อยู่เดียวกับทะเบียนบ้าน" } = {}) {
  const path = (key) => `${base}.${key}`;
  const synced = () => Boolean(sameAsSource && store.get(path("sameAs")));

  const fields = () => {
    const text = (key, label, opts = {}) => textField(store, path(key), { layout: "field", label, ...opts });
    const inputs = {
      houseNo: text("houseNo", "บ้านเลขที่"),
      moo: text("moo", "หมู่", { required: "optional" }),
      subdistrict: text("subdistrict", "ตำบล/แขวง"),
      district: text("district", "อำเภอ/เขต"),
      province: selectField(store, path("province"), { layout: "field", label: "จังหวัด", options: PROVINCE_OPTIONS, searchable: true }),
      postcode: text("postcode", "รหัสไปรษณีย์", { inputMode: "numeric", maxLength: 5, autoComplete: "postal-code" }),
    };
    if (sameAsReadOnly) {
      store.watch(() => {
        const locked = synced();
        for (const key of ADDRESS_KEYS) {
          if (key === "province") inputs.province.control.setDisabled(locked);
          else inputs[key].control.setReadOnly(locked);
        }
      });
    }
    return [
      h("div", { class: "grid-3" }, ADDRESS_KEYS.map((k) => inputs[k].el)),
      withUpload && uploadField(store, path("houseRegFile"), { layout: "field", label: "สำเนาทะเบียนบ้าน", accept: ".jpg,.jpeg,.png,.pdf", maxSizeMB: 5 }).el,
    ];
  };

  const children = [];
  if (sameAsSource) {
    children.push(checkboxField(store, path("sameAs"), { label: sameAsLabel }).el);
    // ติ๊กอยู่และต้นทางเปลี่ยน → คัดลอกตาม
    let lastKey = null;
    store.watch(() => {
      if (!synced()) {
        lastKey = null;
        return;
      }
      const source = store.get(sameAsSource) ?? {};
      const key = JSON.stringify(ADDRESS_KEYS.map((k) => source[k] ?? ""));
      if (key === lastKey) return;
      lastKey = key;
      for (const k of ADDRESS_KEYS) {
        if (store.get(path(k)) !== (source[k] ?? "")) store.set(path(k), source[k] ?? "");
      }
    });
  }

  if (sameAsSource && !sameAsReadOnly) {
    const summary = () => {
      const p = h("p", { class: "address-summary" });
      store.watch(() => {
        p.textContent = formatAddress(store.get(sameAsSource)) || "ยังไม่ได้กรอกที่อยู่ตามทะเบียนบ้าน";
      });
      return p;
    };
    children.push(when(store, synced, summary), when(store, () => !synced(), fields));
  } else {
    children.push(...fields());
  }
  return h("div", { class: "stack-4" }, children);
}

/**
 * คำถาม ใช่/ไม่ (ป้ายซ้าย · ตัวเลือกแบบกล่อง) → ตอบ "ใช่" แล้วแสดงแถวแนบไฟล์ · เปลี่ยนเป็น "ไม่" แล้วล้างไฟล์
 */
export function conditionalUpload(store, path, filePath, { label, yesLabel = "ใช่", noLabel = "ไม่ใช่", uploadLabel, divider = true }) {
  const question = radioField(store, path, {
    label,
    divider,
    options: [
      { value: "yes", label: yesLabel },
      { value: "no", label: noLabel },
    ],
    onChange: (v) => {
      store.set(path, v);
      if (v !== "yes") store.set(filePath, null);
    },
  });
  return h(
    "div",
    {},
    question.el,
    when(store, () => store.get(path) === "yes", () => uploadField(store, filePath, { label: uploadLabel })),
  );
}

/** เชื้อชาติ / สัญชาติ / ศาสนา (3 คอลัมน์ · มีตัวเลือก "อื่นๆ (ระบุ)") */
export function originRow(store, base, options) {
  const select = (key, label) =>
    withOtherField(store, `${base}.${key}`, `${base}.${key}Other`, {
      label,
      options: options(`${key === "ethnicity" ? "ethnicities" : key === "nationality" ? "nationalities" : "religions"}`),
      searchable: true,
    }).el;
  return formRow({
    label: "เชื้อชาติ / สัญชาติ / ศาสนา",
    required: true,
    group: true,
    control: h("div", { class: "grid-3" }, select("ethnicity", "เชื้อชาติ"), select("nationality", "สัญชาติ"), select("religion", "ศาสนา")),
  });
}
