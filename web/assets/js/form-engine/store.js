/**
 * ที่เก็บค่าฟอร์ม + error แบบเล็ก (แทน react-hook-form ของระบบเดิม)
 * - mode "onTouched": ตรวจช่องเมื่อออกจากช่องครั้งแรก แล้วตรวจทุกครั้งที่เปลี่ยน · หลังกดส่ง ตรวจทุกครั้งที่เปลี่ยน
 * - validate(values) คืน { path: message } ของทั้งหน้า · error ที่แสดงเป็นรายช่องตามกติกาข้างบน
 * - watch(fn): เรียก fn ทุกครั้งที่ค่าหรือ error เปลี่ยน (ภายใน scope จะถูกยกเลิกเมื่อส่วนนั้นถูกถอดออก)
 */
import { clone, getPath, setPath } from "../lib/object.js";

/* ---------- scope: เก็บตัวยกเลิกของ watch ที่สร้างระหว่างสร้างส่วนหนึ่งของหน้า ---------- */
let currentScope = null;

export function runInScope(fn) {
  const scope = [];
  const prev = currentScope;
  currentScope = scope;
  try {
    const result = fn();
    return { result, dispose: () => scope.splice(0).forEach((d) => d()) };
  } finally {
    currentScope = prev;
  }
}

export function createFormStore({ values, validate = () => ({}), upload, resolveUrl } = {}) {
  let state = clone(values);
  let errors = {};
  const touched = new Set();
  let submitted = false;
  const listeners = new Set();
  const valueListeners = new Set();
  let notifying = false;
  let pending = false;

  const notify = (valuesChanged) => {
    if (valuesChanged) valueListeners.forEach((fn) => fn(state));
    // กันการเรียกซ้อน: ถ้ามีการเปลี่ยนระหว่างแจ้ง ให้แจ้งรอบใหม่หลังจบรอบนี้
    if (notifying) {
      pending = true;
      return;
    }
    notifying = true;
    try {
      do {
        pending = false;
        [...listeners].forEach((fn) => fn());
      } while (pending);
    } finally {
      notifying = false;
    }
  };

  const store = {
    upload,
    resolveUrl,
    get values() {
      return state;
    },
    get errors() {
      return errors;
    },
    get submitted() {
      return submitted;
    },
    validate,

    get: (path) => getPath(state, path),
    error: (path) => errors[path],

    /** ตั้งค่า · validate: ตรวจช่องตามกติกา onTouched (ตั้งต้น) · false = ไม่ตรวจ (เหมือน setValue) */
    set(path, value, { validate: shouldValidate = true } = {}) {
      setPath(state, path, value);
      if (shouldValidate && (touched.has(path) || submitted || path in errors)) store.validateField(path, false);
      notify(true);
    },

    /** ออกจากช่อง: จำว่าแตะแล้วและตรวจช่องนั้น */
    touch(path) {
      touched.add(path);
      store.validateField(path);
    },

    validateField(path, emit = true) {
      const message = store.validate(state)[path];
      const had = errors[path];
      if (message) errors = { ...errors, [path]: message };
      else if (path in errors) {
        errors = { ...errors };
        delete errors[path];
      }
      if (emit && had !== message) notify(false);
    },

    /** ตรวจทั้งหน้า (กดถัดไป / บันทึก) คืน true ถ้าผ่าน */
    submit() {
      submitted = true;
      errors = store.validate(state);
      notify(false);
      return Object.keys(errors).length === 0;
    },

    setError(path, message) {
      errors = { ...errors, [path]: message };
      notify(false);
    },

    setErrors(next) {
      errors = { ...next };
      notify(false);
    },

    clearErrors(paths) {
      const list = [paths].flat();
      const next = { ...errors };
      let changed = false;
      for (const p of list) {
        for (const key of Object.keys(next)) {
          if (key === p || key.startsWith(`${p}.`)) {
            delete next[key];
            changed = true;
          }
        }
      }
      if (changed) {
        errors = next;
        notify(false);
      }
    },

    /** แทนค่าทั้งฟอร์ม (เริ่มใหม่ / โหลดร่าง) และล้างสถานะ error */
    reset(nextValues) {
      state = clone(nextValues);
      errors = {};
      touched.clear();
      submitted = false;
      notify(true);
    },

    /** เรียก fn ทุกครั้งที่ค่าหรือ error เปลี่ยน (และเรียกทันที 1 ครั้ง) */
    watch(fn) {
      listeners.add(fn);
      const dispose = () => listeners.delete(fn);
      currentScope?.push(dispose);
      fn();
      return dispose;
    },

    /** เรียก fn(values) ทุกครั้งที่ค่าเปลี่ยน (ใช้บันทึกร่าง) */
    onValues(fn) {
      valueListeners.add(fn);
      return () => valueListeners.delete(fn);
    },
  };
  return store;
}

/**
 * แสดงส่วนของหน้าเมื่อเงื่อนไขเป็นจริง (สร้างใหม่ทุกครั้งที่กลับมาเป็นจริง และยกเลิก watch ภายในเมื่อถูกถอด)
 * คืน DocumentFragment ที่มีตัวยึดตำแหน่ง ต่อเข้า DOM ได้เหมือน element ปกติ
 */
export function when(store, predicate, build) {
  const anchor = document.createComment("when");
  const frag = document.createDocumentFragment();
  frag.append(anchor);
  let nodes = [];
  let dispose = null;
  let shown = null;

  store.watch(() => {
    const next = Boolean(predicate());
    if (next === shown) return;
    shown = next;
    if (next) {
      const { result, dispose: d } = runInScope(build);
      dispose = d;
      nodes = [result].flat().filter(Boolean).map((r) => (r instanceof Node ? r : r.el));
      const parent = anchor.parentNode;
      if (parent) {
        let ref = anchor;
        for (const node of nodes) {
          parent.insertBefore(node, ref.nextSibling);
          ref = node;
        }
      } else {
        frag.append(...nodes);
      }
    } else {
      dispose?.();
      nodes.forEach((n) => n.remove());
      nodes = [];
    }
  });
  return frag;
}
