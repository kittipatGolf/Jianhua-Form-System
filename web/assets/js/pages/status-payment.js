/** S23 ชำระเงินจากหน้าตรวจสอบสถานะ */
import { content } from "../content.js";
import { formatPersonName } from "../lib/format.js";
import { navigate } from "../lib/dom.js";
import { getCurrentApplicationId } from "../lib/storage.js";
import { getApplication, getCurrentRound } from "../api/index.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { createPaymentView } from "../apply/payment-view.js";
import { STATUS_ROUTES } from "../apply/steps.js";

initLayout();

async function start() {
  const applicationId = getCurrentApplicationId();
  if (!applicationId) {
    navigate(STATUS_ROUTES.index, { replace: true });
    return;
  }
  try {
    const [application, round] = await Promise.all([getApplication(applicationId), getCurrentRound().catch(() => null)]);
    if (!["submitted", "slip-rejected"].includes(application.status) || application.agreement) {
      navigate(STATUS_ROUTES.index, { replace: true });
      return;
    }
    const studentName = formatPersonName(application.form.student.name);
    document.querySelector("[data-status-student]").textContent = content.status.payment.student(studentName);
    const view = await createPaymentView({
      applicationId,
      backHref: STATUS_ROUTES.index,
      backLabel: content.status.actions.back,
      backIcon: "arrow-left",
      successHref: STATUS_ROUTES.slipSent,
      round,
    });
    document.getElementById("app").append(view.el);
  } catch {
    navigate(STATUS_ROUTES.index, { replace: true });
  }
}

start();
