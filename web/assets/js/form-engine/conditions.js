/**
 * เงื่อนไขของฟอร์ม (ใช้ร่วมกันใน CMS, หน้าดูตัวอย่าง และฟอร์มฝั่ง user)
 * condition = { id, sourceFieldId, value, action: "show" | "optional", targets: [fieldId | sectionId] }
 * - show: เป้าหมายซ่อนไว้จนกว่าผู้ปกครองตอบตรง
 * - optional: เป้าหมายยังแสดง แต่ไม่ต้องกรอกเมื่อผู้ปกครองตอบตรง
 */
import { findSchemaNode, schemaOrder } from "./schema.js";

export const CONDITION_ACTIONS = Object.freeze({ show: "ขึ้นช่อง", optional: "ไม่ต้องกรอก" });

/** คำตอบของช่องตรงกับค่าที่ตั้งไว้ไหม (checkbox = มีค่านี้ในรายการที่เลือก) */
export function answerMatches(answer, value) {
  if (Array.isArray(answer)) return answer.includes(value);
  if (answer && typeof answer === "object") return answer.value === value || answer.label === value;
  return answer === value;
}

/**
 * ประเมินเงื่อนไขทั้งฟอร์ม
 * getAnswer(fieldId) คืนคำตอบปัจจุบันของช่อง
 * คืน { hidden: Set<id>, optional: Set<id> } ของช่อง/Section ที่ต้องซ่อน หรือไม่บังคับกรอก
 */
export function evaluateConditions(schema, getAnswer) {
  const hidden = new Set();
  const optional = new Set();
  const shownBy = new Map();
  (schema?.conditions || []).forEach((condition) => {
    const matched = answerMatches(getAnswer(condition.sourceFieldId), condition.value);
    (condition.targets || []).forEach((target) => {
      if (condition.action === "show") {
        shownBy.set(target, (shownBy.get(target) || false) || matched);
      } else if (condition.action === "optional" && matched) {
        optional.add(target);
      }
    });
  });
  shownBy.forEach((shown, target) => { if (!shown) hidden.add(target); });
  // ช่องตัดสินที่ถูกซ่อน: คำตอบไม่นับ ซ่อนเป้าหมายแบบ show ต่อด้วย
  let changed = true;
  while (changed) {
    changed = false;
    (schema?.conditions || []).forEach((condition) => {
      if (!hidden.has(condition.sourceFieldId) || condition.action !== "show") return;
      (condition.targets || []).forEach((target) => { if (!hidden.has(target)) { hidden.add(target); changed = true; } });
    });
  }
  return { hidden, optional };
}

/** เงื่อนไขที่ผูกกับช่อง/Section นี้ (เป็นช่องตัดสิน หรือเป็นเป้าหมาย) */
export function conditionsFor(schema, id) {
  return (schema?.conditions || []).filter((condition) => condition.sourceFieldId === id || condition.targets?.includes(id));
}

/** ตรวจเงื่อนไข 1 ข้อตามกฎ handoff: ช่องตัดสินมีอยู่ มีคำตอบ มีเป้าหมาย และเป้าหมายอยู่หลังช่องตัดสิน */
export function validateCondition(schema, condition) {
  const errors = [];
  const order = schemaOrder(schema);
  if (!findSchemaNode(schema, condition.sourceFieldId)) errors.push("เลือกช่องที่ใช้ตัดสิน");
  if (!condition.value) errors.push("เลือกคำตอบที่ผู้ปกครองเลือก");
  if (!CONDITION_ACTIONS[condition.action]) errors.push("เลือกว่าให้ทำอะไร");
  if (!condition.targets?.length) errors.push("เลือกช่องที่ได้รับผลอย่างน้อย 1 ช่อง");
  (condition.targets || []).forEach((target) => {
    if (target === condition.sourceFieldId) errors.push("ช่องที่ได้รับผลต้องไม่ใช่ช่องที่ใช้ตัดสิน");
    else if ((order.get(target) ?? -1) <= (order.get(condition.sourceFieldId) ?? Infinity)) errors.push("ช่องที่ได้รับผลต้องอยู่หลังช่องที่ใช้ตัดสิน");
  });
  return [...new Set(errors)];
}

/** เงื่อนไขที่ผิดลำดับหลังย้ายช่อง/Section (ใช้กันการย้ายที่ทำให้เป้าหมายอยู่ก่อนช่องตัดสิน) */
export function brokenConditions(schema) {
  return (schema?.conditions || []).filter((condition) => validateCondition(schema, condition).length > 0);
}
