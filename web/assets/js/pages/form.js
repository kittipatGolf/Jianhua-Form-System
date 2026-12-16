/**
 * S03–S09 ขั้นฟอร์ม (/apply/form.html?step=general|student|family|other)
 * - ตั้งต้น: ขั้นที่เขียนไว้ใน apply/step-views.js
 * - USE_FORM_SCHEMA = true: แสดงจาก schema ที่ CMS เผยแพร่ (form-engine/render.js)
 * - ?preview=<formId>&step=<ลำดับขั้น>: หน้าดูตัวอย่างของ CMS (ไม่บันทึกร่าง ไม่ส่งจริง)
 */
import { applyStepper } from "../apply/header.js";
import { startApplyPage } from "../apply/session.js";
import { familyStep, generalStep, otherStep, studentStep } from "../apply/step-views.js";
import { loadFormOptions } from "../apply/options.js";
import { APPLY_ROUTES, APPLY_STEPS, isStepSlug, stepHref, stepIndex } from "../apply/steps.js";
import { errorMessage, getAdminForm, getApplicationForm } from "../api/index.js";
import { USE_FORM_SCHEMA } from "../config.js";
import { content } from "../content.js";
import { renderSchemaStep, schemaValidator } from "../form-engine/render.js";
import { createFormStore } from "../form-engine/store.js";
import { focusFirstInvalidWhenReady } from "../lib/focus.js";
import { alert } from "../../components/ui/alert/alert.js";
import { stepper } from "../../components/ui/stepper/stepper.js";
import { footerActionBar } from "../../components/form/footer-action-bar/footer-action-bar.js";
import { formSheet } from "../../components/form/form-sheet/form-sheet.js";
import { h, navigate } from "../lib/dom.js";
import { initLayout, setPageHeading } from "../../components/layouts/public-layout/public-layout.js";

const VIEWS = { general: generalStep, student: studentStep, family: familyStep, other: otherStep };

initLayout();
const params = new URLSearchParams(location.search);
const slug = params.get("step");
const previewId = params.get("preview");
const app = document.getElementById("app");

const mountForm = (sheet, onSubmit) => {
  const form = h("form", { novalidate: true }, sheet.el);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    onSubmit(form);
  });
  app.append(form);
};

if (previewId) {
  await previewPage(previewId);
} else if (!isStepSlug(slug)) {
  // ขั้นที่ไม่มีอยู่จริง → เริ่มที่หน้าเตรียมเอกสาร
  navigate(APPLY_ROUTES.prepare, { replace: true });
} else {
  const i = stepIndex(slug);
  const step = APPLY_STEPS[i];
  const backHref = i === 0 ? APPLY_ROUTES.prepare : stepHref(APPLY_STEPS[i - 1].slug);
  const nextHref = i === APPLY_STEPS.length - 1 ? APPLY_ROUTES.review : stepHref(APPLY_STEPS[i + 1].slug);

  // schema: โหลดฟอร์มที่เผยแพร่ก่อนสร้าง store · ขั้นที่ไม่มีใน schema หรือโหลดไม่ได้ = ใช้ขั้นเดิม
  let schema = null;
  let formOptions = {};
  if (USE_FORM_SCHEMA) {
    [schema, formOptions] = await Promise.all([getApplicationForm().catch(() => null), loadFormOptions().catch(() => ({}))]);
  }
  const schemaStep = schema?.steps.find((item) => item.id === slug && !item.fixed);
  const validate = schemaStep ? schemaValidator(schema, [slug]) : (values) => step.validate(values);

  const session = startApplyPage(slug, { validate });
  const { store } = session;

  const bar = footerActionBar({ backHref, nextType: "submit", draftStatus: session.draftStatus });
  session.onDraftStatus(bar.setDraftStatus);

  const sheet = formSheet({
    header: applyStepper(i),
    title: schemaStep?.title ?? step.label,
    description: content.apply.stepDescription,
    body: schemaStep ? renderSchemaStep(schema, schemaStep, store, { formOptions }) : VIEWS[slug](store, session.ready),
    footer: bar.el,
  });

  // กดถัดไป → ตรวจขั้นนี้ · ผ่าน = ไปขั้นถัดไป · ไม่ผ่าน = เลื่อนจอไปช่องแรกที่ error แล้ว focus
  mountForm(sheet, (form) => {
    if (store.submit()) navigate(nextHref);
    else focusFirstInvalidWhenReady(form);
  });
}

/** หน้าดูตัวอย่างของ CMS: แสดงฟอร์มฉบับร่างจาก schema · คำตอบเก็บใน sessionStorage ของแท็บนี้เท่านั้น */
async function previewPage(formId) {
  document.documentElement.dataset.preview = "true";
  let schema;
  let formOptions;
  try {
    [schema, formOptions] = await Promise.all([getAdminForm(formId), loadFormOptions().catch(() => ({}))]);
  } catch (error) {
    app.append(alert({ type: "danger", title: content.preview.notFound, text: errorMessage(error) }));
    return;
  }
  setPageHeading({ title: content.preview.title(schema.year), tagline: content.preview.tagline(schema.year) });
  const steps = schema.steps.filter((item) => !item.fixed);
  const index = Math.min(Math.max(Number(slug) || 0, 0), Math.max(steps.length - 1, 0));
  const current = steps[index];
  const href = (n) => `/apply/form.html?preview=${encodeURIComponent(formId)}&step=${n}`;
  const key = `jianhua:preview:${formId}`;
  const saved = (() => { try { return JSON.parse(sessionStorage.getItem(key) || "{}"); } catch { return {}; } })();
  const store = createFormStore({ values: saved, validate: schemaValidator(schema, [current?.id]) });
  store.onValues((values) => { try { sessionStorage.setItem(key, JSON.stringify(values)); } catch { /* เก็บไม่ได้ = ไม่จำคำตอบ */ } });

  const last = index >= steps.length - 1;
  const bar = footerActionBar({
    backHref: index > 0 ? href(index - 1) : undefined,
    nextType: "submit",
    nextLabel: last ? content.preview.finish : undefined,
  });
  const sheet = formSheet({
    header: h(
      "div",
      { class: "preview-header" },
      alert({ type: "info", text: content.preview.notice }),
      stepper({ steps: steps.map((item, n) => ({ label: item.title, href: n !== index ? href(n) : undefined })), current: index, ariaLabel: "ขั้นตอนการสมัคร" }),
    ),
    title: current?.title ?? schema.name,
    description: content.apply.stepDescription,
    body: current ? renderSchemaStep(schema, current, store, { formOptions }) : h("p", { class: "c-muted" }, content.preview.empty),
    footer: bar.el,
  });
  mountForm(sheet, (form) => {
    if (!store.submit()) return focusFirstInvalidWhenReady(form);
    if (last) {
      form.replaceWith(alert({ type: "success", title: content.preview.doneTitle, text: content.preview.doneText }));
      sessionStorage.removeItem(key);
    } else navigate(href(index + 1));
  });
}
