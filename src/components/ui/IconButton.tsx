import Link from "next/link";
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type Ref } from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./Icon";

type IconButtonOwnProps = {
  icon: IconName;
  /** ชื่อของปุ่มสำหรับ screen reader และ tooltip (บังคับ เพราะไม่มีข้อความ) */
  label: string;
};

type AsButton = IconButtonOwnProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { href?: undefined };
type AsLink = IconButtonOwnProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "href"> & {
    /** ส่ง href = ลิงก์: หน้าในเว็บใช้ next/link · ไฟล์ / แท็บใหม่ / ดาวน์โหลดใช้ <a> ธรรมดา */
    href: string;
  };

export type IconButtonProps = AsButton | AsLink;

const CLASS =
  "focus-ring inline-flex size-touch shrink-0 items-center justify-center rounded-button text-text-muted " +
  "transition-colors hover:bg-surface-muted hover:text-text disabled:cursor-not-allowed disabled:text-border-field";

/** ปุ่มไอคอนอย่างเดียว (พื้นที่กด 44×44) เช่น ดูไฟล์ · ดาวน์โหลด ในตารางและรายการไฟล์ของ CMS */
export const IconButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, IconButtonProps>(function IconButton(
  props,
  ref,
) {
  const { icon, label, className, ...rest } = props;
  if (rest.href !== undefined) {
    const anchor = rest as Omit<AsLink, "icon" | "label">;
    const internal = anchor.href.startsWith("/") && !anchor.target && anchor.download === undefined && !/.[a-z0-9]+([?#]|$)/i.test(anchor.href);
    const Anchor = internal ? Link : "a";
    return (
      <Anchor
        {...anchor}
        ref={ref as Ref<HTMLAnchorElement>}
        aria-label={label}
        title={label}
        className={cx(CLASS, className)}
      >
        <Icon name={icon} />
      </Anchor>
    );
  }
  const { type = "button", ...buttonRest } = rest as Omit<AsButton, "icon" | "label">;
  return (
    <button
      {...buttonRest}
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      aria-label={label}
      title={label}
      className={cx(CLASS, className)}
    >
      <Icon name={icon} />
    </button>
  );
});
