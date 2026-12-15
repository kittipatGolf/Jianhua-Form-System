/**
 * ที่เก็บไฟล์ของ mock (IndexedDB) แทน blob: URL ของระบบเดิม
 * เหตุผล: เว็บใหม่เป็นหลายหน้า blob: URL หายทุกครั้งที่เปลี่ยนหน้า จึงเก็บตัวไฟล์ไว้ใน IndexedDB
 * แล้วให้ url เป็น "mockfile:<id>" · หน้าที่จะแสดงไฟล์เรียก resolveFileUrl() ได้ object URL ของหน้านั้น
 */
const DB_NAME = "jianhua-mock-files";
const STORE = "files";

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx(mode, fn) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const req = fn(t.objectStore(STORE));
        t.oncomplete = () => resolve(req?.result);
        t.onerror = () => reject(t.error);
      }),
  );
}

export const MOCK_FILE_PREFIX = "mockfile:";

export const putMockFile = (id, file) => tx("readwrite", (s) => s.put(file, id));

const resolved = new Map();

/** "mockfile:<id>" → object URL ของหน้านี้ (ไม่พบไฟล์ = "") · url อื่นคืนตามเดิม */
export function resolveMockFileUrl(url) {
  if (typeof url !== "string" || !url.startsWith(MOCK_FILE_PREFIX)) return Promise.resolve(url ?? "");
  if (!resolved.has(url)) {
    const id = url.slice(MOCK_FILE_PREFIX.length);
    resolved.set(
      url,
      tx("readonly", (s) => s.get(id)).then(
        (blob) => (blob ? URL.createObjectURL(blob) : ""),
        () => "",
      ),
    );
  }
  return resolved.get(url);
}
