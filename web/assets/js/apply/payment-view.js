/** เนื้อหาชำระเงินที่ S11 (flow สมัคร) และ S23 (flow สถานะ) ใช้ร่วมกัน */
import { content } from "../content.js";
import { h, navigate } from "../lib/dom.js";
import { isFileRef } from "../lib/file.js";
import { errorMessage, resolveFileUrl, submitSlip, uploadFile } from "../api/index.js";
import { alert } from "../../components/ui/alert/alert.js";
import { toast } from "../../components/ui/toast/toast.js";
import { bankAccountCard } from "../../components/form/bank-account-card/bank-account-card.js";
import { footerActionBar } from "../../components/form/footer-action-bar/footer-action-bar.js";
import { formSheet } from "../../components/form/form-sheet/form-sheet.js";
import { qrPaymentCard } from "../../components/form/qr-payment-card/qr-payment-card.js";
import { stepHead } from "../../components/form/step-head/step-head.js";
import { uploadField } from "../form-engine/bind.js";
import { createFormStore } from "../form-engine/store.js";

const { payment } = content.apply;
const school = content.payment;
const fee = content.admission.fee;

export function createPaymentView({
  applicationId,
  backHref,
  onBack,
  backLabel,
  backIcon,
  successHref,
} = {}) {
  const store = createFormStore({ values: { slip: null }, upload: uploadFile, resolveUrl: resolveFileUrl });
  let saving = false;

  const save = async () => {
    const value = store.get("slip");
    if (saving || !applicationId || !isFileRef(value)) return;
    saving = true;
    bar.setNext({ loading: true });
    try {
      await submitSlip(applicationId, value);
      navigate(successHref);
    } catch (error) {
      toast.show({ type: "error", message: errorMessage(error) });
      saving = false;
      bar.setNext({ loading: false });
    }
  };

  const bar = footerActionBar({
    backHref,
    onBack,
    backLabel,
    backIcon,
    onNext: save,
    nextLabel: payment.submitSlip,
    nextIcon: null,
    nextDisabled: true,
  });
  store.watch(() => bar.setNext({ disabled: !isFileRef(store.get("slip")) }));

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
      stepHead({
        no: 1,
        title: school.qrSrc ? payment.qrStepTitle : payment.transferStepTitle,
        description: payment.qrStepDescription,
      }),
      payBox,
      stepHead({ no: 2, title: payment.slipStepTitle, tag: payment.requiredTag, description: payment.slipStepDescription }),
      uploadField(store, "slip", {
        layout: "field",
        label: payment.slipLabel,
        variant: "drop",
        hint: payment.slipHint,
      }).el,
    ),
    footer: bar.el,
  });

  return { el: sheet.el, store, bar };
}
