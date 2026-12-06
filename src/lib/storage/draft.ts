/**
 * ร่างฟอร์มสมัครในเครื่องผู้ใช้ (localStorage)
 * - เก็บ { version, savedAt, values, lastStep } หมดอายุ 7 วัน · version ไม่ตรง = ทิ้ง
 * - ไม่เก็บไฟล์ เก็บแค่ FileRef (blob: URL จะใช้ไม่ได้หลังปิดแท็บ → stripDeadFiles())
 * - ทุกการอ่าน/เขียนไม่ throw (ดู safe-storage)
 */
import type { FileRef } from "@/types/file";
import { storageGet, storageRemove, storageSet } from "./safe-storage.ts";

export const DRAFT_KEY = "jianhua:apply-draft:v1";
export const DRAFT_VERSION = 1;
export const DRAFT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type Draft<V> = {
  version: number;
  /** ISO datetime */
  savedAt: string;
  values: V;
  /** slug ของขั้นล่าสุดที่กรอก */
  lastStep: string;
};

/** ข้อความดิบใน storage (ใช้เป็น snapshot ของ useSyncExternalStore ได้เพราะเทียบ string ตรง ๆ) */
export function readDraftRaw(): string | null {
  return storageGet("local", DRAFT_KEY);
}

/** แปลงข้อความดิบเป็นร่าง: คืน null ถ้าเสีย version ไม่ตรง หรือหมดอายุ */
export function parseDraft<V>(raw: string | null, now: number = Date.now()): Draft<V> | null {
  if (!raw) return null;
  try {
    const draft = JSON.parse(raw) as Partial<Draft<V>>;
    if (draft.version !== DRAFT_VERSION) return null;
    if (typeof draft.savedAt !== "string" || typeof draft.lastStep !== "string") return null;
    if (draft.values === undefined || draft.values === null) return null;
    const savedAt = Date.parse(draft.savedAt);
    if (Number.isNaN(savedAt) || now - savedAt > DRAFT_TTL_MS || savedAt > now + 60_000) return null;
    return draft as Draft<V>;
  } catch {
    return null;
  }
}

/** โหลดร่าง: ร่างที่ใช้ไม่ได้จะถูกลบทิ้ง */
export function loadDraft<V>(): Draft<V> | null {
  const raw = readDraftRaw();
  const draft = parseDraft<V>(raw);
  if (raw && !draft) clearDraft();
  return draft;
}

/** บันทึกร่าง คืน false ถ้าบันทึกไม่ได้ (เช่น storage เต็ม / โหมดส่วนตัว) */
export function saveDraft<V>(values: V, lastStep: string, now: Date = new Date()): boolean {
  const draft: Draft<V> = { version: DRAFT_VERSION, savedAt: now.toISOString(), values, lastStep };
  return storageSet("local", DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft(): void {
  storageRemove("local", DRAFT_KEY);
}

/* ---------- ไฟล์ในร่าง ---------- */

export function isFileRef(v: unknown): v is FileRef {
  return (
    typeof v === "object" &&
    v !== null &&
    typeof (v as FileRef).id === "string" &&
    typeof (v as FileRef).name === "string" &&
    typeof (v as FileRef).size === "number" &&
    typeof (v as FileRef).mime === "string"
  );
}

/** blob: URL ใช้ได้เฉพาะแท็บที่สร้าง จึงถือว่าใช้ไม่ได้เสมอเมื่อโหลดจากร่าง */
const isDeadFileRef = (ref: FileRef) => typeof ref.url === "string" && ref.url.startsWith("blob:");

/**
 * ล้าง FileRef ที่ใช้ไม่ได้แล้ว (แทนด้วย null) คืนค่าใหม่และ path ที่ถูกล้าง เช่น "student.photo"
 * ใช้ path เหล่านี้แจ้งผู้ใช้ว่า "กรุณาแนบไฟล์ใหม่"
 */
export function stripDeadFiles<V>(values: V): { values: V; clearedPaths: string[] } {
  const clearedPaths: string[] = [];
  const walk = (node: unknown, path: string): unknown => {
    if (isFileRef(node)) {
      if (isDeadFileRef(node)) {
        clearedPaths.push(path);
        return null;
      }
      return node;
    }
    if (Array.isArray(node)) return node.map((item, i) => walk(item, path ? `${path}.${i}` : String(i)));
    if (typeof node === "object" && node !== null) {
      const out: Record<string, unknown> = {};
      for (const [key, child] of Object.entries(node)) out[key] = walk(child, path ? `${path}.${key}` : key);
      return out;
    }
    return node;
  };
  return { values: walk(values, "") as V, clearedPaths };
}
