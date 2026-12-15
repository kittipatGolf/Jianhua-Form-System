/** ตัวช่วยจัดการ object ของค่าฟอร์ม (path แบบ "student.name.prefix") */

const isPlainObject = (v) =>
  typeof v === "object" && v !== null && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

/** รวม source ทับ defaults แบบลึก (เติมฟิลด์ที่เพิ่มใหม่ให้ร่างเก่า) */
export function mergeDeep(defaults, source) {
  if (!isPlainObject(defaults) || !isPlainObject(source)) {
    return source === undefined ? defaults : source;
  }
  const out = { ...defaults };
  for (const [key, value] of Object.entries(source)) {
    out[key] = key in defaults ? mergeDeep(defaults[key], value) : value;
  }
  return out;
}

/** อ่านค่าตาม path */
export function getPath(obj, path) {
  return path.split(".").reduce((node, key) => (node == null ? undefined : node[key]), obj);
}

/** ตั้งค่าตาม path (แก้ obj เดิม) */
export function setPath(obj, path, value) {
  const keys = path.split(".");
  let node = obj;
  for (const key of keys.slice(0, -1)) {
    if (typeof node[key] !== "object" || node[key] === null) node[key] = {};
    node = node[key];
  }
  node[keys[keys.length - 1]] = value;
}

/** คัดลอกค่าแบบลึก (ค่าในฟอร์มเป็น JSON ล้วน) */
export const clone = (v) => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
