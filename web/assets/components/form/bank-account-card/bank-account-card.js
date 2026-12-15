import { content } from "../../../js/content.js";
import { formatAccountNo } from "../../../js/lib/format.js";
import { h, icon } from "../../../js/lib/dom.js";
import { copyButton } from "../../ui/copy-button/copy-button.js";

/** ค่าสมัคร ธนาคาร เลขบัญชี ชื่อบัญชี (จาก content.js) · ปุ่มคัดลอกคัดลอกเฉพาะตัวเลข */
export function bankAccountCard(config = {}) {
  const { payment, admission } = content;
  const bankName = config.bankName ?? payment.bankName;
  const accountNumber = config.accountNo ?? payment.accountNo;
  const accountName = config.accountName ?? payment.accountName;
  const fee = config.fee ?? admission.fee;
  const accountNo = formatAccountNo(accountNumber);
  return h(
    "div",
    { class: "bank-card bank-card--row" },
    h(
      "div",
      { class: "bank-card__fee" },
      h("span", { class: "bank-card__fee-label t-body-medium c-text" }, icon("receipt"), "ค่าสมัคร"),
      h("span", { class: "bank-card__amount t-h3" }, fee),
    ),
    h(
      "div",
      { class: "bank-card__account" },
      h(
        "dl",
        {},
        h("dt", { class: "sr-only" }, "ธนาคาร"),
        h("dd", { class: "t-secondary c-muted" }, bankName),
        h("dt", { class: "sr-only" }, "เลขบัญชี"),
        h("dd", { class: "t-h2 tabular c-text" }, accountNo),
        h("dt", { class: "sr-only" }, "ชื่อบัญชี"),
        h("dd", { class: "t-body c-text" }, `ชื่อบัญชี ${accountName}`),
      ),
      copyButton({
        text: accountNumber,
        successMessage: "คัดลอกเลขบัญชีแล้ว",
        errorMessage: "คัดลอกไม่สำเร็จ กรุณาจดเลขบัญชีเอง",
        ariaLabel: `คัดลอกเลขบัญชี ${accountNo}`,
      }),
    ),
  );
}
