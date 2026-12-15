/**
 * ป้าย + ช่องกรอก + ข้อความช่วย / error
 * - field(): ป้ายบน (ใช้ใน grid 3 คอลัมน์)
 * - formRow(): ป้ายซ้าย 260px (มือถือป้ายย้ายไปอยู่บน)
 * control เป็นฟังก์ชันรับ { id, labelId, describedBy, ariaRequired } แล้วคืน control object
 * ({ el, setInvalid?, setDescribedBy? }) หรือ element ธรรมดา
 * ผูก aria-describedby / aria-invalid ให้ช่องอัตโนมัติเมื่อเรียก setError / setHelper
 */
import { attr, cx, h, icon, uid } from "../../../js/lib/dom.js";

/** ป้ายชื่อช่อง · required: true = * · "optional" = "(ถ้ามี)" */
export function label({ id, htmlFor, text, required, className }) {
  const el = h("label", { id, for: htmlFor, class: cx("label", className) });
  const render = (req) => {
    el.replaceChildren(text);
    if (req === true) el.append(h("span", { "aria-hidden": "true", class: "label__req" }, "*"));
    if (req === "optional") el.append(h("span", { class: "label__opt" }, "(ถ้ามี)"));
  };
  render(required);
  el._setRequired = render;
  return el;
}

export const helperText = (id, text) => h("p", { id, class: "helper" }, text);

/** ข้อความ error ใต้ช่อง (role="alert" ให้ screen reader อ่านทันที) */
export const errorText = (id, text, className) =>
  h("p", { id, role: "alert", class: cx("error-text", className) }, icon("alert-circle", { size: "sm" }), h("span", {}, text));

function build({ kind, labelText, required, helper, error, divider = true, group = false, id, control, className }) {
  const controlId = id ?? uid("field");
  const labelId = `${controlId}-label`;
  const helperId = `${controlId}-helper`;
  const errorId = `${controlId}-error`;
  const state = { required, helper, error };

  const describedBy = () => cx(state.helper && helperId, state.error && errorId) || undefined;
  const labelEl = label({ id: labelId, htmlFor: group ? undefined : controlId, text: labelText, required });

  const ctl =
    typeof control === "function"
      ? control({ id: controlId, labelId, describedBy: describedBy(), ariaRequired: required === true })
      : control;
  const ctlEl = ctl instanceof Node ? ctl : ctl?.el;

  const helperSlot = h("div", { hidden: true });
  const errorSlot = h("div", { hidden: true });
  const groupEl = group ? h("div", { role: "group", "aria-labelledby": labelId }, ctlEl) : null;
  const body = [groupEl ?? ctlEl, helperSlot, errorSlot];

  const el =
    kind === "row"
      ? h(
          "div",
          { class: cx("form-row", divider && "form-row--divider", className) },
          h("div", { class: "form-row__label" }, labelEl),
          h("div", { class: "form-row__control" }, body),
        )
      : h("div", { class: cx("field", className) }, labelEl, body);

  // ช่องว่างของ helper / error: แทนที่ด้วย element จริงเมื่อมีข้อความ (ไม่มี = ไม่มีใน DOM)
  let helperEl = null;
  let errorEl = null;
  const syncA11y = () => {
    if (groupEl) attr(groupEl, "aria-describedby", describedBy());
    else if (ctl && !(ctl instanceof Node)) ctl.setDescribedBy?.(describedBy());
    if (ctl && !(ctl instanceof Node)) ctl.setInvalid?.(Boolean(state.error));
  };
  const setHelper = (text) => {
    state.helper = text;
    if (text) {
      const next = helperText(helperId, text);
      (helperEl ?? helperSlot).replaceWith(next);
      helperEl = next;
    } else if (helperEl) {
      helperEl.replaceWith(helperSlot);
      helperEl = null;
    }
    syncA11y();
  };
  const setError = (message) => {
    if (state.error === message && (message ? errorEl : !errorEl)) return;
    state.error = message;
    if (message) {
      const next = errorText(errorId, message);
      (errorEl ?? errorSlot).replaceWith(next);
      errorEl = next;
    } else if (errorEl) {
      errorEl.replaceWith(errorSlot);
      errorEl = null;
    }
    syncA11y();
  };
  if (helper) setHelper(helper);
  if (error) setError(error);

  return {
    el,
    control: ctl,
    controlId,
    labelId,
    setError,
    setHelper,
    setRequired(req) {
      if (state.required === req) return;
      state.required = req;
      labelEl._setRequired(req);
      if (ctl?.focusEl) attr(ctl.focusEl, "aria-required", req === true ? "true" : undefined);
    },
  };
}

/** ป้ายบน · ช่องกว้างสุด 720px บน desktop */
export const field = (opts) => build({ ...opts, kind: "field", labelText: opts.label });

/** ป้ายซ้าย · group = แถวหลายช่อง (ครอบด้วย role="group" ที่ป้ายชี้มา) */
export const formRow = (opts) => build({ ...opts, kind: "row", labelText: opts.label });
