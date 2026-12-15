/** S01 หน้าแรก: ปุ่มสมัคร (ตามสถานะรอบรับสมัคร) · ปุ่มรายละเอียด (popup PDF) · ปุ่มตรวจสอบสถานะ (flow v2) */
import { getCurrentRound } from "../api/index.js";
import { resetApplySession } from "../apply/session.js";
import { APPLY_ROUTES } from "../apply/steps.js";
import { content } from "../content.js";
import { button, updateButton } from "../../components/ui/button/button.js";
import { h } from "../lib/dom.js";
import { alert } from "../../components/ui/alert/alert.js";
import { badge } from "../../components/ui/badge/badge.js";
import { initLayout } from "../../components/layouts/public-layout/public-layout.js";
import { modal } from "../../components/ui/modal/modal.js";

const { home, actions } = content;

initLayout();
// ออกจากฟอร์มมาหน้าแรก: เข้าฟอร์มครั้งหน้าถามเรื่องร่างใหม่ (เหมือน ApplyProvider ถูก mount ใหม่)
resetApplySession();

const app = document.getElementById("app");
let applyButton = button({ text: actions.apply, size: "lg", fullWidth: true, loading: true });
const detailsButton = button({
  text: home.detailsButton,
  variant: "secondary",
  size: "lg",
  fullWidth: true,
  disabled: true,
  attrs: { "aria-haspopup": "dialog" },
});
const statusButton = button({
  text: home.statusButton,
  variant: "secondary",
  size: "lg",
  fullWidth: true,
  iconLeft: "search",
  href: APPLY_ROUTES.status,
});
app.append(applyButton, detailsButton, statusButton);

const openApply = () => {
  const link = button({ text: actions.apply, size: "lg", fullWidth: true, href: "/apply/" });
  applyButton.replaceWith(link);
  applyButton = link;
};

getCurrentRound().then(
  (round) => {
    if (!round.isOpen) {
      // ยังไม่เปิดรับสมัคร: ปิดปุ่มและแจ้ง
      applyButton.before(alert({ type: "info", text: home.roundClosed }));
      updateButton(applyButton, { loading: false, disabled: true });
    } else {
      openApply();
    }
    if (round.pdfUrl) setupDetails(round.pdfUrl);
  },
  // โหลดรอบไม่ได้: ไม่บล็อก (backend ตรวจซ้ำตอนส่ง)
  openApply,
);

function setupDetails(pdfUrl) {
  const details = modal({
    title: home.detailsTitle,
    eyebrow: badge({ text: home.detailsSampleBadge, tone: "primary", size: "sm", dot: false }),
    hideCloseButton: true,
    className: "home-details",
    onClose: () => details.close(),
    body: h("iframe", { src: pdfUrl, title: home.detailsTitle, class: "home-details__pdf" }),
    footer: button({ text: home.close, variant: "secondary", size: "lg", fullWidth: true, onClick: () => details.close() }),
  });
  updateButton(detailsButton, { disabled: false });
  detailsButton.addEventListener("click", () => details.open());
}
