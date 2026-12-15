/**
 * ตัวช่วยสร้าง DOM: h("div", { class: "x", onClick }, ...children) · ไอคอน · ตัดคำภาษาไทย
 * ui/ ไม่เรียก api/ และไม่มี logic ธุรกิจ
 */
import { ICONS } from "./icons.js";

let idCounter = 0;
/** id ที่ไม่ซ้ำในหน้า (แทน useId) */
export const uid = (prefix = "f") => `${prefix}-${++idCounter}`;

/** รวม class: รับ string / array / falsy */
export const cx = (...parts) => parts.flat(Infinity).filter(Boolean).join(" ");

/**
 * สร้าง element
 * props: class · on<Event> (onClick → click) · dataset · อื่น ๆ เป็น attribute (true = มี attr, false/null = ไม่ใส่)
 * ค่าพิเศษ: value, checked, disabled, readOnly, hidden ตั้งเป็น property
 */
export function h(tag, props = {}, ...children) {
  const el = tag === "svg" ? document.createElementNS("http://www.w3.org/2000/svg", "svg") : document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") {
      const c = cx(value);
      if (c) el.setAttribute("class", c);
    } else if (key.startsWith("on") && typeof value === "function") {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === "dataset") {
      Object.assign(el.dataset, value);
    } else if (["value", "checked", "disabled", "readOnly", "hidden", "tabIndex"].includes(key)) {
      el[key] = value;
    } else {
      el.setAttribute(key, value === true ? "" : String(value));
    }
  }
  append(el, children);
  return el;
}

/** ต่อ children (string / node / array / falsy) */
export function append(el, children) {
  for (const child of [children].flat(Infinity)) {
    if (child === null || child === undefined || child === false || child === "") continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

/** แทนเนื้อหาทั้งหมด */
export function replace(el, ...children) {
  el.replaceChildren();
  return append(el, children);
}

/** ตั้ง / ลบ attribute (falsy = ลบ) */
export function attr(el, name, value) {
  if (value === undefined || value === null || value === false) el.removeAttribute(name);
  else el.setAttribute(name, value === true ? "true" : String(value));
}

/**
 * ไอคอน SVG (ชุด lucide)
 * size: "sm" 16 · "md" 20 (ตั้งต้น) · "lg" 24 · หรือตัวเลข px · label = มีความหมายสำหรับ screen reader
 */
export function icon(name, { size = "md", strokeWidth = 2, className, label } = {}) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", String(strokeWidth));
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  if (typeof size === "number") {
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
  }
  svg.setAttribute("class", cx("icon", typeof size === "string" && size !== "md" && `icon--${size}`, className));
  if (label) {
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", label);
  } else {
    svg.setAttribute("aria-hidden", "true");
  }
  svg.innerHTML = ICONS[name] ?? "";
  return svg;
}

/**
 * ตัดบรรทัดเฉพาะตรงช่องว่าง: หัวเรื่องภาษาไทย ไม่ให้เบราว์เซอร์ตัดกลางคำ เช่น "ปีการ | ศึกษา"
 * (CSS word-break: keep-all ใช้กับภาษาไทยไม่ได้)
 */
export function keepWords(text) {
  const frag = document.createDocumentFragment();
  for (const part of String(text).split(/(\s+)/)) {
    if (!part) continue;
    frag.append(/^\s+$/.test(part) ? document.createTextNode(part) : h("span", { class: "keep-word" }, part));
  }
  return frag;
}

/** ไปหน้าอื่น (แทน router.push / router.replace) */
export function navigate(url, { replace: replaceHistory = false } = {}) {
  window.dispatchEvent(new Event("app:navigate"));
  if (replaceHistory) window.location.replace(url);
  else window.location.assign(url);
}
