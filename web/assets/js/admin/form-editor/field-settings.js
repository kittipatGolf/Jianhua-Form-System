/**
 * แผงขวาของตัวแก้ฟอร์ม ส่วนช่อง (ช่วง G)
 * - typePicker(): N40 เลือกชนิดช่องใหม่ 22 ชนิด
 * - typeSettings(): N41-xx ตั้งค่าเฉพาะชนิด
 * ctx = { form, locked, markDirty, render, notify(message, type) }
 */
import { FIELD_DEFAULTS, FIELD_TYPE_ICONS, FIELD_TYPES, fieldType } from "../../form-engine/schema.js";
import { h, icon } from "../../lib/dom.js";
import { alert } from "../../../components/ui/alert/alert.js";
import { button } from "../../../components/ui/button/button.js";
import { card } from "../../../components/ui/card/card.js";
import { createCheckbox } from "../../../components/ui/checkbox/checkbox.js";
import { createInput } from "../../../components/ui/input/input.js";
import { createSelect } from "../../../components/ui/select/select.js";
import { createSwitch } from "../../../components/ui/switch/switch.js";
import { createTextarea } from "../../../components/ui/textarea/textarea.js";
import { field } from "../../../components/form/field/field.js";
import { adminContent } from "../content.js";

const copy = adminContent.formEditor;

/** N40 · แผงเลือกชนิดช่อง */
export function typePicker({ onPick, onCancel }) {
  const group = (category, title, description) => h(
    "section",
    { class: "admin-type-picker__group" },
    h("header", {}, h("strong", {}, title), h("span", { class: "c-muted" }, description)),
    h(
      "div",
      { class: "admin-type-picker__grid" },
      FIELD_TYPES.filter((type) => type.category === category).map((type) => h(
        "button",
        { type: "button", class: "admin-type-option focus-ring", onClick: () => onPick(type.id) },
        icon(FIELD_TYPE_ICONS[type.id] || "file", { size: "sm" }),
        h("span", {}, type.label),
      )),
    ),
  );
  return card({
    title: copy.pickerTitle,
    className: "admin-editor-settings",
    actions: button({ text: adminContent.actions.cancel, variant: "light", size: "sm", onClick: onCancel }),
    children: [
      h("p", { class: "c-muted" }, copy.pickerHint),
      group("basic", copy.basicTypes, copy.basicTypesHint),
      group("preset", copy.presetTypes, copy.presetTypesHint),
    ],
  });
}

/** ตัวเลือกของ select "ชนิดช่อง" */
export const typeSelectOptions = () => FIELD_TYPES.map((type) => ({ value: type.id, label: `${type.category === "preset" ? `${copy.presetPrefix} ` : ""}${type.label}` }));

/** ส่วน "ตั้งค่าเฉพาะชนิดนี้" ของช่อง */
export function typeSettings(item, ctx) {
  const s = (item.settings ||= {});
  const disabled = ctx.locked;
  const set = (key, value) => { s[key] = value; ctx.markDirty(); };
  const num = (label, key, { min = 0, help, locked = false } = {}) => field({
    label,
    helper: help,
    control: (a) => createInput({ ...a, type: "number", value: locked ? 1 : s[key] ?? "", disabled: disabled || locked, onInput: (value) => set(key, value === "" ? null : Math.max(min, Number(value))) }),
  }).el;
  const text = (label, key, { help, placeholder } = {}) => field({ label, helper: help, control: (a) => createInput({ ...a, value: s[key] ?? "", placeholder, disabled, onInput: (value) => set(key, value) }) }).el;
  const area = (label, key, help) => field({ label, helper: help, control: (a) => createTextarea({ ...a, value: s[key] ?? "", disabled, onInput: (value) => set(key, value) }) }).el;
  const sw = (label, key, description) => createSwitch({ label, description, checked: Boolean(s[key]), disabled, onChange: (value) => set(key, value) }).el;
  const note = (message) => h("p", { class: "c-muted admin-type-note" }, message);
  const row = (...children) => h("div", { class: "admin-settings-row" }, children);

  switch (item.type) {
    case "short-text":
      return [num(copy.maxLength, "maxLength", { min: 1, help: copy.maxLengthHelp(FIELD_DEFAULTS.shortTextMax) })];
    case "long-text":
      return [num(copy.maxLength, "maxLength", { min: 1, help: copy.maxLengthHelp(FIELD_DEFAULTS.longTextMax) })];
    case "number":
      return [row(num(copy.min, "min", { min: -Infinity }), num(copy.max, "max", { min: -Infinity }), text(copy.unit, "unit", { placeholder: copy.unitPlaceholder })), note(copy.numberNote)];
    case "date": {
      const range = s.max === "today" ? "past" : s.min === "today" ? "future" : "any";
      const control = (a) => createSelect({
        ...a, value: range, disabled,
        options: [{ value: "any", label: copy.dateAny }, { value: "past", label: copy.datePast }, { value: "future", label: copy.dateFuture }],
        onChange: (value) => { s.min = value === "future" ? "today" : ""; s.max = value === "past" ? "today" : ""; ctx.markDirty(); },
      });
      return [field({ label: copy.dateRange, control }).el];
    }
    case "time":
      return [row(
        field({ label: copy.timeMin, control: (a) => createInput({ ...a, type: "time", value: s.min || "", disabled, onInput: (value) => set("min", value) }) }).el,
        field({ label: copy.timeMax, control: (a) => createInput({ ...a, type: "time", value: s.max || "", disabled, onInput: (value) => set("max", value) }) }).el,
      )];
    case "select":
    case "radio":
      return [optionsEditor(item, ctx), sw(copy.allowOther, "allowOther", copy.allowOtherHelp)];
    case "checkbox":
      return [optionsEditor(item, ctx), row(num(copy.minSelected, "minSelected"), num(copy.maxSelected, "maxSelected", { help: copy.maxSelectedHelp })), sw(copy.allowOther, "allowOther", copy.allowOtherHelp)];
    case "yes-no":
      return [h("div", { class: "admin-options-locked" }, (s.options || ["ใช่", "ไม่ใช่"]).map((option) => h("span", { class: "admin-options-locked__item" }, option))), note(copy.yesNoNote)];
    case "phone":
      return [note(copy.phoneNote)];
    case "email":
      return [note(copy.emailNote)];
    case "file":
      return [acceptEditor(item, ctx), row(num(copy.maxMb, "maxMb", { min: 1 }), num(copy.maxFiles, "maxFiles", { min: 1, locked: item.core, help: item.core ? copy.coreSingleFile : undefined }))];
    case "image":
      return [row(num(copy.maxMb, "maxMb", { min: 1 }), num(copy.maxImages, "maxFiles", { min: 1, locked: item.core, help: item.core ? copy.coreSingleFile : undefined })), note(copy.imageNote)];
    case "signature":
      return [note(copy.signatureNote)];
    case "acceptance":
      return [area(copy.acceptanceText, "text"), text(copy.documentUrl, "documentUrl", { placeholder: "https://", help: copy.documentUrlHelp }), note(copy.acceptanceNote)];
    case "heading":
      return [area(copy.headingContent, "content", copy.headingContentHelp)];
    case "preset-birth":
      return [field({ label: copy.calculateAt, helper: copy.calculateAtHelp, control: (a) => createInput({ ...a, type: "date", value: s.calculateAt || "", disabled, onInput: (value) => set("calculateAt", value) }) }).el, note(copy.presetNote)];
    case "preset-id-card":
      return [sw(copy.allowPassport, "allowPassport", copy.allowPassportHelp), note(copy.idCardNote)];
    case "preset-name":
    case "preset-address":
    case "preset-identity":
    case "preset-grade":
      return [note(copy.presetNote)];
    default:
      return [];
  }
}

/** รายการตัวเลือก: แก้ชื่อ เรียง ลบ เพิ่ม · ตัวเลือกที่เงื่อนไขใช้อยู่ลบหรือแก้ชื่อไม่ได้ */
function optionsEditor(item, ctx) {
  const s = item.settings;
  s.options ||= [];
  const usedBy = (option) => (ctx.form.conditions || []).filter((condition) => condition.sourceFieldId === item.id && condition.value === option);
  const list = h("ol", { class: "admin-options" });
  const draw = () => {
    list.replaceChildren(...s.options.map((option, index) => {
      const used = usedBy(option).length > 0;
      const input = createInput({
        value: option, disabled: ctx.locked || used, ariaLabel: copy.optionLabel(index + 1),
        onInput: (value) => { s.options[index] = value; ctx.markDirty(); },
      });
      const move = (delta) => {
        const target = index + delta;
        if (target < 0 || target >= s.options.length) return;
        [s.options[index], s.options[target]] = [s.options[target], s.options[index]];
        ctx.markDirty(); draw();
      };
      return h(
        "li",
        { class: "admin-options__row" },
        h("span", { class: "admin-options__index" }, index + 1),
        input.el,
        button({ text: "", variant: "ghost", size: "sm", iconLeft: "arrow-up", disabled: ctx.locked || index === 0, attrs: { "aria-label": copy.moveOptionUp(option) }, onClick: () => move(-1) }),
        button({ text: "", variant: "ghost", size: "sm", iconLeft: "arrow-down", disabled: ctx.locked || index === s.options.length - 1, attrs: { "aria-label": copy.moveOptionDown(option) }, onClick: () => move(1) }),
        button({
          text: "", variant: "ghost", size: "sm", iconLeft: "trash", disabled: ctx.locked || s.options.length <= 1,
          attrs: { "aria-label": copy.removeOption(option), title: used ? copy.optionInUse : undefined },
          onClick: () => {
            if (used) return ctx.notify(copy.optionInUse, "error");
            s.options.splice(index, 1); ctx.markDirty(); draw();
          },
        }),
      );
    }));
  };
  draw();
  return h(
    "div",
    { class: "admin-options-editor" },
    h("strong", { class: "t-label" }, copy.options),
    list,
    !ctx.locked && button({ text: copy.addOption, variant: "link", iconLeft: "plus", onClick: () => { s.options.push(copy.optionDefault(s.options.length + 1)); ctx.markDirty(); draw(); list.querySelector("li:last-child input")?.focus(); } }),
    (ctx.form.conditions || []).some((condition) => condition.sourceFieldId === item.id) && h("p", { class: "c-muted admin-type-note" }, copy.optionLockedHint),
  );
}

/** ชนิดไฟล์ที่รับ (อัปโหลดไฟล์) */
function acceptEditor(item, ctx) {
  const s = item.settings;
  s.accept ||= [];
  const kinds = [["pdf", "PDF"], ["jpg", "JPG"], ["png", "PNG"], ["doc", "Word"], ["xls", "Excel"]];
  return h(
    "fieldset",
    { class: "admin-accept" },
    h("legend", { class: "t-label" }, copy.acceptTypes),
    h("div", { class: "admin-accept__list" }, kinds.map(([value, label]) => createCheckbox({
      label, checked: s.accept.includes(value), disabled: ctx.locked,
      onChange: (checked) => { s.accept = checked ? [...new Set([...s.accept, value])] : s.accept.filter((kind) => kind !== value); ctx.markDirty(); },
    }).el)),
  );
}

/** ชื่อชนิดช่องสำหรับแสดงในรายการ */
export const typeLabel = (type) => fieldType(type)?.label || type;

/** alert ท้ายแผงของช่องที่เพิ่มเอง (ใช้ alert กลาง) */
export const customFieldNotice = () => alert({ type: "info", text: copy.customFieldNotice });
