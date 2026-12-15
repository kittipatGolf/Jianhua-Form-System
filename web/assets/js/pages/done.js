/**
 * S13 / S13b ส่งใบสมัครเรียบร้อย (Figma flow v2)
 * แนบหลักฐานแล้ว = S13 (alert info รอเจ้าหน้าที่ตรวจ) · ยังไม่แนบ (กดชำระภายหลัง) = S13b (alert warning ยังไม่ได้ชำระ)
 * ปุ่ม: ดาวน์โหลด PDF · ไปหน้าตรวจสอบสถานะ
 */
import { errorMessage, getApplication } from "../api/index.js";
import { startApplyPage } from "../apply/session.js";
import { APPLY_ROUTES } from "../apply/steps.js";
import { content } from "../content.js";
import { getCurrentApplicationId } from "../lib/storage.js";
import { button } from "../../components/ui/button/button.js";
import { h, navigate } from "../lib/dom.js";
import { alert } from "../../components/ui/alert/alert.js";
import { numberedSteps } from "../../components/ui/numbered-steps/numbered-steps.js";
import { resultState } from "../../components/ui/result-state/result-state.js";
import { skeleton } from "../../components/ui/skeleton/skeleton.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";

const { done } = content.apply;

initLayout();
const session = startApplyPage("done");

const slot = h("div", { class: "done-box" }, skeleton("done-skeleton"));

/** สถานะ + ขั้นตอนตรวจสอบ ตามว่าแนบหลักฐานแล้วหรือยัง */
const statusInfo = (paid) => [
  paid
    ? alert({ type: "info", title: done.paidStatus, text: done.paidText, className: "done-box" })
    : alert({ type: "warning", title: done.unpaidStatus, text: done.unpaidText, className: "done-box" }),
  numberedSteps({ title: done.statusStepsTitle, items: done.statusSteps(paid) }),
];

const applicationId = getCurrentApplicationId();
if (applicationId) {
  getApplication(applicationId).then(
    (app) => slot.replaceWith(...statusInfo(Boolean(app.slip))),
    (err) => slot.replaceWith(alert({ type: "error", text: errorMessage(err), className: "done-box" })),
  );
}

/** ไปหน้าตรวจสอบสถานะ: จบใบสมัครนี้ในเครื่อง (ล้าง applicationId) แล้วเปลี่ยนหน้า */
const goStatus = () => {
  session.finishApplication();
  navigate(APPLY_ROUTES.status);
};

document.getElementById("app").append(
  h(
    "div",
    { class: "done-wrap" },
    resultState({
      title: done.title,
      children: [
        slot,
        h(
          "div",
          { class: "done-actions" },
          // TODO(backend): เปลี่ยนเป็นลิงก์ไฟล์ PDF จาก backend · ตอนนี้เปิดหน้าพิมพ์แล้วเรียก window.print()
          button({ text: done.downloadPdf, size: "lg", href: APPLY_ROUTES.donePrint }),
          button({ text: done.goStatus, variant: "secondary", size: "lg", onClick: goStatus }),
        ),
      ],
    }),
  ),
);
