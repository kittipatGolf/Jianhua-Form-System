/**
 * เงื่อนไขในตัวแก้ฟอร์ม (ช่วง H)
 * - conditionSentence(): ประโยค "ถ้าผู้ปกครองเลือก … ในช่อง … → ขึ้นช่อง …" (N70, แผงช่อง)
 * - openConditionDialog(): popup ตั้ง/แก้เงื่อนไข 4 ขั้น + สรุป (C02)
 * - confirmDeleteCondition(): popup ลบเงื่อนไข (C05)
 * - conditionsTab(): แท็บเงื่อนไขทั้งฟอร์ม (N70)
 * - fieldConditionsBlock(): กล่อง "เงื่อนไขของช่องนี้" และ "ช่องนี้ขึ้นเมื่อ…" (N12, C03)
 * ctx = { form, locked, formOptions, markDirty, render, notify(message, type), goTo(id) }
 */
import { CONDITION_ACTIONS, validateCondition } from "../../form-engine/conditions.js";
import { canBeConditionSource, conditionValues, findSchemaNode, schemaFields, schemaOrder, schemaSections } from "../../form-engine/schema.js";
import { h } from "../../lib/dom.js";
import { alert } from "../../../components/ui/alert/alert.js";
import { button } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { chip, chipToggle } from "../../../components/ui/chip/chip.js";
import { confirmAction } from "../../../components/ui/confirm-modal/confirm-modal.js";
import { modal } from "../../../components/ui/modal/modal.js";
import { createSelect } from "../../../components/ui/select/select.js";
import { adminContent } from "../content.js";

const copy = adminContent.conditions;
const fieldCopy = adminContent.formEditor;

const nodeLabel = (form, id) => {
  const node = findSchemaNode(form, id);
  if (!node) return id;
  return node.kind === "section" ? `${copy.sectionPrefix} ${node.item.title}` : node.item.label;
};

/** ขั้นที่ช่องตัดสินอยู่ (ใช้จัดกลุ่มใน N70) */
function stepOf(form, id) {
  return form.steps.find((step) => (step.sections || []).some((section) => section.id === id || schemaFields({ steps: [{ sections: [section] }] }).some((item) => item.id === id)));
}

export function conditionSentence(form, condition, { onTarget } = {}) {
  return h(
    "div",
    { class: "admin-condition-sentence" },
    h("p", {}, `${copy.ifChoose} `, chip({ text: condition.value }), ` ${copy.inField} `, h("strong", {}, nodeLabel(form, condition.sourceFieldId))),
    h(
      "p",
      { class: "admin-condition-sentence__result" },
      "→ ",
      chip({ text: CONDITION_ACTIONS[condition.action] || condition.action, tone: condition.action === "show" ? "success" : "warning" }),
      " ",
      (condition.targets || []).map((target) => chip({ text: nodeLabel(form, target), tone: "primary", onClick: onTarget ? () => onTarget(target) : undefined })),
    ),
  );
}

function conditionBox(condition, ctx) {
  return h(
    "div",
    { class: "admin-condition" },
    conditionSentence(ctx.form, condition, { onTarget: ctx.goTo }),
    !ctx.locked && h(
      "div",
      { class: "admin-condition__actions" },
      button({ text: adminContent.actions.edit, variant: "light", size: "sm", onClick: () => openConditionDialog(ctx, { condition }) }),
      button({ text: "", variant: "ghost", size: "sm", iconLeft: "trash", attrs: { "aria-label": copy.deleteLabel }, onClick: () => confirmDeleteCondition(ctx, condition) }),
    ),
  );
}

export async function confirmDeleteCondition(ctx, condition) {
  const ok = await confirmAction({ title: copy.deleteTitle, description: copy.deleteBody, confirmLabel: copy.deleteConfirm, tone: "danger" });
  if (!ok) return;
  ctx.form.conditions = (ctx.form.conditions || []).filter((item) => item.id !== condition.id);
  ctx.markDirty();
  ctx.render();
  ctx.notify(copy.deleted, "success");
}

/** N70 */
export function conditionsTab(ctx) {
  const conditions = ctx.form.conditions || [];
  const steps = ctx.form.steps.filter((step) => conditions.some((condition) => stepOf(ctx.form, condition.sourceFieldId) === step));
  return h(
    "div",
    { class: "admin-conditions" },
    alert({ type: "info", text: copy.tabAlert }),
    // ปุ่มเพิ่มอยู่ในเนื้อหาแท็บ (หัวหน้าเก็บปุ่มบันทึก/เผยแพร่ไว้เหมือนแท็บอื่น) · ตอนว่างใช้ปุ่มในกล่องว่างแทน
    conditions.length > 0 && !ctx.locked && h("div", { class: "admin-conditions__toolbar" }, button({ text: copy.add, iconLeft: "plus", onClick: () => openConditionDialog(ctx) })),
    conditions.length
      ? steps.map((step) => {
        const list = conditions.filter((condition) => stepOf(ctx.form, condition.sourceFieldId) === step);
        return card({
          title: `ขั้นที่ ${ctx.form.steps.indexOf(step) + 1} · ${step.title}`,
          actions: h("span", { class: "c-muted" }, copy.count(list.length)),
          children: list.map((condition) => conditionBox(condition, ctx)),
        });
      })
      : card({ className: "admin-editor-empty", children: [h("strong", {}, copy.empty), h("p", { class: "c-muted" }, copy.emptyHint), !ctx.locked && button({ text: copy.add, iconLeft: "plus", onClick: () => openConditionDialog(ctx) })] }),
  );
}

/** N12 / C03 · กล่องเงื่อนไขในแผงตั้งค่าช่อง */
export function fieldConditionsBlock(item, ctx) {
  const asSource = (ctx.form.conditions || []).filter((condition) => condition.sourceFieldId === item.id);
  const asTarget = (ctx.form.conditions || []).filter((condition) => condition.targets?.includes(item.id));
  return h(
    "section",
    { class: "admin-field-conditions" },
    asTarget.length > 0 && h(
      "div",
      { class: "admin-field-conditions__controlled" },
      asTarget.map((condition) => h(
        "div",
        {},
        h("strong", {}, condition.action === "show" ? fieldCopy.controlledBy : fieldCopy.controlledOptional),
        h("p", {}, `${copy.ifChoose} `, chip({ text: condition.value }), ` ${copy.inField} `, chip({ text: nodeLabel(ctx.form, condition.sourceFieldId), tone: "primary", onClick: () => ctx.goTo(condition.sourceFieldId) })),
      )),
    ),
    h("strong", { class: "t-label" }, fieldCopy.conditionsTitle),
    canBeConditionSource(item)
      ? [
        h("p", { class: "c-muted admin-type-note" }, fieldCopy.conditionsSourceHint),
        asSource.map((condition) => conditionBox(condition, ctx)),
        !ctx.locked && button({ text: copy.add, variant: "outline-primary", size: "sm", iconLeft: "plus", onClick: () => openConditionDialog(ctx, { sourceFieldId: item.id }) }),
      ]
      : h("p", { class: "c-muted admin-type-note" }, fieldCopy.conditionsNotSource),
  );
}

/** C02 · popup ตั้ง/แก้เงื่อนไข */
export function openConditionDialog(ctx, { condition, sourceFieldId } = {}) {
  const editing = Boolean(condition);
  const draft = condition
    ? structuredClone(condition)
    : { id: `condition-${crypto.randomUUID?.() ?? Date.now()}`, sourceFieldId: sourceFieldId || "", value: "", action: "show", targets: [] };
  const fields = schemaFields(ctx.form);
  const order = schemaOrder(ctx.form);
  const sources = fields.filter(canBeConditionSource);

  const stepBox = (n, title, source, help, content) => h(
    "section",
    { class: "admin-condition-step" },
    h("header", {}, h("span", { class: "admin-condition-step__number" }, n), h("strong", {}, title), h("span", { class: `admin-condition-step__source${source === copy.fromSystem ? " admin-condition-step__source--system" : ""}` }, source)),
    content,
    h("p", { class: "c-muted admin-type-note" }, help),
  );

  const sourceSelect = createSelect({
    value: draft.sourceFieldId, placeholder: copy.step1Placeholder, ariaLabel: copy.step1, searchable: sources.length > 8,
    options: sources.map((item) => ({ value: item.id, label: item.label })),
    onChange: (value) => { draft.sourceFieldId = value; draft.value = ""; draft.targets = draft.targets.filter((target) => (order.get(target) ?? -1) > (order.get(value) ?? Infinity)); draw(); },
  });
  const valuesSlot = h("div", { class: "admin-chip-row" });
  const actionsSlot = h("div", { class: "admin-chip-row" });
  const targetsSlot = h("div", { class: "admin-chip-row" });
  const targetPicker = h("div", { class: "admin-condition-target-picker" });
  const summary = h("div", { class: "admin-condition-summary" });
  const errorSlot = h("div");

  function eligibleTargets() {
    const after = order.get(draft.sourceFieldId) ?? Infinity;
    const sections = schemaSections(ctx.form).map(({ step, section }) => ({ value: section.id, label: `${copy.sectionPrefix} ${section.title} · ${step.title}` }));
    const fieldOptions = fields.map((item) => ({ value: item.id, label: item.label }));
    return [...sections, ...fieldOptions]
      .filter((option) => option.value !== draft.sourceFieldId && (order.get(option.value) ?? -1) > after && !draft.targets.includes(option.value))
      .sort((a, b) => order.get(a.value) - order.get(b.value));
  }

  function draw() {
    // select ไม่เปลี่ยนค่าที่แสดงเอง (ค่ามาจาก draft) ต้องตั้งทุกครั้งที่วาด
    sourceSelect.setValue(draft.sourceFieldId);
    const source = fields.find((item) => item.id === draft.sourceFieldId);
    const values = source ? conditionValues(source, ctx.formOptions) : [];
    valuesSlot.replaceChildren(...(values.length
      ? values.map((value) => chipToggle({ text: value, pressed: draft.value === value, onClick: () => { draft.value = value; draw(); } }))
      : [h("span", { class: "c-muted" }, copy.step2Empty)]));
    actionsSlot.replaceChildren(...Object.entries(CONDITION_ACTIONS).map(([value, label]) => chipToggle({ text: label, pressed: draft.action === value, onClick: () => { draft.action = value; draw(); } })));
    targetsSlot.replaceChildren(...draft.targets.map((target) => chip({ text: nodeLabel(ctx.form, target), tone: "primary", onRemove: () => { draft.targets = draft.targets.filter((item) => item !== target); draw(); } })));
    const options = eligibleTargets();
    targetPicker.replaceChildren(source && options.length
      ? createSelect({ value: "", placeholder: copy.pickTargetPlaceholder, ariaLabel: copy.pickTarget, searchable: options.length > 8, options, onChange: (value) => { if (value) { draft.targets.push(value); draw(); } } }).el
      : h("span", { class: "c-muted" }, source ? "—" : copy.step2Empty));
    const complete = source && draft.value && draft.targets.length;
    summary.replaceChildren(h("strong", {}, copy.summary), complete ? conditionSentence(ctx.form, draft) : h("p", { class: "c-muted" }, copy.summaryIncomplete));
  }

  let dialog;
  const save = () => {
    const errors = validateCondition(ctx.form, draft);
    if (errors.length) {
      errorSlot.replaceChildren(alert({ type: "danger", text: errors.join(" · ") }));
      return;
    }
    ctx.form.conditions ||= [];
    const index = ctx.form.conditions.findIndex((item) => item.id === draft.id);
    if (index >= 0) ctx.form.conditions[index] = draft;
    else ctx.form.conditions.push(draft);
    dialog.close();
    ctx.markDirty();
    ctx.render();
    ctx.notify(copy.saved, "success");
  };

  dialog = modal({
    title: editing ? copy.dialogEditTitle : copy.dialogTitle,
    size: "xl",
    className: "admin-condition-dialog",
    onClose: () => dialog.close(),
    body: h(
      "div",
      { class: "admin-condition-form" },
      h("p", { class: "c-muted" }, copy.dialogDescription),
      stepBox(1, copy.step1, copy.fromForm, copy.step1Help, sourceSelect.el),
      stepBox(2, copy.step2, copy.fromOptions, copy.step2Help, valuesSlot),
      stepBox(3, copy.step3, copy.fromSystem, copy.step3Help, actionsSlot),
      stepBox(4, copy.step4, copy.fromForm, copy.step4Help, h("div", { class: "admin-condition-targets" }, targetsSlot, targetPicker)),
      summary,
      errorSlot,
    ),
    footer: [
      button({ text: adminContent.actions.cancel, variant: "light", onClick: () => dialog.close() }),
      button({ text: copy.save, onClick: save }),
    ],
  });
  draw();
  dialog.open();
}
