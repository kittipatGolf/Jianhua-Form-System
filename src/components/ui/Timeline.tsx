import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";

export type TimelineState = "done" | "current" | "rejected";

export type TimelineProps = HTMLAttributes<HTMLOListElement>;

/** ลำดับเหตุการณ์ (<ol>) ของ TimelineItem · จุดเชื่อมกันด้วยเส้นแนวตั้ง */
export function Timeline({ className, ...rest }: TimelineProps) {
  return <ol {...rest} className={cx("flex flex-col", className)} />;
}

export type TimelineItemProps = Omit<HTMLAttributes<HTMLLIElement>, "title"> & {
  /** done = จุดเขียว · current = จุดชมพู (ขั้นที่รออยู่) · rejected = จุดแดง */
  state: TimelineState;
  title: ReactNode;
  /** เช่น "3 ธ.ค. 2569 · 14:20 · ผู้ปกครอง" */
  meta?: ReactNode;
  /** หมายเหตุ เช่น เหตุผลที่สลิปไม่ผ่าน */
  note?: ReactNode;
};

const DOT_CLASS: Record<TimelineState, string> = {
  done: "bg-success",
  current: "bg-primary ring-4 ring-primary-subtle",
  rejected: "bg-danger ring-4 ring-danger-bg",
};

const STATE_LABEL: Record<TimelineState, string> = {
  done: "เสร็จแล้ว",
  current: "ขั้นปัจจุบัน",
  rejected: "ไม่ผ่าน",
};

/** 1 เหตุการณ์ใน Timeline (Figma "CMS/TimelineItem") · รายการสุดท้ายไม่มีเส้นต่อ */
export function TimelineItem({ state, title, meta, note, className, ...rest }: TimelineItemProps) {
  return (
    <li
      {...rest}
      aria-current={state === "current" ? "step" : undefined}
      className={cx("group/timeline flex gap-3", className)}
    >
      <span aria-hidden="true" className="flex flex-col items-center">
        <span className={cx("mt-1.5 size-3 shrink-0 rounded-pill", DOT_CLASS[state])} />
        <span className="mt-1 w-px flex-1 bg-border group-last/timeline:hidden" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col pb-5 group-last/timeline:pb-0">
        <span className={cx("text-label", state === "rejected" ? "text-danger" : "text-text")}>
          {title}
          <span className="sr-only"> ({STATE_LABEL[state]})</span>
        </span>
        {meta && <span className="text-caption text-text-muted">{meta}</span>}
        {note && <span className="mt-1 text-caption text-text">{note}</span>}
      </div>
    </li>
  );
}
