/** S12 แบบฟอร์มมอบตัว: เปิดจาก S21e เท่านั้น · บันทึกแล้วไป S26 */
import { content } from "../content.js";
import { todayISO } from "../lib/date.js";
import { focusFirstInvalidWhenReady } from "../lib/focus.js";
import { formatPersonName } from "../lib/format.js";
import { h, navigate } from "../lib/dom.js";
import { getCurrentApplicationId } from "../lib/storage.js";
import { errorMessage, getApplication, submitAgreement } from "../api/index.js";
import { alert } from "../../components/ui/alert/alert.js";
import { panel } from "../../components/ui/panel/panel.js";
import { toast } from "../../components/ui/toast/toast.js";
import { footerActionBar } from "../../components/form/footer-action-bar/footer-action-bar.js";
import { formSheet } from "../../components/form/form-sheet/form-sheet.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { dateField, signatureField } from "../form-engine/bind.js";
import { nameRow } from "../form-engine/groups.js";
import { createFormStore } from "../form-engine/store.js";
import { emptyName, STATUS_ROUTES } from "../apply/steps.js";
import { validateAgreement } from "../apply/validate.js";

const { agreement, reviewAlert } = content.apply;

initLayout();

function renderAgreement(application, applicationId) {
  const store = createFormStore({
    values: { guardianName: emptyName(), signature: null, date: todayISO() },
    validate: validateAgreement,
  });
  let saving = false;

  store.set("guardianName", { ...emptyName(), ...application.form.family.guardian.name }, { validate: false });

  const bar = footerActionBar({
    backHref: STATUS_ROUTES.index,
    nextType: "submit",
    nextLabel: content.actions.save,
  });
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
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!store.submit()) {
      focusFirstInvalidWhenReady(form);
      return;
    }
    const values = store.values;
    if (saving || !values.signature) return;
    saving = true;
    bar.setNext({ loading: true });
    try {
      await submitAgreement(applicationId, {
        guardianName: formatPersonName(values.guardianName),
        signature: values.signature,
        date: values.date,
      });
      navigate(STATUS_ROUTES.handoverDone);
    } catch (error) {
      toast.show({ type: "error", message: errorMessage(error) });
      saving = false;
      bar.setNext({ loading: false });
    }
  });
  document.getElementById("app").append(form);
}

async function start() {
  const applicationId = getCurrentApplicationId();
  if (!applicationId) {
    navigate(STATUS_ROUTES.index, { replace: true });
    return;
  }
  try {
    const application = await getApplication(applicationId);
    if (application.status !== "slip-approved" || application.agreement) {
      navigate(STATUS_ROUTES.index, { replace: true });
      return;
    }
    renderAgreement(application, applicationId);
  } catch {
    navigate(STATUS_ROUTES.index, { replace: true });
  }
}

start();
