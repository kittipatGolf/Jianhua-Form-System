/**
 * S10 ตรวจสอบข้อมูลก่อนบันทึก: บันทึกข้อมูล → ตรวจทั้งฟอร์ม (ไม่ครบพาไปขั้นนั้น) → ยืนยัน → submitApplication
 * สำเร็จ: ลบร่าง จำ applicationId แล้วไปหน้าชำระเงิน · ล้มเหลว: Toast และข้อมูลยังอยู่
 */
import { errorMessage, submitApplication } from "../api/index.js";
import { applyStepper } from "../apply/header.js";
import { onFormOptions } from "../apply/options.js";
import { requestShowErrors, startApplyPage } from "../apply/session.js";
import { APPLY_ROUTES, APPLY_STEPS, getFirstInvalidStep, stepHref } from "../apply/steps.js";
import { renderSummary } from "../apply/summary-view.js";
import { validateAll } from "../apply/validate.js";
import { content } from "../content.js";
import { toApplicationPayload } from "../lib/format.js";
import { footerActionBar } from "../../components/form/footer-action-bar/footer-action-bar.js";
import { formSheet } from "../../components/form/form-sheet/form-sheet.js";
import { h, navigate } from "../lib/dom.js";
import { alert } from "../../components/ui/alert/alert.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { confirmModal } from "../../components/ui/confirm-modal/confirm-modal.js";
import { toast } from "../../components/ui/toast/toast.js";

const { review, reviewAlert } = content.apply;

initLayout();
const session = startApplyPage("review", { validate: validateAll });
const { store } = session;
let submitting = false;

const summary = h("div");
let options = null;
const draw = () => renderSummary(summary, toApplicationPayload(store.values), options);
store.watch(draw);
onFormOptions((o) => {
  options = o;
  draw();
});

const bar = footerActionBar({
  backHref: stepHref(APPLY_STEPS[APPLY_STEPS.length - 1].slug),
  nextType: "submit",
  nextLabel: content.actions.save,
  draftStatus: session.draftStatus,
});
session.onDraftStatus((s) => bar.setDraftStatus(submitting ? "idle" : s));

const confirm = confirmModal({
  title: review.confirmTitle,
  description: review.confirmText,
  confirmLabel: content.actions.save,
  cancelLabel: review.confirmCancel,
  onCancel: () => confirm.close(),
  onConfirm: async () => {
    if (submitting) return;
    submitting = true;
    confirm.setLoading(true);
    bar.setNext({ loading: true });
    bar.setDraftStatus("idle");
    try {
      const { id } = await submitApplication(store.values);
      session.markSubmitted(id);
      confirm.close();
      navigate(APPLY_ROUTES.payment);
    } catch (err) {
      toast.show({ type: "error", message: errorMessage(err) });
      submitting = false;
      confirm.setLoading(false);
      bar.setNext({ loading: false });
      bar.setDraftStatus(session.draftStatus);
      confirm.close();
    }
  },
});

const sheet = formSheet({
  header: applyStepper(APPLY_STEPS.length),
  title: review.title,
  description: review.description,
  body: h("div", { class: "review-body" }, alert({ type: "warning", title: reviewAlert.title, text: reviewAlert.text }), summary),
  footer: bar.el,
});
const form = h("form", { novalidate: true }, sheet.el);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (submitting) return;
  const invalid = getFirstInvalidStep(store.values);
  if (invalid) {
    // ขั้นนั้นแสดง error ทุกช่องทันทีที่เปิด แล้วพาไปขั้นที่ยังไม่ครบ
    requestShowErrors();
    const label = APPLY_STEPS.find((s) => s.slug === invalid)?.label ?? "";
    toast.flash({ type: "error", message: review.incomplete(label) });
    navigate(stepHref(invalid));
    return;
  }
  confirm.open();
});
document.getElementById("app").append(form);
