/**
 * ปุ่มของระบบ (Figma "Button" node 50:404) · variant: primary | secondary | ghost | link · size: md (44) | lg (52)
 * ส่ง href = ลิงก์หน้าตาเหมือนปุ่ม · loading = ไอคอนหมุนแทน iconLeft, กดไม่ได้, aria-busy
 * เปลี่ยนสถานะภายหลังด้วย updateButton(el, { loading, disabled, text })
 */
import { cx, h, icon, replace } from "../../../js/lib/dom.js";

export function button({
  text,
  variant = "primary",
  size = "md",
  iconLeft,
  iconRight,
  fullWidth = false,
  href,
  target,
  rel,
  type = "button",
  disabled = false,
  loading = false,
  onClick,
  className,
  attrs = {},
} = {}) {
  if (!text && (iconLeft || iconRight) && !attrs["aria-label"]) {
    throw new TypeError("Icon-only buttons require attrs['aria-label']");
  }
  const classes = cx(
    "btn focus-ring",
    `btn--${variant}`,
    size === "sm" && "btn--sm",
    size === "lg" && "btn--lg",
    fullWidth && "btn--full",
    className,
  );
  const el = href !== undefined
    ? h("a", { ...attrs, href, target, rel, class: classes, onClick })
    : h("button", { ...attrs, type, class: classes, onClick });
  el._btn = { text, iconLeft, iconRight, loading, disabled, isLink: href !== undefined };
  render(el);
  return el;
}

function render(el) {
  const { text, iconLeft, iconRight, loading, disabled, isLink } = el._btn;
  replace(
    el,
    loading ? icon("loader", { className: "spin" }) : iconLeft && icon(iconLeft),
    text,
    iconRight && !loading && icon(iconRight),
  );
  if (!isLink) el.disabled = Boolean(disabled || loading);
  else {
    el.setAttribute("aria-disabled", disabled || loading ? "true" : "false");
    if (disabled || loading) el.setAttribute("tabindex", "-1");
    else el.removeAttribute("tabindex");
  }
  if (loading) el.setAttribute("aria-busy", "true");
  else el.removeAttribute("aria-busy");
}

/** เปลี่ยนข้อความ / สถานะของปุ่มที่สร้างด้วย button() */
export function updateButton(el, patch) {
  const next = { ...el._btn, ...patch };
  const same = Object.keys(patch).every((k) => el._btn[k] === patch[k]);
  if (same) return;
  el._btn = next;
  render(el);
}
