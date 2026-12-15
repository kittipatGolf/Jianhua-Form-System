import { cx, h, icon } from "../../../js/lib/dom.js";

/**
 * ชิป (CMS เงื่อนไข C02/N70)
 * - chip({ text }): ป้ายข้อความ · tone: neutral | primary | success | warning
 * - chip({ text, onRemove }): มีปุ่ม × ลบ
 * - chipToggle({ text, pressed, onClick }): ปุ่มเลือก (aria-pressed) มี ✓ เมื่อเลือก
 */
export function chip({ text, tone = "neutral", onRemove, onClick, removeLabel, className } = {}) {
  const tag = onClick ? "button" : "span";
  const body = h(tag, { type: onClick ? "button" : undefined, class: cx("chip", `chip--${tone}`, onClick && "chip--link focus-ring", className), onClick }, h("span", { class: "chip__text" }, text));
  if (!onRemove) return body;
  body.append(h("button", { type: "button", class: "chip__remove focus-ring", "aria-label": removeLabel || `เอา ${text} ออก`, onClick: (event) => { event.stopPropagation(); onRemove(); } }, icon("x", { size: "sm" })));
  return body;
}

export function chipToggle({ text, pressed = false, disabled = false, onClick = () => {} } = {}) {
  return h("button", { type: "button", class: cx("chip chip--toggle focus-ring", pressed && "chip--pressed"), "aria-pressed": pressed ? "true" : "false", disabled, onClick }, pressed && icon("check", { size: "sm" }), h("span", { class: "chip__text" }, text));
}
