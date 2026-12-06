/**
 * เข้าถึง localStorage / sessionStorage แบบไม่ throw
 * (Safari โหมดส่วนตัว, storage เต็ม, ปิด cookie หรือรันฝั่ง server จะได้ null / false แทน)
 */
export type StorageKind = "local" | "session";

function getStorage(kind: StorageKind): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function storageGet(kind: StorageKind, key: string): string | null {
  try {
    return getStorage(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/** คืน false ถ้าบันทึกไม่ได้ */
export function storageSet(kind: StorageKind, key: string, value: string): boolean {
  try {
    const storage = getStorage(kind);
    if (!storage) return false;
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function storageRemove(kind: StorageKind, key: string): void {
  try {
    getStorage(kind)?.removeItem(key);
  } catch {
    // ไม่ต้องทำอะไร
  }
}
