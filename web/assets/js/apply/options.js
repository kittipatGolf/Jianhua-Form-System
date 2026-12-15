/**
 * ตัวเลือกของฟอร์มสมัครจาก getFormOptions(): โหลดครั้งเดียวต่อการเปิดหน้า ใช้ร่วมกันทุกช่อง
 * ระหว่างโหลด (หรือโหลดไม่ได้) ช่องเลือกว่างไว้ ผู้ใช้ refresh ได้ · backend ตรวจซ้ำตอนส่ง
 */
import { getFormOptions } from "../api/index.js";

let cache = null;
let loaded = null;
const subscribers = new Set();

export function loadFormOptions() {
  cache ??= getFormOptions().then(
    (options) => {
      loaded = options;
      subscribers.forEach((fn) => fn(options));
      subscribers.clear();
      return options;
    },
    (err) => {
      cache = null; // โหลดไม่ได้: ครั้งหน้าลองใหม่
      throw err;
    },
  );
  return cache;
}

/** ตัวเลือกที่โหลดแล้ว (null = ยังไม่ได้) */
export const loadedFormOptions = () => loaded;

/** เรียก fn(options) เมื่อโหลดเสร็จ (โหลดแล้วเรียกทันที) */
export function onFormOptions(fn) {
  if (loaded) fn(loaded);
  else {
    subscribers.add(fn);
    loadFormOptions().catch(() => {});
  }
}

/** ตัวเลือกของ key หนึ่ง เช่น formOptions("bloodTypes") · ส่งให้ selectField / radioField ได้ตรง ๆ */
export const formOptions = (key) => ({
  subscribe(fn) {
    onFormOptions((o) => fn(o[key] ?? []));
  },
});
