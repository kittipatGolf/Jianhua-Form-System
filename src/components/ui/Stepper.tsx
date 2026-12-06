import Link from "next/link";
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

export type StepperStep = {
  label: ReactNode;
  /** ลิงก์ของขั้น: ใช้เฉพาะขั้นที่ผ่านแล้ว (กดย้อนกลับไปแก้ได้) */
  href?: string;
};

export type StepperProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** รายการขั้น */
  steps: readonly StepperStep[];
  /**
   * ขั้นปัจจุบัน (เริ่ม 0) · -1 = ยังไม่เริ่ม · เท่ากับจำนวนขั้น = ทำครบทุกขั้นแล้ว
   * ขั้นก่อนหน้า current แสดงเป็น "กรอกแล้ว"
   */
  current: number;
  /** ข้อความบนมือถือตอนยังไม่เริ่ม (current = -1) */
  idleLabel?: ReactNode;
  /** ข้อความบนมือถือตอนครบทุกขั้น (current = จำนวนขั้น) */
  completeLabel?: ReactNode;
};

/**
 * แถบลำดับขั้นของฟอร์ม (Figma "Stepper" node 55:79)
 * - desktop: กล่องเรียงต่อกัน · ขั้นปัจจุบันพื้น primary · ขั้นที่ผ่านแล้ว "ขั้นที่ n · กรอกแล้ว" กดย้อนกลับได้ (ถ้าส่ง href)
 *   · ขั้นที่ยังไม่ถึงกดไม่ได้
 * - มือถือ: "ขั้นที่ n/ทั้งหมด · ชื่อขั้น" + แถบความคืบหน้าแบ่งตามจำนวนขั้น
 */
export function Stepper({
  steps,
  current,
  idleLabel = "ยังไม่เริ่ม",
  completeLabel = "กรอกครบทุกขั้นแล้ว",
  className,
  ...rest
}: StepperProps) {
  const total = steps.length;
  const mobileText =
    current < 0
      ? idleLabel
      : current >= total
        ? completeLabel
        : (
            <>
              ขั้นที่ {current + 1}/{total} · {steps[current].label}
            </>
          );

  return (
    <nav {...rest} className={className}>
      {/* desktop */}
      <ol className="hidden border-y border-l border-border bg-surface md:flex">
        {steps.map((step, i) => {
          const done = i < current;
          const active = i === current;
          const body = (
            <>
              <span className={cx("text-caption", done && "text-primary-text")}>
                ขั้นที่ {i + 1}
                {done && " · กรอกแล้ว"}
              </span>
              <span className={cx("text-label", done && "text-text")}>{step.label}</span>
            </>
          );
          const cellClass = "flex h-full flex-col items-center gap-0.5 px-2 py-3 text-center";
          return (
            <li
              key={i}
              aria-current={active ? "step" : undefined}
              className={cx(
                "flex-1 border-r border-border",
                active && "bg-primary text-text-on-primary",
                !active && !done && "bg-surface text-text-muted",
                done && "bg-surface",
              )}
            >
              {done && step.href ? (
                <Link href={step.href} className={cx(cellClass, "focus-ring hover:bg-primary-subtle")}>
                  {body}
                </Link>
              ) : (
                <div className={cellClass}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>

      {/* มือถือ */}
      <div className="flex flex-col gap-2 md:hidden">
        <p className="text-label text-text">{mobileText}</p>
        <div aria-hidden="true" className="flex h-1.5 gap-1">
          {steps.map((_, i) => (
            <span
              key={i}
              className={cx("flex-1 rounded-pill", i <= current ? "bg-primary" : "bg-surface-muted")}
            />
          ))}
        </div>
      </div>
    </nav>
  );
}
