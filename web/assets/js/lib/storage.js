/**
 * localStorage / sessionStorage แบบไม่ throw (Safari โหมดส่วนตัว, storage เต็ม ได้ null / false แทน)
 * + ร่างฟอร์มสมัคร + ใบสมัครที่เพิ่งบันทึกในแท็บนี้
 * ชื่อ key เหมือนระบบเดิมทุกตัว ร่างที่กรอกค้างในระบบเดิมจึงใช้ต่อได้
 */
import { isFileRef } from "./file.js";

function getStorage(kind) {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function storageGet(kind, key) {
  try {
    return getStorage(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** คืน false ถ้าบันทึกไม่ได้ */
export function storageSet(kind, key, value) {
  try {
    const storage = getStorage(kind);
    if (!storage) return false;
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function storageRemove(kind, key) {
  try {
    getStorage(kind)?.removeItem(key);
  } catch {
    // ไม่ต้องทำอะไร
  }
}

/** อ่าน JSON (เสีย = null) */
export function storageGetJSON(kind, key) {
  const raw = storageGet(kind, key);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/* ---------- ร่างฟอร์มสมัคร (localStorage) ---------- */

export const DRAFT_KEY = "jianhua:apply-draft:v1";
export const DRAFT_VERSION = 1;
export const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** ร่าง { version, savedAt, values, lastStep } · เสีย / version ไม่ตรง / หมดอายุ = null */
export function parseDraft(raw, now = Date.now()) {
  if (!raw) return null;
  try {
    const draft = JSON.parse(raw);
    if (draft.version !== DRAFT_VERSION) return null;
    if (typeof draft.savedAt !== "string" || typeof draft.lastStep !== "string") return null;
    if (draft.values === undefined || draft.values === null) return null;
    const savedAt = Date.parse(draft.savedAt);
    if (Number.isNaN(savedAt) || now - savedAt > DRAFT_TTL_MS || savedAt > now + 60_000) return null;
    return draft;
  } catch {
    return null;
  }
}

/** โหลดร่าง: ร่างที่ใช้ไม่ได้จะถูกลบทิ้ง */
export function loadDraft() {
  const raw = storageGet("local", DRAFT_KEY);
  const draft = parseDraft(raw);
  if (raw && !draft) clearDraft();
  return draft;
}

export function saveDraft(values, lastStep, now = new Date()) {
  const draft = { version: DRAFT_VERSION, savedAt: now.toISOString(), values, lastStep };
  return storageSet("local", DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft() {
  storageRemove("local", DRAFT_KEY);
}

/**
 * ล้าง FileRef ที่เป็น blob: URL (ใช้ได้เฉพาะแท็บที่สร้าง) คืนค่าใหม่และ path ที่ถูกล้าง เช่น "student.photo"
 */
export function stripDeadFiles(values) {
  const clearedPaths = [];
  const walk = (node, path) => {
    if (isFileRef(node)) {
      if (typeof node.url === "string" && node.url.startsWith("blob:")) {
        clearedPaths.push(path);
        return null;
      }
      return node;
    }
    if (Array.isArray(node)) return node.map((item, i) => walk(item, path ? `${path}.${i}` : String(i)));
    if (typeof node === "object" && node !== null) {
      const out = {};
      for (const [key, child] of Object.entries(node)) out[key] = walk(child, path ? `${path}.${key}` : key);
      return out;
    }
    return node;
  };
  return { values: walk(values, ""), clearedPaths };
}

/* ---------- ใบสมัครที่เพิ่งบันทึกในแท็บนี้ (sessionStorage) ---------- */

export const CURRENT_APPLICATION_KEY = "jianhua:current-application";

export const getCurrentApplicationId = () => storageGet("session", CURRENT_APPLICATION_KEY);
export const setCurrentApplicationId = (id) => storageSet("session", CURRENT_APPLICATION_KEY, id);
export const clearCurrentApplicationId = () => storageRemove("session", CURRENT_APPLICATION_KEY);
