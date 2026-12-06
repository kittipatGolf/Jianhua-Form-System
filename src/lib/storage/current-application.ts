/**
 * ใบสมัครที่เพิ่งบันทึกในแท็บนี้ (sessionStorage) ใช้กับหน้า payment / agreement / done
 * ปิดแท็บแล้วหายไปเอง
 */
import { storageGet, storageRemove, storageSet } from "./safe-storage.ts";

export const CURRENT_APPLICATION_KEY = "jianhua:current-application";

export function getCurrentApplicationId(): string | null {
  return storageGet("session", CURRENT_APPLICATION_KEY);
}

export function setCurrentApplicationId(id: string): boolean {
  return storageSet("session", CURRENT_APPLICATION_KEY, id);
}

export function clearCurrentApplicationId(): void {
  storageRemove("session", CURRENT_APPLICATION_KEY);
}
