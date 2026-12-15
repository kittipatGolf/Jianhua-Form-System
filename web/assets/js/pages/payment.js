/** S11 ชำระค่าสมัครใน flow สมัคร · ใช้ payment view ร่วมกับ S23 */
import { content } from "../content.js";
import { h, navigate } from "../lib/dom.js";
import { getCurrentApplicationId } from "../lib/storage.js";
import { button } from "../../components/ui/button/button.js";
import { modal } from "../../components/ui/modal/modal.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { createPaymentView } from "../apply/payment-view.js";
import { getCurrentRound } from "../api/index.js";
import { startApplyPage } from "../apply/session.js";
import { APPLY_ROUTES } from "../apply/steps.js";

const { payment } = content.apply;

initLayout();
startApplyPage("payment");

const payLater = modal({
  title: payment.payLaterTitle,
  size: "sm",
  role: "alertdialog",
  accent: true,
  className: "pay-later-modal",
  hideCloseButton: true,
  onClose: () => payLater.close(),
  body: h(
    "div",
    { class: "pay-later" },
    payment.payLaterText.map((lines) =>
      h("p", { class: "t-body c-muted" }, lines.flatMap((line, index) => (index ? [h("br"), line] : [line]))),
    ),
  ),
  footer: [
    button({ text: payment.payLater, variant: "secondary", onClick: () => navigate(APPLY_ROUTES.done) }),
    button({ text: payment.payLaterBack, onClick: () => payLater.close(), attrs: { autofocus: true } }),
  ],
});

const round = await getCurrentRound().catch(() => null);
const view = await createPaymentView({
  applicationId: getCurrentApplicationId(),
  onBack: () => payLater.open(),
  backLabel: payment.payLater,
  backIcon: null,
  successHref: APPLY_ROUTES.done,
  round,
});
document.getElementById("app").append(view.el);
