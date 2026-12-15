/**
 * S11 ชำระค่าสมัคร (Figma flow v2): ① ชำระด้วย QR ② แนบหลักฐาน (อัปโหลดทันที)
 * แนบแล้ว → ปุ่ม "ส่งหลักฐานการชำระเงิน" กดได้ → submitSlip → หน้าเสร็จ (S13)
 * "ชำระภายหลัง" → popup ยืนยัน → หน้าเสร็จแบบยังไม่ชำระ (S13b) · ขั้นมอบตัวย้ายไปหลังผลตรวจ (รอบที่ 3)
 */
import { errorMessage, resolveFileUrl, submitSlip, uploadFile } from "../api/index.js";
import { startApplyPage } from "../apply/session.js";
import { APPLY_ROUTES } from "../apply/steps.js";
import { content } from "../content.js";
import { isFileRef } from "../lib/file.js";
import { getCurrentApplicationId } from "../lib/storage.js";
import { createFormStore } from "../form-engine/store.js";
import { uploadField } from "../form-engine/bind.js";
import { bankAccountCard } from "../../components/form/bank-account-card/bank-account-card.js";
import { footerActionBar } from "../../components/form/footer-action-bar/footer-action-bar.js";
import { formSheet } from "../../components/form/form-sheet/form-sheet.js";
import { qrPaymentCard } from "../../components/form/qr-payment-card/qr-payment-card.js";
import { stepHead } from "../../components/form/step-head/step-head.js";
import { button } from "../../components/ui/button/button.js";
import { h, navigate } from "../lib/dom.js";
import { alert } from "../../components/ui/alert/alert.js";
import { modal } from "../../components/ui/modal/modal.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { toast } from "../../components/ui/toast/toast.js";

const { payment } = content.apply;
const school = content.payment;
const fee = content.admission.fee;

initLayout();
startApplyPage("payment");

const store = createFormStore({ values: { slip: null }, upload: uploadFile, resolveUrl: resolveFileUrl });
let saving = false;

const save = async () => {
  const applicationId = getCurrentApplicationId();
  const value = store.get("slip");
  if (saving || !applicationId || !isFileRef(value)) return;
  saving = true;
  bar.setNext({ loading: true });
  try {
    await submitSlip(applicationId, value);
    navigate(APPLY_ROUTES.done);
  } catch (err) {
    toast.show({ type: "error", message: errorMessage(err) });
    saving = false;
    bar.setNext({ loading: false });
  }
};

/* ---------- popup ชำระภายหลัง (Figma "S11 · ชำระภายหลัง (popup)") ---------- */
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
    payment.payLaterText.map((lines) => h("p", { class: "t-body c-muted" }, lines.flatMap((line, i) => (i ? [h("br"), line] : [line])))),
  ),
  footer: [
    button({ text: payment.payLater, variant: "secondary", onClick: () => navigate(APPLY_ROUTES.done) }),
    button({ text: payment.payLaterBack, onClick: () => payLater.close(), attrs: { autofocus: true } }),
  ],
});

const bar = footerActionBar({
  onBack: () => payLater.open(),
  backLabel: payment.payLater,
  backIcon: null,
  onNext: save,
  nextLabel: payment.submitSlip,
  nextIcon: null,
  nextDisabled: true,
});
store.watch(() => bar.setNext({ disabled: !isFileRef(store.get("slip")) }));

/* ---------- ขั้นที่ 1: QR (ไม่มีรูป QR = แสดงแค่เลขบัญชี ตามสเปก CMS) ---------- */
const payBox = school.qrSrc
  ? qrPaymentCard({
      qrSrc: school.qrSrc,
      payee: school.qrPayee,
      qrRef: school.qrRef,
      fee,
      accountName: school.qrAccountName,
      howTo: payment.howTo(fee),
      labels: {
        header: payment.qrHeader,
        brand: payment.qrBrand,
        alt: payment.qrAlt,
        feeLabel: payment.feeLabel,
        accountNameLabel: payment.accountNameLabel,
        howToTitle: payment.howToTitle,
        saveQr: payment.saveQr,
      },
    })
  : bankAccountCard();

const sheet = formSheet({
  body: h(
    "div",
    { class: "payment-body" },
    alert({ type: "info", text: payment.refundNote }),
    stepHead({ no: 1, title: school.qrSrc ? payment.qrStepTitle : payment.transferStepTitle, description: payment.qrStepDescription }),
    payBox,
    stepHead({ no: 2, title: payment.slipStepTitle, tag: payment.requiredTag, description: payment.slipStepDescription }),
    uploadField(store, "slip", { layout: "field", label: payment.slipLabel, variant: "drop", hint: payment.slipHint }).el,
  ),
  footer: bar.el,
});
document.getElementById("app").append(sheet.el);
