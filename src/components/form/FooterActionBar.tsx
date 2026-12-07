import type { ReactNode } from "react";
import { Button, Icon } from "@/components/ui";
import { cx } from "@/lib/cx";

export type DraftStatus = "idle" | "saving" | "saved" | "error";

const DRAFT_TEXT: Record<Exclude<DraftStatus, "idle">, string> = {
  saving: "กำลังบันทึกร่าง…",
  saved: "บันทึกร่างในเครื่องนี้แล้ว",
  error: "บันทึกร่างในเครื่องนี้ไม่ได้",
};

export type FooterActionBarProps = {
  /** ปุ่มย้อนกลับเป็นลิงก์ (ไม่ส่งทั้ง backHref และ onBack = ไม่แสดงปุ่ม) */
  backHref?: string;
  onBack?: () => void;
  /** ข้อความปุ่มย้อนกลับ (ตั้งต้น "ย้อนกลับ") */
  backLabel?: string;
  /** ปุ่มถัดไปเป็นลิงก์ */
  nextHref?: string;
  onNext?: () => void;
  /** ข้อความปุ่มถัดไป (ตั้งต้น "ถัดไป") */
  nextLabel?: string;
  /** "submit" = ปุ่มถัดไปส่งฟอร์มที่ครอบอยู่ */
  nextType?: "button" | "submit";
  nextLoading?: boolean;
  nextDisabled?: boolean;
  /**
   * สถานะร่างที่บันทึกในเครื่อง · ไม่ส่ง = ไม่มีแถวสถานะร่าง (มือถือสูง 69px)
   * ส่งมา (รวม "idle") = จองแถวไว้ (มือถือสูง 95px) แถบจึงไม่กระโดดตอนเริ่มบันทึกร่าง
   */
  draftStatus?: DraftStatus;
  /**
   * มือถือ: ติดล่างจอ (ตั้งต้น true) · body เว้นที่ท้ายหน้าเท่าความสูงแถบให้อัตโนมัติ (globals.css)
   * · เว้น safe-area ด้านล่างของ iPhone
   * false = วางตามตำแหน่งปกติ เช่น ตัวอย่างใน /dev/ui
   */
  fixedOnMobile?: boolean;
  /** เนื้อหาเพิ่มเติมต่อจากปุ่มย้อนกลับ */
  children?: ReactNode;
  className?: string;
};

/**
 * แถบปุ่มท้ายฟอร์ม (Figma "FooterActionBar")
 * - desktop: ย้อนกลับ · สถานะร่าง · … · ถัดไป บนพื้น bg ใต้เส้นคั่น
 * - มือถือ: ติดล่างจอ · สถานะร่างแถวบน · ย้อนกลับ / ถัดไป กว้างเท่ากันแถวล่าง
 */
export function FooterActionBar({
  backHref,
  onBack,
  backLabel = "ย้อนกลับ",
  nextHref,
  onNext,
  nextLabel = "ถัดไป",
  nextType = "button",
  nextLoading,
  nextDisabled,
  draftStatus,
  fixedOnMobile = true,
  children,
  className,
}: FooterActionBarProps) {
  const showBack = backHref !== undefined || onBack !== undefined;
  const showNext = nextHref !== undefined || onNext !== undefined || nextType === "submit";
  const hasDraft = draftStatus !== undefined;

  return (
    <div
      data-fixed-action-bar={fixedOnMobile || undefined}
      data-draft-status={hasDraft || undefined}
      className={cx(
        "flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border px-page-mobile py-3",
        fixedOnMobile
          ? [
              "max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:bg-surface max-md:shadow-raised",
              "max-md:pb-[calc(--spacing(3)+env(safe-area-inset-bottom))]",
            ]
          : "max-md:bg-surface",
        "md:flex-nowrap md:gap-4 md:bg-bg md:px-module md:py-5",
        className,
      )}
    >
      {hasDraft && (
        <p
          role="status"
          className={cx(
            "order-1 flex basis-full items-center gap-1 overflow-hidden text-caption whitespace-nowrap",
            "max-md:h-draft-status md:order-2 md:min-h-4 md:basis-auto",
            draftStatus === "error" ? "text-danger" : "text-text-muted",
          )}
        >
          {draftStatus !== "idle" && (
            <>
              <Icon
                name={draftStatus === "saving" ? "loader" : draftStatus === "error" ? "alert-circle" : "check"}
                size="sm"
                className={cx(draftStatus === "saving" && "animate-spin", draftStatus === "saved" && "text-text")}
              />
              {DRAFT_TEXT[draftStatus]}
            </>
          )}
        </p>
      )}

      {showBack && (
        <div className="order-2 flex min-w-0 flex-1 md:order-1 md:flex-none">
          {backHref !== undefined ? (
            <Button href={backHref} variant="secondary" iconLeft="arrow-left" fullWidth className="md:w-auto">
              {backLabel}
            </Button>
          ) : (
            <Button variant="secondary" iconLeft="arrow-left" onClick={onBack} fullWidth className="md:w-auto">
              {backLabel}
            </Button>
          )}
        </div>
      )}

      {children && <div className="order-3 flex items-center gap-3 max-md:basis-full md:order-1">{children}</div>}

      {showNext && (
        <div className="order-4 flex min-w-0 flex-1 md:ms-auto md:flex-none">
          {nextHref !== undefined ? (
            <Button href={nextHref} iconRight="arrow-right" fullWidth className="md:w-auto">
              {nextLabel}
            </Button>
          ) : (
            <Button
              type={nextType}
              onClick={onNext}
              loading={nextLoading}
              disabled={nextDisabled}
              iconRight="arrow-right"
              fullWidth
              className="md:w-auto"
            >
              {nextLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
