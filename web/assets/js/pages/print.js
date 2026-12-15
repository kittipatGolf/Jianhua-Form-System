/**
 * หน้าพิมพ์ใบสมัคร: สรุปข้อมูลทุกขั้นแล้วเปิดหน้าต่างพิมพ์ให้ (บันทึกเป็น PDF ได้)
 * TODO(backend): เมื่อ backend สร้างไฟล์ PDF ได้ ให้ปุ่ม "ดาวน์โหลดไฟล์ PDF" ใน S13 ลิงก์ไปไฟล์นั้นแทนหน้านี้
 */
import { errorMessage, getApplication } from "../api/index.js";
import { onFormOptions } from "../apply/options.js";
import { APPLY_ROUTES } from "../apply/steps.js";
import { renderSummary } from "../apply/summary-view.js";
import { content } from "../content.js";
import { getCurrentApplicationId } from "../lib/storage.js";
import { footerActionBar } from "../../components/form/footer-action-bar/footer-action-bar.js";
import { formSheet } from "../../components/form/form-sheet/form-sheet.js";
import { h, navigate, replace } from "../lib/dom.js";
import { alert } from "../../components/ui/alert/alert.js";
import { skeleton } from "../../components/ui/skeleton/skeleton.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";

const { done } = content.apply;

initLayout();

const body = h("div", { class: "print-body" }, skeleton("print-skeleton"));
const bar = footerActionBar({
  backHref: APPLY_ROUTES.done,
  backLabel: done.backToDone,
  onNext: () => window.print(),
  nextLabel: done.print,
  nextDisabled: true,
  fixedOnMobile: false,
});
const sheet = formSheet({ title: done.printTitle, body, footer: bar.el });
document.getElementById("app").append(sheet.el);

const applicationId = getCurrentApplicationId();
if (!applicationId) {
  navigate(APPLY_ROUTES.prepare, { replace: true });
} else {
  getApplication(applicationId).then(
    (app) => {
      sheet.setDescription(`${done.applicationNoLabel} ${app.no}`);
      const summary = h("div");
      let options = null;
      const draw = () => renderSummary(summary, app.form, options, { print: true });
      draw();
      onFormOptions((o) => {
        options = o;
        draw();
      });
      replace(body, summary);
      bar.setNext({ disabled: false });
      // โหลดเสร็จแล้วเปิดหน้าต่างพิมพ์ (รอให้วาดเนื้อหาเสร็จก่อน)
      setTimeout(() => window.print(), 300);
    },
    (err) => replace(body, alert({ type: "error", text: errorMessage(err) })),
  );
}
