import { button } from "../../ui/button/button.js";
import { h } from "../../../js/lib/dom.js";

/**
 * กล่องชำระเงินด้วย QR (Figma S11 "Payment · QR โรงเรียน"): การ์ด Thai QR ซ้าย · ค่าสมัคร ชื่อบัญชี วิธีชำระ และปุ่มบันทึกรูปขวา
 * labels = { header, brand, alt, feeLabel, accountNameLabel, howToTitle, saveQr }
 */
export function qrPaymentCard({ qrSrc, payee, qrRef, fee, accountName, howTo, labels }) {
  const fileName = qrSrc.split("/").pop();
  return h(
    "div",
    { class: "qr-pay" },
    h(
      "div",
      { class: "qr-pay__card" },
      h("p", { class: "qr-pay__header t-label" }, labels.header),
      h(
        "div",
        { class: "qr-pay__body" },
        h("p", { class: "t-label c-muted" }, labels.brand),
        h("img", { src: qrSrc, alt: labels.alt, width: 200, height: 200, class: "qr-pay__qr" }),
        h("p", { class: "t-body-medium c-text" }, payee),
        qrRef && h("p", { class: "t-caption c-muted" }, `Ref: ${qrRef}`),
      ),
    ),
    h(
      "div",
      { class: "qr-pay__info" },
      h("div", { class: "qr-pay__item" }, h("p", { class: "t-secondary c-muted" }, labels.feeLabel), h("p", { class: "t-h2 c-text" }, fee)),
      h(
        "div",
        { class: "qr-pay__item" },
        h("p", { class: "t-secondary c-muted" }, labels.accountNameLabel),
        h("p", { class: "t-body-medium c-text" }, accountName),
      ),
      h(
        "div",
        { class: "qr-pay__howto" },
        h("p", { class: "t-label c-text" }, labels.howToTitle),
        ...howTo.map((line) => h("p", { class: "t-body c-text" }, line)),
      ),
      h(
        "div",
        null,
        button({ text: labels.saveQr, variant: "secondary", href: qrSrc, attrs: { download: fileName } }),
      ),
    ),
  );
}
