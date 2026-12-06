import Link from "next/link";
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { cx } from "@/lib/cx";
import { Icon, type IconName } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "link" | "danger";
export type ButtonSize = "md" | "lg";

type ButtonOwnProps = {
  /** รูปแบบปุ่ม (ตั้งต้น "primary") */
  variant?: ButtonVariant;
  /** "md" สูง 44px (ตั้งต้น) · "lg" สูง 52px */
  size?: ButtonSize;
  /** แสดงไอคอนหมุนแทน iconLeft, ปิดการกด และตั้ง aria-busy */
  loading?: boolean;
  /** ไอคอนหน้าข้อความ */
  iconLeft?: IconName;
  /** ไอคอนหลังข้อความ */
  iconRight?: IconName;
  /** กว้างเต็มพื้นที่ */
  fullWidth?: boolean;
  children?: ReactNode;
};

type ButtonAsButton = ButtonOwnProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonOwnProps> & {
    href?: undefined;
  };

type ButtonAsLink = ButtonOwnProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonOwnProps | "href"> & {
    /** ส่ง href = แสดงเป็นลิงก์ (next/link) หน้าตาเหมือนปุ่ม */
    href: string;
    disabled?: undefined;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-text-on-primary hover:bg-primary-hover active:bg-primary-hover active:shadow-pressed",
  secondary:
    "border-strong border-inverse bg-surface text-text hover:bg-surface-muted active:bg-surface-muted active:shadow-pressed",
  ghost: "bg-transparent text-text hover:bg-surface-muted active:bg-border",
  link: "bg-transparent px-0 text-primary-text underline-offset-4 hover:underline active:text-primary-hover",
  danger:
    "bg-danger text-text-on-primary hover:brightness-90 active:brightness-75",
};

const DISABLED_CLASS: Record<ButtonVariant, string> = {
  primary: "disabled:bg-surface-muted disabled:text-text-muted disabled:shadow-none",
  secondary: "disabled:border-border disabled:bg-surface disabled:text-text-muted disabled:shadow-none",
  ghost: "disabled:text-text-muted",
  link: "disabled:text-text-muted disabled:no-underline",
  danger: "disabled:bg-border disabled:text-text-muted",
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  md: "min-h-control px-5",
  lg: "min-h-control-lg px-7",
};

/** ลิงก์ที่ไม่ใช่หน้าในเว็บ: URL นอกเว็บ / mailto / tel, ไฟล์ (มีนามสกุล) หรือเปิดแท็บใหม่ */
function isPlainLink(href: string, target?: string): boolean {
  return target === "_blank" || /^[a-z][a-z0-9+.-]*:/i.test(href) || /\.[a-z0-9]+([?#]|$)/i.test(href);
}

/**
 * ปุ่มของระบบ (หน้าตาตาม Figma "Button" node 50:404)
 * - hover / pressed / disabled จัดการด้วย CSS
 * - ส่ง `href` เพื่อแสดงเป็นลิงก์หน้าตาเหมือนปุ่ม (ลิงก์ไฟล์ / นอกเว็บ / target="_blank" ใช้ <a> ธรรมดา ไม่ prefetch)
 * - `type` ตั้งต้นเป็น "button" (ส่ง type="submit" เองเมื่อใช้ส่งฟอร์ม)
 */
export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(props, ref) {
    const {
      variant = "primary",
      size = "md",
      loading = false,
      iconLeft,
      iconRight,
      fullWidth = false,
      className,
      children,
      ...rest
    } = props;

    const classes = cx(
      "focus-ring inline-flex items-center justify-center gap-2 rounded-button text-button",
      "transition-colors select-none disabled:cursor-not-allowed",
      "aria-busy:cursor-progress",
      SIZE_CLASS[size],
      VARIANT_CLASS[variant],
      DISABLED_CLASS[variant],
      fullWidth && "w-full",
      className,
    );

    const content = (
      <>
        {loading ? (
          <Icon name="loader" className="animate-spin" />
        ) : (
          iconLeft && <Icon name={iconLeft} />
        )}
        {children}
        {iconRight && !loading && <Icon name={iconRight} />}
      </>
    );

    if (rest.href !== undefined) {
      const { href, ...anchorRest } = rest as ButtonAsLink;
      if (isPlainLink(href, anchorRest.target)) {
        return (
          <a
            {...anchorRest}
            ref={ref as Ref<HTMLAnchorElement>}
            href={href}
            className={classes}
            aria-busy={loading || undefined}
          >
            {content}
          </a>
        );
      }
      return (
        <Link
          {...anchorRest}
          ref={ref as Ref<HTMLAnchorElement>}
          href={href}
          className={classes}
          aria-busy={loading || undefined}
        >
          {content}
        </Link>
      );
    }

    const { type = "button", disabled, ...buttonRest } = rest as ButtonAsButton;
    return (
      <button
        {...buttonRest}
        ref={ref as Ref<HTMLButtonElement>}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={classes}
      >
        {content}
      </button>
    );
  },
);
