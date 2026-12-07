/** เหตุการณ์ของใบสมัครสำหรับการ์ด "สถานะ" (A04 · TimelineItem) ได้จากสถานะและเวลาที่บันทึกไว้ */
import type { Application } from "@/types/application";
import { content } from "@/lib/content";
import { formatThaiDateTime } from "@/lib/date-th";
import type { TimelineState } from "@/components/ui";

export type TimelineEvent = { key: string; state: TimelineState; title: string; meta?: string; note?: string };

const text = content.cms.applications.detail.timeline;

const by = (at: string | undefined, who: string) => [at && formatThaiDateTime(at), who].filter(Boolean).join(" · ");

export function buildTimeline(a: Application): TimelineEvent[] {
  const events: TimelineEvent[] = [
    { key: "submitted", state: "done", title: text.submitted, meta: by(a.createdAt, text.byGuardian) },
  ];

  if (a.status === "submitted") {
    events.push({ key: "slip", state: "current", title: text.waitingSlip, meta: text.waitingSlipNote });
    return events;
  }

  events.push({ key: "slip", state: "done", title: text.slipAttached, meta: by(a.slipAt, text.byGuardian) });

  if (a.status === "slip-pending") {
    events.push({ key: "review", state: "current", title: text.slipPending, meta: text.slipPendingNote });
    return events;
  }

  const review = a.slipReview;
  if (a.status === "slip-rejected") {
    events.push({
      key: "review",
      state: "rejected",
      title: text.slipRejected,
      meta: review ? by(review.at, review.by) : undefined,
      note: review?.reason,
    });
    return events;
  }

  events.push({ key: "review", state: "done", title: text.slipApproved, meta: review ? by(review.at, review.by) : undefined });

  if (a.status === "slip-approved") {
    events.push({ key: "handover", state: "current", title: text.handoverPending, meta: text.handoverPendingNote });
    return events;
  }

  events.push({
    key: "handover",
    state: "done",
    title: text.handoverDone,
    meta: a.handover ? by(a.handover.at, a.handover.by) : undefined,
  });
  return events;
}
