/**
 * แสดงฟอร์มจาก schema (ช่วง I) · ใช้ในหน้าดูตัวอย่างของ CMS และฟอร์มฝั่ง user เมื่อเปิด USE_FORM_SCHEMA
 * - answerPath(field): ที่เก็บคำตอบใน store · ช่องหลักใช้ id (เช่น student.photo) · ช่องที่เพิ่มเองเก็บใน custom.<id>
 * - renderSchemaStep(): ขั้นหนึ่งของฟอร์ม → element (Section = sectionCard, Group = หัวข้อย่อย)
 * - schemaValidator(): validate(values) สำหรับ createFormStore ตามช่องที่แสดงอยู่และเงื่อนไข
 * ชุดสำเร็จรูปเก็บค่าเป็น object ใต้ path ของช่อง เช่น ระดับชั้น = { level, grade } (ดู docs/form-schema.md)
 */
import { formatAge } from "../lib/date.js";
import { OTHER_VALUE } from "../lib/data.js";
import { getPath } from "../lib/object.js";
import { h } from "../lib/dom.js";
import { messages } from "../messages.js";
import { formRow } from "../../components/form/field/field.js";
import { sectionCard, setSectionCardNo } from "../../components/form/section-card/section-card.js";
import { createCheckbox } from "../../components/ui/checkbox/checkbox.js";
import { createInput } from "../../components/ui/input/input.js";
import { createSelect } from "../../components/ui/select/select.js";
import { createTextarea } from "../../components/ui/textarea/textarea.js";
import { checkboxField, dateField, multiUploadField, radioField, selectField, signatureField, textField, uploadField, withOtherField } from "./bind.js";
import { evaluateConditions } from "./conditions.js";
import { addressGroup, nameGroup, originRow } from "./groups.js";
import { isGroup, schemaFields, sectionFields, sectionItems } from "./schema.js";
import { when } from "./store.js";

const prefixSetFor = (path) => (path.startsWith("student") ? "student" : path.includes("father") ? "father" : path.includes("mother") ? "mother" : "guardian");

export const answerPath = (item) => (item.core ? item.id : `custom.${item.id}`);

const opt = (list) => (list || []).map((value) => ({ value, label: value }));
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ACCEPT_MIME = { pdf: ".pdf", jpg: ".jpg,.jpeg", png: ".png", doc: ".doc,.docx", xls: ".xls,.xlsx" };

/** คำตอบของช่องตัดสินที่ใช้เทียบกับเงื่อนไข */
export function conditionAnswer(item, values) {
  const value = getPath(values, answerPath(item));
  if (item.type === "preset-grade") return value?.grade || value?.levelLabel || "";
  if (item.type === "preset-identity") return value?.religion === OTHER_VALUE ? "อื่นๆ" : value?.religion || "";
  if (value === OTHER_VALUE) return "อื่นๆ";
  if (Array.isArray(value)) return value.map((entry) => (entry === OTHER_VALUE ? "อื่นๆ" : entry));
  return value;
}

export function conditionState(schema, values) {
  const byId = new Map(schemaFields(schema).map((item) => [item.id, item]));
  return evaluateConditions(schema, (id) => (byId.has(id) ? conditionAnswer(byId.get(id), values) : undefined));
}

const isEmpty = (value) => value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);

/** validate(values) → { path: message } ของขั้นที่ระบุ (ไม่ส่ง stepIds = ทุกขั้น) */
export function schemaValidator(schema, stepIds) {
  return (values) => {
    const errors = {};
    const { hidden, optional } = conditionState(schema, values);
    const steps = schema.steps.filter((step) => !step.fixed && (!stepIds || stepIds.includes(step.id)));
    const add = (path, message) => { if (!errors[path]) errors[path] = message; };
    steps.forEach((step) => (step.sections || []).forEach((section) => {
      if (hidden.has(section.id)) return;
      const sectionOptional = optional.has(section.id);
      sectionFields(section).forEach((item) => {
        if (hidden.has(item.id) || item.type === "heading") return;
        const path = answerPath(item);
        const value = getPath(values, path);
        const s = item.settings || {};
        const required = item.required && !sectionOptional && !optional.has(item.id);
        switch (item.type) {
          case "preset-name":
            if (required) ["prefix", "firstName", "lastName"].forEach((key) => { if (isEmpty(value?.[key])) add(`${path}.${key}`, key === "prefix" ? messages.requiredSelect : messages.required); });
            if (value?.prefix === OTHER_VALUE && isEmpty(value?.prefixOther)) add(`${path}.prefixOther`, messages.requiredOther);
            return;
          case "preset-address":
            if (required) ["houseNo", "subdistrict", "district", "province", "postcode"].forEach((key) => { if (isEmpty(value?.[key])) add(`${path}.${key}`, key === "province" ? messages.requiredSelect : messages.required); });
            if (value?.postcode && !/^\d{5}$/.test(value.postcode)) add(`${path}.postcode`, messages.postcode);
            return;
          case "preset-identity":
            ["ethnicity", "nationality", "religion"].forEach((key) => {
              if (required && isEmpty(value?.[key])) add(`${path}.${key}`, messages.requiredSelect);
              if (value?.[key] === OTHER_VALUE && isEmpty(value?.[`${key}Other`])) add(`${path}.${key}Other`, messages.requiredOther);
            });
            return;
          case "preset-grade":
            if (required && isEmpty(value?.level)) add(`${path}.level`, messages.requiredSelect);
            else if (required && value?.hasGrades && isEmpty(value?.grade)) add(`${path}.grade`, messages.requiredSelect);
            return;
          case "preset-id-card": {
            const digits = String(value || "").replace(/\D/g, "");
            if (required && !digits && !(s.allowPassport && value)) add(path, messages.required);
            else if (digits && !s.allowPassport && digits.length !== 13) add(path, messages.id13Length);
            return;
          }
          case "acceptance":
            if (!value) add(path, messages.consentRequired);
            return;
          case "signature":
            if (required && !value) add(path, messages.signatureRequired);
            return;
          case "file":
          case "image":
            if (required && isEmpty(value)) add(path, messages.requiredFile);
            return;
          case "checkbox": {
            const list = Array.isArray(value) ? value : [];
            if (required && !list.length) add(path, messages.requiredSelect);
            else if (s.minSelected && list.length && list.length < s.minSelected) add(path, `กรุณาเลือกอย่างน้อย ${s.minSelected} ข้อ`);
            else if (s.maxSelected && list.length > s.maxSelected) add(path, `เลือกได้ไม่เกิน ${s.maxSelected} ข้อ`);
            if (list.includes(OTHER_VALUE) && isEmpty(getPath(values, `${path}Other`))) add(`${path}Other`, messages.requiredOther);
            return;
          }
          default:
            if (required && isEmpty(value)) add(path, ["select", "radio", "yes-no", "date", "time", "preset-birth"].includes(item.type) ? messages.requiredSelect : messages.required);
            if (isEmpty(value)) return;
            if (["select", "radio"].includes(item.type) && value === OTHER_VALUE && isEmpty(getPath(values, `${path}Other`))) add(`${path}Other`, messages.requiredOther);
            if (item.type === "phone" && String(value).replace(/\D/g, "").length !== 10) add(path, messages.phone);
            if (item.type === "email" && !EMAIL.test(value)) add(path, messages.email);
            if (item.type === "number") {
              const n = Number(value);
              if (Number.isNaN(n)) add(path, "กรุณากรอกเป็นตัวเลข");
              else if (s.min !== null && s.min !== undefined && s.min !== "" && n < Number(s.min)) add(path, `ต้องไม่น้อยกว่า ${s.min}`);
              else if (s.max !== null && s.max !== undefined && s.max !== "" && n > Number(s.max)) add(path, `ต้องไม่เกิน ${s.max}`);
            }
            if (item.type === "time") {
              if (s.min && value < s.min) add(path, `เลือกเวลาตั้งแต่ ${s.min}`);
              else if (s.max && value > s.max) add(path, `เลือกเวลาไม่เกิน ${s.max}`);
            }
            if (["short-text", "long-text"].includes(item.type) && s.maxLength && String(value).length > s.maxLength) add(path, `ไม่เกิน ${s.maxLength} ตัวอักษร`);
        }
      });
    }));
    return errors;
  };
}

/* ---------- แสดงช่อง ---------- */

/** แถวที่ผูกค่าเองกับ store (ช่องที่ bind.js ไม่มี: ข้อความยาว · เวลา · ตัวเลข · checkbox หลายข้อ) */
function customRow(store, path, { label, required, helper, build }) {
  const row = formRow({ id: path.replace(/\./g, "-"), label, required, helper, control: (p) => build(p) });
  store.watch(() => row.setError(store.error(path)));
  return row;
}

function fieldElement(item, store, ctx) {
  const path = answerPath(item);
  const s = item.settings || {};
  const required = ctx.isRequired(item);
  const common = { label: item.label, required, helper: item.help || undefined };
  switch (item.type) {
    case "short-text":
      return textField(store, path, { ...common, maxLength: s.maxLength || undefined }).el;
    case "long-text":
      return customRow(store, path, { ...common, build: (p) => {
        const area = createTextarea({ id: p.id, value: store.get(path) ?? "", maxLength: s.maxLength || undefined, ariaRequired: p.ariaRequired, describedBy: p.describedBy, onInput: (v) => store.set(path, v), onBlur: () => store.touch(path) });
        return area;
      } }).el;
    case "number":
    case "time":
      return customRow(store, path, { ...common, helper: item.help || (item.type === "number" && s.unit ? `หน่วย: ${s.unit}` : undefined), build: (p) => createInput({
        id: p.id, type: item.type, value: store.get(path) ?? "", inputMode: item.type === "number" ? "decimal" : undefined,
        ariaRequired: p.ariaRequired, describedBy: p.describedBy, onInput: (v) => store.set(path, v), onBlur: () => store.touch(path),
      }) }).el;
    case "date":
      return dateField(store, path, common).el;
    case "phone":
      return textField(store, path, { ...common, mask: "phone", placeholder: "0xx-xxx-xxxx" }).el;
    case "email":
      return textField(store, path, { ...common, type: "email", autoComplete: "email", placeholder: "name@example.com" }).el;
    case "select":
    case "radio":
      if (s.allowOther) return withOtherField(store, path, `${path}Other`, { ...common, layout: "row", type: item.type, options: opt(s.options), variant: "boxed" }).el;
      return item.type === "select"
        ? selectField(store, path, { ...common, options: opt(s.options), placeholder: "++เลือก++" }).el
        : radioField(store, path, { ...common, options: opt(s.options) }).el;
    case "yes-no":
      return radioField(store, path, { ...common, options: opt(s.options?.length ? s.options : ["ใช่", "ไม่ใช่"]) }).el;
    case "checkbox": {
      const options = [...opt(s.options), ...(s.allowOther ? [{ value: OTHER_VALUE, label: "อื่นๆ (ระบุ)" }] : [])];
      const row = customRow(store, path, { ...common, build: () => {
        const boxes = options.map((option) => {
          const box = createCheckbox({ label: option.label, onChange: (checked) => {
            const list = new Set(store.get(path) || []);
            if (checked) list.add(option.value); else list.delete(option.value);
            store.set(path, [...list]);
            store.touch(path);
          } });
          store.watch(() => box.setValue((store.get(path) || []).includes(option.value)));
          return box.el;
        });
        return h("div", { class: "schema-checks" }, boxes, s.allowOther && when(store, () => (store.get(path) || []).includes(OTHER_VALUE), () => textField(store, `${path}Other`, { layout: "field", label: "ระบุ" })));
      } });
      return row.el;
    }
    // อัปโหลดไฟล์ = กล่องลากไฟล์ + รายชื่อไฟล์ · อัปโหลดรูป = กรอบรูปพร้อมรูปตัวอย่าง (แบบรูปชุดนักเรียน 1 นิ้ว)
    // จำนวนสูงสุด (maxFiles) มากกว่า 1 = แนบได้หลายไฟล์ เก็บเป็น array · ช่องหลักของระบบแนบได้ 1 ไฟล์เสมอ (ค่าเป็น FileRef เดียว)
    case "file": {
      const accept = (s.accept || []).map((kind) => ACCEPT_MIME[kind] || `.${kind}`).join(",");
      const hint = `รองรับ ${(s.accept || []).map((kind) => kind.toUpperCase()).join(", ")} ขนาดไม่เกิน ${s.maxMb} MB`;
      if (!item.core && (s.maxFiles || 1) > 1) return multiUploadField(store, path, { ...common, accept, maxSizeMB: s.maxMb || undefined, maxFiles: s.maxFiles, hint }).el;
      return uploadField(store, path, { ...common, accept, maxSizeMB: s.maxMb || undefined, variant: "drop", hint }).el;
    }
    case "image": {
      const hint = `รองรับ JPG, PNG ขนาดไม่เกิน ${s.maxMb} MB`;
      if (!item.core && (s.maxFiles || 1) > 1) return multiUploadField(store, path, { ...common, accept: ".jpg,.jpeg,.png", maxSizeMB: s.maxMb || undefined, maxFiles: s.maxFiles, hint }).el;
      return uploadField(store, path, { ...common, kind: "photo", caption: "ยังไม่มีรูป", maxSizeMB: s.maxMb || undefined, hint }).el;
    }
    case "signature":
      return signatureField(store, path, common).el;
    case "acceptance":
      return h(
        "div",
        { class: "schema-acceptance" },
        s.text && h("p", { class: "t-body" }, s.text),
        s.documentUrl && h("a", { href: s.documentUrl, target: "_blank", rel: "noopener noreferrer", class: "focus-ring" }, "อ่านเอกสารฉบับเต็ม"),
        checkboxField(store, path, { label: item.label }).el,
        errorSlot(store, path),
      );
    case "heading":
      return h("div", { class: "schema-heading" }, h("h3", { class: "t-h3 c-text" }, item.label), (s.content || item.help) && h("p", { class: "t-secondary c-muted" }, s.content || item.help));
    case "preset-name":
      return formRow({ label: item.label, required, helper: item.help || undefined, group: true, control: nameGroup(store, path, prefixSetFor(path)) }).el;
    case "preset-birth": {
      const age = h("p", { class: "t-secondary c-muted" });
      store.watch(() => { const birth = store.get(path); const text = formatAge(birth, s.calculateAt || undefined); age.textContent = text ? `อายุ ${text}` : ""; });
      return h("div", {}, dateField(store, path, common).el, age);
    }
    case "preset-id-card":
      return textField(store, path, s.allowPassport
        ? { ...common, placeholder: "เลขบัตรประชาชน หรือเลขพาสปอร์ต" }
        : { ...common, mask: "id13", placeholder: "x-xxxx-xxxxx-xx-x" }).el;
    case "preset-address":
      return formRow({ label: item.label, required, helper: item.help || undefined, group: true, control: addressGroup(store, path) }).el;
    case "preset-identity":
      return originRow(store, path, (key) => opt((ctx.formOptions[key] || []).map((entry) => entry.label ?? entry))).el;
    case "preset-grade":
      return gradeRow(item, store, ctx, common);
    default:
      return null;
  }
}

function errorSlot(store, path) {
  const slot = h("p", { class: "field__error t-caption", role: "alert", hidden: true });
  store.watch(() => { const message = store.error(path); slot.hidden = !message; slot.textContent = message || ""; });
  return slot;
}

function gradeRow(item, store, ctx, common) {
  const path = answerPath(item);
  const levels = ctx.formOptions.gradeLevels || [];
  const levelOf = (value) => levels.find((level) => level.value === value);
  const grade = createSelect({ ariaLabel: "ชั้นที่สมัคร", placeholder: "++เลือก++ ชั้น", onChange: (value) => store.set(path, { ...store.get(path), grade: value }), onBlur: () => store.touch(`${path}.grade`) });
  const level = createSelect({
    ariaLabel: item.label,
    placeholder: "++เลือก++ ระดับ",
    options: levels.map(({ value, label }) => ({ value, label })),
    onChange: (value) => {
      const picked = levelOf(value);
      store.set(path, { level: value, levelLabel: picked?.label || "", hasGrades: Boolean(picked?.grades?.length), grade: "" });
    },
    onBlur: () => store.touch(`${path}.level`),
  });
  const gradeCell = h("div", {}, grade.el);
  store.watch(() => {
    const value = store.get(path) || {};
    level.setValue(value.level || "");
    const picked = levelOf(value.level);
    gradeCell.hidden = !picked?.grades?.length;
    grade.setOptions((picked?.grades || []).map((entry) => ({ value: entry.label ?? entry, label: entry.label ?? entry })));
    grade.setValue(value.grade || "");
  });
  const row = formRow({ label: common.label, required: common.required, helper: common.helper, group: true, control: h("div", { class: "grid-2" }, level.el, gradeCell) });
  store.watch(() => row.setError(store.error(`${path}.level`) || store.error(`${path}.grade`)));
  return row.el;
}

/**
 * ขั้นหนึ่งของฟอร์ม → element
 * ctx = { schema, formOptions }
 */
export function renderSchemaStep(schema, step, store, { formOptions = {} } = {}) {
  const state = () => conditionState(schema, store.values);
  const ctx = {
    formOptions,
    isRequired: (item) => {
      if (!item.required || item.type === "heading") return false;
      const { optional } = state();
      const section = (step.sections || []).find((entry) => sectionFields(entry).includes(item));
      return optional.has(item.id) || optional.has(section?.id) ? "optional" : true;
    },
  };
  // แสดงช่องเมื่อไม่ถูกซ่อนด้วยเงื่อนไข (ป้าย "ไม่บังคับ" คำนวณตอนสร้างแถว · การตรวจใช้สถานะล่าสุดเสมอ)
  const show = (item) => when(store, () => !state().hidden.has(item.id), () => fieldElement(item, store, ctx));
  const sections = (step.sections || []).map((section, index) => when(store, () => !state().hidden.has(section.id), () => sectionCard({
    no: index + 1,
    title: section.title,
    children: [
      section.description && h("p", { class: "t-secondary c-muted schema-section__description" }, section.description),
      // ช่องและ Group เรียงตาม items (ลำดับเดียวกับในหลังบ้าน)
      ...sectionItems(section).map((entry) => (isGroup(entry)
        ? h("div", { class: "schema-group" }, h("h3", { class: "t-body-medium c-text schema-group__title" }, entry.title), (entry.fields || []).map(show))
        : show(entry))),
    ],
  })));
  const root = h("div", { class: "schema-step" }, sections);
  // เลข Section นับเฉพาะที่แสดงอยู่ (Section ที่ถูกซ่อนด้วยเงื่อนไขไม่กินเลข) · watch นี้ลงทะเบียนหลัง when() ของ Section จึงทำงานหลัง DOM เปลี่ยนแล้ว
  store.watch(() => {
    [...root.children].filter((child) => child.matches("section")).forEach((section, index) => setSectionCardNo(section, index + 1));
  });
  return root;
}
