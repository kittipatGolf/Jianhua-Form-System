import { clone } from "../lib/object.js";

export const FIELD_DEFAULTS = Object.freeze({
  shortTextMax: 100,
  longTextMax: 500,
  fileMaxMb: 5,
  fileMaxCount: 3,
  imageMaxCount: 1,
  timeMin: "08:00",
  timeMax: "17:00",
});

export const FIELD_TYPES = Object.freeze([
  { id: "short-text", label: "ข้อความสั้น", category: "basic", defaults: { maxLength: FIELD_DEFAULTS.shortTextMax } },
  { id: "long-text", label: "ข้อความยาว", category: "basic", defaults: { maxLength: FIELD_DEFAULTS.longTextMax } },
  { id: "number", label: "ตัวเลข", category: "basic", defaults: { min: null, max: null, unit: "" } },
  { id: "date", label: "วันที่", category: "basic", defaults: { min: "", max: "today" } },
  { id: "time", label: "เวลา", category: "basic", defaults: { min: FIELD_DEFAULTS.timeMin, max: FIELD_DEFAULTS.timeMax } },
  { id: "select", label: "Dropdown", category: "basic", canSource: true, defaults: { options: ["ตัวเลือก 1", "ตัวเลือก 2"], allowOther: false } },
  { id: "radio", label: "เลือกได้ 1 ข้อ", category: "basic", canSource: true, defaults: { options: ["ตัวเลือก 1", "ตัวเลือก 2"], allowOther: false } },
  { id: "checkbox", label: "เลือกได้หลายข้อ", category: "basic", canSource: true, defaults: { options: ["ตัวเลือก 1", "ตัวเลือก 2"], minSelected: 0, maxSelected: null, allowOther: false } },
  { id: "yes-no", label: "ใช่ / ไม่ใช่", category: "basic", canSource: true, defaults: { options: ["ใช่", "ไม่ใช่"] } },
  { id: "phone", label: "เบอร์โทร", category: "basic", defaults: {} },
  { id: "email", label: "อีเมล", category: "basic", defaults: {} },
  { id: "file", label: "อัปโหลดไฟล์", category: "basic", defaults: { accept: ["pdf", "jpg", "png"], maxMb: FIELD_DEFAULTS.fileMaxMb, maxFiles: FIELD_DEFAULTS.fileMaxCount } },
  { id: "image", label: "อัปโหลดรูป", category: "basic", defaults: { accept: ["jpg", "png"], maxMb: FIELD_DEFAULTS.fileMaxMb, maxFiles: FIELD_DEFAULTS.imageMaxCount } },
  { id: "signature", label: "ลายเซ็น", category: "basic", defaults: {} },
  { id: "acceptance", label: "ยอมรับเงื่อนไข", category: "basic", requiredLocked: true, defaults: { text: "ข้าพเจ้ายอมรับเงื่อนไข", documentUrl: "" } },
  { id: "heading", label: "หัวข้อ / คำอธิบาย", category: "basic", hasRequired: false, defaults: { content: "" } },
  { id: "preset-name", label: "ชื่อ – นามสกุล", category: "preset", defaults: {} },
  { id: "preset-birth", label: "วันเกิดและอายุ", category: "preset", defaults: { calculateAt: "" } },
  { id: "preset-id-card", label: "เลขบัตรประชาชน", category: "preset", defaults: { allowPassport: false } },
  { id: "preset-address", label: "ที่อยู่", category: "preset", defaults: {} },
  { id: "preset-identity", label: "เชื้อชาติ สัญชาติ ศาสนา", category: "preset", canSource: true, defaults: {} },
  { id: "preset-grade", label: "ระดับชั้นที่สมัคร", category: "preset", canSource: true, defaults: {} },
]);

export const fieldType = (type) => FIELD_TYPES.find((item) => item.id === type);

export function createSchemaField(type, overrides = {}) {
  const definition = fieldType(type);
  if (!definition) throw new TypeError(`Unknown field type: ${type}`);
  return {
    id: overrides.id || `field-${crypto.randomUUID?.() ?? Date.now()}`,
    type,
    label: overrides.label || definition.label,
    help: "",
    required: definition.requiredLocked ? true : false,
    core: false,
    ...clone(overrides),
    settings: { ...clone(definition.defaults), ...clone(overrides.settings || {}) },
  };
}

const f = (id, type, label, required = false, settings = {}) => createSchemaField(type, { id, label, required, core: true, settings });
const section = (id, title, items, description = "") => ({ id, title, description, items });

export function createDefaultApplicationSchema({ id = "form-new", name = "ฟอร์มรับสมัครใหม่", status = "draft", year = null } = {}) {
  return {
    id, name, status, year, version: 1, updatedAt: new Date().toISOString(), conditions: [],
    steps: [
      { id: "general", title: "ข้อมูลทั่วไป", sections: [section("general-main", "ข้อมูลการสมัคร", [f("general.gradeLevel", "preset-grade", "ระดับชั้นที่สมัคร", true), f("general.applicationDate", "date", "วันที่สมัคร", true)])] },
      { id: "student", title: "ข้อมูลนักเรียน", sections: [
        section("student-personal", "ข้อมูลส่วนตัว", [f("student.photo", "image", "รูปนักเรียน", true), f("student.name", "preset-name", "ชื่อ – นามสกุล", true), f("student.birthDate", "preset-birth", "วันเกิดและอายุ", true), f("student.bloodType", "select", "หมู่เลือด"), f("student.medicalConditions", "long-text", "โรคประจำตัว")]),
        section("student-id", "บัตรประชาชนและเอกสาร", [f("student.idCard", "preset-id-card", "เลขบัตรประชาชน"), f("student.birthCertFile", "file", "สำเนาสูติบัตร", true), f("student.houseRegFile", "file", "สำเนาทะเบียนบ้าน", true)]),
        section("student-address", "ที่อยู่", [f("student.registeredAddress", "preset-address", "ที่อยู่ตามทะเบียนบ้าน", true), f("student.contactAddress", "preset-address", "ที่อยู่ที่ติดต่อได้", true)]),
        section("student-identity", "ข้อมูลเพิ่มเติม", [f("student.identity", "preset-identity", "เชื้อชาติ สัญชาติ ศาสนา", true), f("student.nameChangeFile", "file", "หลักฐานการเปลี่ยนชื่อ – นามสกุล")]),
      ] },
      { id: "family", title: "ข้อมูลบิดา มารดา และผู้ปกครอง", sections: [
        section("family-status", "ข้อมูลครอบครัว", [f("family.parentsStatus", "select", "สถานภาพบิดามารดา", true)]),
        section("family-parents", "ข้อมูลบิดาและมารดา", [f("family.father", "preset-name", "ข้อมูลบิดา"), f("family.mother", "preset-name", "ข้อมูลมารดา")]),
        section("family-guardian", "ข้อมูลผู้ปกครอง", [f("family.guardian.name", "preset-name", "ชื่อผู้ปกครอง", true), f("family.guardian.relation", "select", "ความสัมพันธ์", true), f("family.guardian.phone", "phone", "เบอร์โทรผู้ปกครอง", true)])
      ] },
      { id: "other", title: "ข้อมูลอื่นๆ", sections: [section("other-main", "ข้อมูลอื่นๆ", [f("other.tuitionReimbursement", "yes-no", "สิทธิ์เบิกค่าเล่าเรียน", true), f("other.studentType", "radio", "ประเภทนักเรียน", true)])] },
      { id: "payment", title: "ชำระเงิน", fixed: true, sections: [] },
      { id: "agreement", title: "มอบตัว", fixed: true, sections: [] },
    ],
  };
}

/* ---------- รายการใน Section ----------
 * section.items = รายการเดียวเรียงตามที่ผู้ปกครองเห็น: ช่อง (field object) หรือ Group { kind: "group", id, title, fields[] }
 * ข้อมูลรุ่นเก่าเก็บแยก section.fields / section.groups → normalizeFormSchema() แปลงเป็น items
 * (ช่องก่อน ตามด้วย Group ตามที่หน้าผู้ปกครองเคยแสดง) · ทุกที่ที่อ่าน Section ใช้ sectionItems() / sectionFields()
 */
export const isGroup = (item) => item?.kind === "group";

/** รายการใน Section ตามลำดับ (รองรับข้อมูลรุ่นเก่าที่ยังไม่ได้แปลง) */
export function sectionItems(section) {
  if (Array.isArray(section?.items)) return section.items;
  return [...(section?.fields || []), ...(section?.groups || []).map((group) => ({ ...group, kind: "group" }))];
}

/** ช่องทั้งหมดใน Section ตามลำดับ (รวมช่องใน Group) */
export const sectionFields = (section) => sectionItems(section).flatMap((item) => (isGroup(item) ? item.fields || [] : [item]));

/** แปลงฟอร์มรุ่นเก่า (fields/groups) เป็น items · แก้ในตัว schema แล้วคืนตัวเดิม */
export function normalizeFormSchema(schema) {
  (schema?.steps || []).forEach((step) => (step.sections || []).forEach((item) => {
    if (Array.isArray(item.items)) return;
    item.items = sectionItems(item);
    delete item.fields;
    delete item.groups;
  }));
  return schema;
}

export function schemaFields(schema) {
  return (schema.steps || []).flatMap((step) => (step.sections || []).flatMap(sectionFields));
}

export function validateFormSchema(schema) {
  const errors = [];
  if (!schema?.id) errors.push("form.id is required");
  if (!String(schema?.name || "").trim()) errors.push("form.name is required");
  if (!Array.isArray(schema?.steps) || !schema.steps.length) errors.push("form.steps must not be empty");
  const ids = new Set();
  const addId = (id, path) => { if (!id) errors.push(`${path}.id is required`); else if (ids.has(id)) errors.push(`duplicate id: ${id}`); else ids.add(id); };
  (schema?.steps || []).forEach((step, stepIndex) => {
    addId(step.id, `steps[${stepIndex}]`);
    if (!String(step.title || "").trim()) errors.push(`steps[${stepIndex}].title is required`);
    (step.sections || []).forEach((item, sectionIndex) => {
      addId(item.id, `steps[${stepIndex}].sections[${sectionIndex}]`);
      sectionItems(item).filter(isGroup).forEach((group) => addId(group.id, `group ${group.title || ""}`));
      sectionFields(item).forEach((field, fieldIndex) => {
        addId(field.id, `field[${fieldIndex}]`);
        if (!fieldType(field.type)) errors.push(`unknown field type: ${field.type}`);
        if (!String(field.label || "").trim()) errors.push(`${field.id || "field"}.label is required`);
      });
    });
  });
  (schema?.conditions || []).forEach((condition) => {
    if (!ids.has(condition.sourceFieldId)) errors.push(`condition source not found: ${condition.sourceFieldId}`);
    (condition.targets || []).forEach((target) => { if (!ids.has(target)) errors.push(`condition target not found: ${target}`); });
  });
  return { valid: errors.length === 0, errors };
}

/** ไอคอนของชนิดช่องในรายการโครงสร้างและแผงเลือกชนิด (ชื่อจาก lib/icons.js) */
export const FIELD_TYPE_ICONS = Object.freeze({
  "short-text": "type", "long-text": "align-left", number: "hash", date: "calendar", time: "clock",
  select: "list", radio: "circle-dot", checkbox: "square-check", "yes-no": "toggle-left",
  phone: "phone", email: "mail", file: "upload", image: "image", signature: "pen", acceptance: "check-circle",
  heading: "heading", "preset-name": "user", "preset-birth": "calendar", "preset-id-card": "id-card",
  "preset-address": "map-pin", "preset-identity": "globe", "preset-grade": "graduation-cap",
});

/** ชนิดนี้ใช้เป็นช่องตัดสินเงื่อนไขได้ไหม */
export const canBeConditionSource = (field) => Boolean(fieldType(field?.type)?.canSource);

/**
 * คำตอบที่เลือกได้ของช่องตัดสิน (ใช้ในข้อ 2 ของ popup เงื่อนไข และตอนประเมิน)
 * formOptions = ผลของ getFormOptions() สำหรับชุดสำเร็จรูประดับชั้น / ศาสนา
 */
export function conditionValues(field, formOptions = {}) {
  const label = (item) => (typeof item === "string" ? item : item?.label ?? item?.value);
  if (["select", "radio", "checkbox"].includes(field?.type)) {
    return [...(field.settings?.options || []), ...(field.settings?.allowOther ? ["อื่นๆ"] : [])].filter(Boolean);
  }
  if (field?.type === "yes-no") return field.settings?.options?.length ? field.settings.options : ["ใช่", "ไม่ใช่"];
  if (field?.type === "preset-grade") {
    return (formOptions.gradeLevels || []).flatMap((level) => (level.grades?.length ? level.grades.map(label) : [label(level)]));
  }
  if (field?.type === "preset-identity") return (formOptions.religions || []).map(label);
  return [];
}

/** ลำดับของช่องและ Section ในฟอร์ม (Section ใช้ลำดับของตัวเอง ก่อนช่องข้างใน) · ใช้ตรวจว่าเป้าหมายอยู่หลังช่องตัดสิน */
export function schemaOrder(schema) {
  const order = new Map();
  let index = 0;
  (schema?.steps || []).forEach((step) => (step.sections || []).forEach((section) => {
    order.set(section.id, index++);
    sectionFields(section).forEach((field) => order.set(field.id, index++));
  }));
  return order;
}

/** Section ทั้งหมดของฟอร์มพร้อมชื่อขั้น */
export function schemaSections(schema) {
  return (schema?.steps || []).flatMap((step) => (step.sections || []).map((section) => ({ step, section })));
}

/** หาช่องหรือ Section จาก id → { kind: "field" | "section", item } */
export function findSchemaNode(schema, id) {
  const field = schemaFields(schema).find((item) => item.id === id);
  if (field) return { kind: "field", item: field };
  const found = schemaSections(schema).find(({ section }) => section.id === id);
  return found ? { kind: "section", item: found.section } : null;
}
