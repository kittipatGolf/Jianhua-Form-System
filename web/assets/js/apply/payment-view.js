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

export async function createPaymentView({
  applicationId,
  backHref,
  onBack,
  backLabel,
  backIcon,
  successHref,
  round,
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

  const feeText = round?.fee !== undefined ? `${round.fee} บาท` : fee;
  const qrSrc = await resolveFileUrl(round?.qrSrc ?? school.qrSrc);
  const payBox = qrSrc
    ? qrPaymentCard({
        qrSrc,
        payee: round?.accountName ?? school.qrPayee,
        qrRef: school.qrRef,
        fee: feeText,
        accountName: round?.accountName ?? school.qrAccountName,
        howTo: payment.howTo(feeText),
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
    : bankAccountCard({ bankName: round?.bank, accountNo: round?.accountNo, accountName: round?.accountName, fee: feeText });

  const sheet = formSheet({
    body: h(
      "div",
      { class: "payment-body" },
      alert({ type: "info", text: round?.refundText || payment.refundNote }),
      stepHead({
        no: 1,
        title: qrSrc ? payment.qrStepTitle : payment.transferStepTitle,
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
