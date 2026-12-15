import { button, updateButton } from "../../ui/button/button.js";
import { cx, h, icon } from "../../../js/lib/dom.js";

const DRAFT_TEXT = {
  saving: "กำลังบันทึกร่าง…",
  saved: "บันทึกร่างในเครื่องนี้แล้ว",
  error: "บันทึกร่างในเครื่องนี้ไม่ได้",
};
const DRAFT_ICON = { saving: "loader", saved: "check", error: "alert-circle" };

/**
 * แถบปุ่มท้ายฟอร์ม (Figma "FooterActionBar")
 * desktop: ย้อนกลับ · สถานะร่าง · … · ถัดไป · มือถือ: ติดล่างจอ (fixedOnMobile) · สถานะร่างแถวบน
 * backIcon / nextIcon: null = ไม่มีไอคอน (หน้าชำระเงิน)
 * draftStatus: ไม่ส่ง = ไม่มีแถวสถานะร่าง · ส่งมา (รวม "idle") = จองแถวไว้
 */
export function footerActionBar({
  backHref,
  onBack,
  backLabel = "ย้อนกลับ",
  backIcon = "arrow-left",
  nextHref,
  onNext,
  nextLabel = "ถัดไป",
  nextIcon = "arrow-right",
  nextType = "button",
  nextLoading = false,
  nextDisabled = false,
  draftStatus,
  fixedOnMobile = true,
}) {
  const hasDraft = draftStatus !== undefined;
  const draft = hasDraft ? h("p", { role: "status", class: "action-bar__draft" }) : null;
  const back =
    backHref !== undefined || onBack
      ? button({ text: backLabel, variant: "secondary", iconLeft: backIcon ?? undefined, href: backHref, onClick: onBack })
      : null;
  const showNext = nextHref !== undefined || onNext || nextType === "submit";
  const next = showNext
    ? button({
        text: nextLabel,
        iconRight: nextIcon ?? undefined,
        href: nextHref,
        type: nextType,
        onClick: onNext,
        loading: nextLoading,
        disabled: nextDisabled,
      })
    : null;

  const el = h(
    "div",
    {
      "data-fixed-action-bar": fixedOnMobile ? "" : undefined,
      "data-draft-status": hasDraft ? "" : undefined,
      class: cx("action-bar", fixedOnMobile && "action-bar--fixed"),
    },
    draft,
    back && h("div", { class: "action-bar__back" }, back),
    next && h("div", { class: "action-bar__next" }, next),
  );

  const setDraftStatus = (status) => {
    if (!draft || draft.dataset.status === status) return;
    draft.dataset.status = status;
    draft.className = cx("action-bar__draft", status === "error" && "action-bar__draft--error", status === "saved" && "action-bar__draft--saved");
    draft.replaceChildren();
    if (status && status !== "idle") {
      draft.append(icon(DRAFT_ICON[status], { size: "sm", className: status === "saving" && "spin" }), DRAFT_TEXT[status]);
    }
  };
  if (hasDraft) setDraftStatus(draftStatus);

  return {
    el,
    setDraftStatus,
    setNext: (patch) => next && updateButton(next, patch),
  };
}
