/**
 * ตัวคุมหน้าฟอร์มสมัคร (แทน ApplyProvider ของระบบเดิม) เรียกครั้งเดียวต่อหน้า: startApplyPage(page)
 * - ค่าฟอร์มทั้งชุดอยู่ในร่าง localStorage ("jianhua:apply-draft:v1") ทุกหน้าโหลดจากร่างและบันทึกกลับ (debounce 1 วินาที)
 *   ก่อนเปลี่ยนหน้าบันทึกทันที (ไม่รอ debounce)
 * - เข้าหน้าฟอร์มแล้วเช็กตามลำดับ: ① ใบสมัครที่ส่งแล้วแต่ยังไม่ครบ ② ร่างที่กรอกค้าง ③ ตัวกันข้ามหน้า
 * - สถานะที่ต้องจำข้ามหน้า (ตอบเรื่องร่างแล้ว · สถานะร่าง · ส่งแล้ว) เก็บใน sessionStorage "jianhua:apply-session"
 *   หน้าแรกล้างค่านี้ และการ reload หน้าก็ล้าง → กลับเข้ามาใหม่จะถามเรื่องร่างอีกครั้ง (เหมือนระบบเดิม)
 */
import { getApplication, isApiError, resolveFileUrl, uploadFile } from "../api/index.js";
import { mergeDeep } from "../lib/object.js";
import {
  clearCurrentApplicationId,
  clearDraft,
  getCurrentApplicationId,
  loadDraft,
  saveDraft,
  setCurrentApplicationId,
  storageGetJSON,
  storageRemove,
  storageSet,
  stripDeadFiles,
} from "../lib/storage.js";
import { messages } from "../messages.js";
import { button } from "../../components/ui/button/button.js";
import { h, navigate } from "../lib/dom.js";
import { modal } from "../../components/ui/modal/modal.js";
import { toast } from "../../components/ui/toast/toast.js";
import { createFormStore } from "../form-engine/store.js";
import { APPLY_ROUTES, emptyApplicationForm, getPendingStep, guardRedirect, isPostSubmitPage, isStepSlug, stepHref } from "./steps.js";

export const APPLY_SESSION_KEY = "jianhua:apply-session";
const AUTOSAVE_DELAY = 1000;

const PENDING_STEP_TEXT = { payment: "ชำระค่าสมัคร", agreement: "มอบตัว" };
const PENDING_STEP_ROUTE = { payment: APPLY_ROUTES.payment, agreement: APPLY_ROUTES.agreement };

/* ---------- สถานะข้ามหน้า ---------- */

function readSession() {
  return storageGetJSON("session", APPLY_SESSION_KEY) ?? {};
}
function writeSession(patch) {
  storageSet("session", APPLY_SESSION_KEY, JSON.stringify({ ...readSession(), ...patch }));
}
/** หน้าตรวจสอบพบขั้นที่ยังไม่ครบ: ให้ขั้นนั้นแสดง error ทุกช่องทันทีที่เปิด (แทน form.trigger() ก่อนเปลี่ยนหน้า) */
export const requestShowErrors = () => writeSession({ showErrors: true });

/** ลืมคำตอบเรื่องร่าง (หน้าแรกเรียก) */
export const resetApplySession = () => storageRemove("session", APPLY_SESSION_KEY);

const isReload = () => performance.getEntriesByType?.("navigation")?.[0]?.type === "reload";

/**
 * @param page "prepare" | slug ของขั้น | "review" | "payment" | "agreement" | "done"
 * @param validate ตัวตรวจของหน้า (ไม่ส่ง = ไม่ตรวจ)
 * @returns { store, ready: Promise, onDraftStatus, markSubmitted, finishApplication, flush }
 */
export function startApplyPage(page, { validate } = {}) {
  if (isReload()) writeSession({ draftDecided: false, draftStatus: "idle" });

  const postSubmit = isPostSubmitPage(page);
  const session = readSession();
  const initialDraft = loadDraft();
  let draftDecided = initialDraft === null || Boolean(session.draftDecided);
  let submitted = Boolean(session.submitted);

  const values = draftDecided && initialDraft ? mergeDeep(emptyApplicationForm(), initialDraft.values) : emptyApplicationForm();
  const store = createFormStore({ values, validate, upload: uploadFile, resolveUrl: resolveFileUrl });

  /* ---------- สถานะร่าง (FooterActionBar) ---------- */
  let draftStatus = session.draftStatus ?? "idle";
  const statusListeners = new Set();
  const setDraftStatus = (status) => {
    draftStatus = status;
    writeSession({ draftStatus: status });
    statusListeners.forEach((fn) => fn(status));
  };

  /* ---------- บันทึกร่างอัตโนมัติ ---------- */
  let timer = null;
  const lastStep = () => (isStepSlug(page) ? page : "general");
  const save = () => {
    clearTimeout(timer);
    timer = null;
    setDraftStatus(saveDraft(store.values, lastStep()) ? "saved" : "error");
  };
  /** บันทึกที่ค้างอยู่ทันที (ก่อนเปลี่ยนหน้า) */
  const flush = () => {
    if (timer) save();
  };
  store.onValues(() => {
    if (!draftDecided || submitted || postSubmit) return;
    setDraftStatus("saving");
    clearTimeout(timer);
    timer = setTimeout(save, AUTOSAVE_DELAY);
  });
  window.addEventListener("pagehide", flush);
  window.addEventListener("app:navigate", flush);

  /* ---------- ไฟล์ในร่างที่ต้องแนบใหม่ ---------- */
  const applyReattach = () => {
    const paths = (readSession().reattachPaths ?? []).filter((p) => !store.get(p));
    for (const p of paths) store.setError(p, messages.reattachFile);
    writeSession({ reattachPaths: paths });
  };

  /* ---------- ใบสมัครปัจจุบัน ---------- */
  const resetApplication = () => {
    clearCurrentApplicationId();
    if (submitted) {
      submitted = false;
      writeSession({ submitted: false });
      store.reset(emptyApplicationForm());
    }
  };

  const markSubmitted = (applicationId) => {
    setCurrentApplicationId(applicationId);
    submitted = true;
    clearTimeout(timer);
    timer = null;
    writeSession({ submitted: true });
    clearDraft();
  };

  const runGuard = () => {
    const target = guardRedirect(page, store.values, getCurrentApplicationId() !== null);
    if (target) {
      navigate(target, { replace: true });
      return false;
    }
    return true;
  };

  /* ---------- ① ใบสมัครค้าง · ② ร่าง · ③ กันข้ามหน้า ---------- */
  const ready = (async () => {
    if (postSubmit) {
      // หน้าหลังส่ง: ต้องมี applicationId (หน้า done ล้างทีหลังได้โดยไม่ถูกพาออก)
      return runGuard();
    }

    const appId = getCurrentApplicationId();
    if (appId !== null) {
      let pending = null;
      try {
        const app = await getApplication(appId);
        const step = getPendingStep(app);
        if (step) pending = { no: app.no, step };
        else resetApplication();
      } catch (err) {
        // ไม่พบใบสมัครแล้ว → เริ่มใหม่ · error อื่นปล่อยผ่าน (ไม่บล็อกผู้ปกครอง)
        if (isApiError(err) && err.code === "NOT_FOUND") resetApplication();
      }
      if (pending) {
        const choice = await askPendingApp(pending);
        if (choice === "continue") {
          navigate(PENDING_STEP_ROUTE[pending.step]);
          return false;
        }
        resetApplication();
        if (page !== "prepare") {
          navigate(APPLY_ROUTES.prepare);
          return false;
        }
      }
    }

    if (!draftDecided) {
      const choice = await askDraft();
      // ตั้งค่าฟอร์มก่อนเริ่มบันทึกร่างอัตโนมัติ (ระบบเดิมเริ่ม subscribe หลัง reset จึงไม่บันทึกทันที)
      const decide = () => {
        draftDecided = true;
        writeSession({ draftDecided: true });
      };
      if (choice === "resume") {
        const { values: cleaned, clearedPaths } = stripDeadFiles(initialDraft.values);
        store.reset(mergeDeep(emptyApplicationForm(), cleaned));
        decide();
        writeSession({ reattachPaths: clearedPaths });
        if (clearedPaths.length > 0) {
          const message = `${messages.reattachFile} (${clearedPaths.length} ไฟล์)`;
          if (isStepSlug(initialDraft.lastStep) && initialDraft.lastStep !== page) toast.flash({ type: "error", message });
          else toast.show({ type: "error", message });
        }
        if (isStepSlug(initialDraft.lastStep) && initialDraft.lastStep !== page) {
          navigate(stepHref(initialDraft.lastStep));
          return false;
        }
      } else {
        clearDraft();
        store.reset(emptyApplicationForm());
        decide();
        if (page !== "prepare") {
          navigate(APPLY_ROUTES.prepare);
          return false;
        }
      }
    } else {
      writeSession({ draftDecided: true });
    }

    applyReattach();
    if (!runGuard()) return false;
    if (readSession().showErrors) {
      writeSession({ showErrors: false });
      store.setErrors({ ...store.validate(store.values), ...store.errors });
    }
    return true;
  })();

  return {
    store,
    /** true = ใช้ค่าในฟอร์มได้ (ไม่ได้ถูกพาไปหน้าอื่น) */
    ready,
    get draftStatus() {
      return draftStatus;
    },
    onDraftStatus(fn) {
      statusListeners.add(fn);
      fn(draftStatus);
    },
    markSubmitted,
    /** เรียกเมื่อถึงหน้า done: ล้าง applicationId ครั้งหน้าที่เข้า /apply จะเริ่มใบสมัครใหม่ */
    finishApplication: resetApplication,
    flush,
  };
}

/* ---------- popup ---------- */

/** แสดงโมดัลที่ปิดเองไม่ได้ จนกว่าจะกดปุ่มใดปุ่มหนึ่ง */
function choose({ title, text, secondary, primary }) {
  return new Promise((resolve) => {
    let m;
    const pick = (value) => {
      m.close();
      m.el.remove();
      resolve(value);
    };
    m = modal({
      title,
      hideCloseButton: true,
      disableBackdropClose: true,
      body: h("p", { class: "c-muted" }, text),
      footer: [
        button({ text: secondary.text, variant: "secondary", onClick: () => pick(secondary.value) }),
        button({ text: primary.text, onClick: () => pick(primary.value), attrs: { autofocus: true } }),
      ],
    });
    m.open();
  });
}

const askPendingApp = (pending) =>
  choose({
    title: "มีใบสมัครที่บันทึกแล้วแต่ยังดำเนินการไม่ครบ",
    text: `เลขที่ใบสมัคร ${pending.no} ยังไม่ได้${PENDING_STEP_TEXT[pending.step]}`,
    secondary: { text: "สมัครให้นักเรียนคนใหม่", value: "new" },
    primary: { text: "ดำเนินการต่อ", value: "continue" },
  });

const askDraft = () =>
  choose({
    title: "พบข้อมูลที่กรอกค้างไว้",
    text: "ต้องการกรอกต่อหรือเริ่มใหม่",
    secondary: { text: "เริ่มใหม่", value: "new" },
    primary: { text: "กรอกต่อ", value: "resume" },
  });
