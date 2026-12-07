import type { AdminUser, DateRangeFilter, ReviewSlipInput, SlipQueue, SlipQueueFilters } from "@/types/admin";
import { formatPersonName } from "@/lib/name";
import { messages } from "@/lib/validation/messages";
import { readApplications } from "@/mock/db";
import { updateApplication } from "../_mock/applications";
import { USE_MOCK } from "../config";
import { ApiError } from "../errors";

const PAGE_SIZE = 8;
const DAYS_BEFORE_TODAY: Record<DateRangeFilter, number> = { today: 0, "7d": 6, "30d": 29 };

function requireLocalMode() {
  if (!USE_MOCK) throw new ApiError({ code: "SERVER", message: messages.slipApiUnavailable });
}

/** ใช้ใบสมัครใน localStorage ชุดเดียวกับฝั่งผู้ปกครองและตัวนับ CMS */
export async function listSlipQueue({ year, q, level, date, page = 1 }: SlipQueueFilters): Promise<SlipQueue> {
  requireLocalMode();
  const prefix = `JH${year}-`;
  const pending = readApplications().filter((app) => app.status === "slip-pending" && app.no.startsWith(prefix));
  const search = q?.trim().toLowerCase();
  const from = date ? new Date() : null;
  if (from && date) {
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - DAYS_BEFORE_TODAY[date]);
  }
  const matches = pending.filter((app) => {
    const name = app.form.student.name;
    const sentAt = app.slipAt ? new Date(app.slipAt).getTime() : NaN;
    return (
      (!level || app.form.general.gradeLevel === level) &&
      (!from || sentAt >= from.getTime()) &&
      (!search || [app.no, formatPersonName(name)].some((value) => value.toLowerCase().includes(search)))
    );
  });
  matches.sort((a, b) => (a.slipAt ?? a.createdAt).localeCompare(b.slipAt ?? b.createdAt) || a.no.localeCompare(b.no));
  const current = Math.min(Math.max(1, page), Math.max(1, Math.ceil(matches.length / PAGE_SIZE)));
  const items = matches.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((app) => ({
    id: app.id,
    no: app.no,
    studentName: app.form.student.name,
    gradeLevel: app.form.general.gradeLevel,
    grade: app.form.general.grade,
    slip: app.slip,
    slipAt: app.slipAt,
    guardian: { name: app.form.family.guardian.name, phone: app.form.family.guardian.phone },
  }));
  return { items, total: matches.length, pendingCount: pending.length, page: current, pageSize: PAGE_SIZE };
}

export async function reviewSlip(id: string, input: ReviewSlipInput, reviewer: AdminUser): Promise<void> {
  requireLocalMode();
  const note = input.note.trim();
  const rejected = input.result === "rejected";
  if (rejected && !note) {
    throw new ApiError({ code: "VALIDATION", message: messages.slipRejectReasonRequired });
  }
  updateApplication(id, (app) => {
    if (app.status !== "slip-pending" || app.slip?.id !== input.slipId) {
      throw new ApiError({ code: "VALIDATION", message: messages.slipChanged });
    }
    return {
      ...app,
      status: rejected ? "slip-rejected" : "slip-approved",
      slipReview: {
        result: input.result,
        at: new Date().toISOString(),
        by: reviewer.name,
        reason: rejected ? note : undefined,
        note: !rejected && note ? note : undefined,
      },
    };
  });
}
