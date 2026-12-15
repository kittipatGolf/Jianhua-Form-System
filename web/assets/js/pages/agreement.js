/**
 * S12 แบบฟอร์มมอบตัว: ชื่อผู้ปกครองเติมจากข้อมูลที่บันทึกแล้ว (S05) · วันที่ตั้งต้นเป็นวันนี้
 * บันทึก → submitAgreement → หน้าเสร็จเรียบร้อย
 */
import { errorMessage, getApplication, submitAgreement } from "../api/index.js";
import { startApplyPage } from "../apply/session.js";
import { APPLY_ROUTES, emptyName } from "../apply/steps.js";
import { validateAgreement } from "../apply/validate.js";
import { content } from "../content.js";
import { todayISO } from "../lib/date.js";
import { focusFirstInvalidWhenReady } from "../lib/focus.js";
import { formatPersonName } from "../lib/format.js";
import { getCurrentApplicationId } from "../lib/storage.js";
import { dateField, signatureField } from "../form-engine/bind.js";
import { nameRow } from "../form-engine/groups.js";
import { createFormStore } from "../form-engine/store.js";
import { footerActionBar } from "../../components/form/footer-action-bar/footer-action-bar.js";
import { formSheet } from "../../components/form/form-sheet/form-sheet.js";
import { h, navigate } from "../lib/dom.js";
import { alert } from "../../components/ui/alert/alert.js";
import { panel } from "../../components/ui/panel/panel.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { toast } from "../../components/ui/toast/toast.js";

const { agreement, reviewAlert } = content.apply;

initLayout();
startApplyPage("agreement");

const store = createFormStore({
  values: { guardianName: emptyName(), signature: null, date: todayISO() },
  validate: validateAgreement,
});
let saving = false;

// ชื่อผู้ปกครองจากใบสมัครที่บันทึกแล้ว (เติมเฉพาะตอนยังไม่ได้พิมพ์เอง)
const applicationId = getCurrentApplicationId();
if (applicationId) {
  getApplication(applicationId).then(
    (app) => {
      if (store.get("guardianName.firstName")) return;
      store.set("guardianName", { ...emptyName(), ...app.form.family.guardian.name }, { validate: false });
    },
    () => {}, // โหลดไม่ได้: ให้กรอกเอง
  );
}

const bar = footerActionBar({ backHref: APPLY_ROUTES.payment, nextType: "submit", nextLabel: content.actions.save });

const sheet = formSheet({
  body: h(
    "div",
    { class: "step-body" },
    h("div", { class: "agreement-alert" }, alert({ type: "warning", title: reviewAlert.title, text: reviewAlert.text })),
    nameRow(store, "guardianName", "guardian", agreement.guardianLabel).el,
    panel(agreement.statement, "agreement-statement"),
    signatureField(store, "signature", { label: agreement.signatureLabel }).el,
    dateField(store, "date", { label: agreement.dateLabel, divider: false }).el,
  ),
  footer: bar.el,
});

const form = h("form", { novalidate: true }, sheet.el);
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!store.submit()) {
    focusFirstInvalidWhenReady(form);
    return;
  }
  const id = getCurrentApplicationId();
  const values = store.values;
  if (saving || !id || !values.signature) return;
  saving = true;
  bar.setNext({ loading: true });
  try {
    await submitAgreement(id, {
      guardianName: formatPersonName(values.guardianName),
      signature: values.signature,
      date: values.date,
    });
    navigate(APPLY_ROUTES.done);
  } catch (err) {
    toast.show({ type: "error", message: errorMessage(err) });
    saving = false;
    bar.setNext({ loading: false });
  }
});
document.getElementById("app").append(form);
