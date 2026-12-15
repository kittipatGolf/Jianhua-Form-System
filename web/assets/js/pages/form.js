/** S03–S09 ขั้นฟอร์ม (/apply/form.html?step=general|student|family|other) */
import { applyStepper } from "../apply/header.js";
import { startApplyPage } from "../apply/session.js";
import { familyStep, generalStep, otherStep, studentStep } from "../apply/step-views.js";
import { APPLY_ROUTES, APPLY_STEPS, isStepSlug, stepHref, stepIndex } from "../apply/steps.js";
import { content } from "../content.js";
import { focusFirstInvalidWhenReady } from "../lib/focus.js";
import { footerActionBar } from "../../components/form/footer-action-bar/footer-action-bar.js";
import { formSheet } from "../../components/form/form-sheet/form-sheet.js";
import { h, navigate } from "../lib/dom.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";

const VIEWS = { general: generalStep, student: studentStep, family: familyStep, other: otherStep };

initLayout();
const slug = new URLSearchParams(location.search).get("step");

if (!isStepSlug(slug)) {
  // ขั้นที่ไม่มีอยู่จริง → เริ่มที่หน้าเตรียมเอกสาร
  navigate(APPLY_ROUTES.prepare, { replace: true });
} else {
  const i = stepIndex(slug);
  const step = APPLY_STEPS[i];
  const backHref = i === 0 ? APPLY_ROUTES.prepare : stepHref(APPLY_STEPS[i - 1].slug);
  const nextHref = i === APPLY_STEPS.length - 1 ? APPLY_ROUTES.review : stepHref(APPLY_STEPS[i + 1].slug);

  const session = startApplyPage(slug, { validate: (values) => step.validate(values) });
  const { store } = session;

  const bar = footerActionBar({ backHref, nextType: "submit", draftStatus: session.draftStatus });
  session.onDraftStatus(bar.setDraftStatus);

  const sheet = formSheet({
    header: applyStepper(i),
    title: step.label,
    description: content.apply.stepDescription,
    body: VIEWS[slug](store, session.ready),
    footer: bar.el,
  });

  // กดถัดไป → ตรวจขั้นนี้ · ผ่าน = ไปขั้นถัดไป · ไม่ผ่าน = เลื่อนจอไปช่องแรกที่ error แล้ว focus
  const form = h("form", { novalidate: true }, sheet.el);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (store.submit()) navigate(nextHref);
    else focusFirstInvalidWhenReady(form);
  });
  document.getElementById("app").append(form);
}
