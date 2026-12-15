/**
 * Toast ของทั้งระบบ: toast.show({ type: "success" | "error", message, duration })
 * toast.flash(...) = เก็บไว้แสดงหลังเปลี่ยนหน้า (แทนการแสดง toast แล้ว router.push ของระบบเดิม)
 */
import { h, icon } from "../../../js/lib/dom.js";

const DEFAULT_DURATION = 4000;
const FLASH_KEY = "jianhua:flash-toast";
let container = null;

function getContainer() {
  if (!container) {
    container = h("div", { "aria-live": "polite", class: "toaster" });
    document.body.append(container);
  }
  return container;
}

function show({ type, message, duration = DEFAULT_DURATION }) {
  const item = h(
    "div",
    { role: type === "error" ? "alert" : "status", class: `toast toast--${type}` },
    icon(type === "success" ? "check-circle" : "x-circle"),
    h("div", { class: "toast__message" }, message),
  );
  const dismiss = () => item.remove();
  item.append(
    h(
      "button",
      { type: "button", "aria-label": "ปิดการแจ้งเตือน", class: "toast__close focus-ring", onClick: dismiss },
      icon("x", { size: "sm" }),
    ),
  );
  getContainer().append(item);
  setTimeout(dismiss, duration);
  return dismiss;
}

function flash(options) {
  try {
    sessionStorage.setItem(FLASH_KEY, JSON.stringify(options));
  } catch {
    // เก็บไม่ได้ก็ไม่แสดง
  }
}

/** แสดง toast ที่หน้าก่อนฝากไว้ (เรียกตอนโหลดหน้า) */
function showFlash() {
  try {
    const raw = sessionStorage.getItem(FLASH_KEY);
    if (!raw) return;
    sessionStorage.removeItem(FLASH_KEY);
    show(JSON.parse(raw));
  } catch {
    // ไม่ต้องทำอะไร
  }
}

export const toast = { show, flash, showFlash };
