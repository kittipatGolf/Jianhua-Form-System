import type { CompleteHandoverInput, DateRangeFilter, HandoverQueue, HandoverQueueFilters } from "@/types/admin";
import { awaitsHandover } from "@/lib/admin/handover";
import { formatPersonName } from "@/lib/name";
import { messages } from "@/lib/validation/messages";
import { readApplications } from "@/mock/db";
import { updateApplication } from "../_mock/applications";
import { USE_MOCK } from "../config";
import { ApiError } from "../errors";

const PAGE_SIZE = 8;
const DAYS_BEFORE_TODAY: Record<DateRangeFilter, number> = { today: 0, "7d": 6, "30d": 29 };

function requireLocalMode() {
  if (!USE_MOCK) throw new ApiError({ code: "SERVER", message: messages.handoverApiUnavailable });
}

export async function listHandoverQueue({ year, q, level, date, page = 1 }: HandoverQueueFilters): Promise<HandoverQueue> {
  requireLocalMode();
  const prefix = `JH${year}-`;
  const pending = readApplications().filter(awaitsHandover).filter((app) => app.no.startsWith(prefix));
  const search = q?.trim().toLowerCase();
  const from = date ? new Date() : null;
  if (from && date) {
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - DAYS_BEFORE_TODAY[date]);
  }
  const matches = pending
    .map((app) => ({ app, signedAt: new Date(app.agreementAt ?? `${app.agreement.date}T00:00:00`).getTime() }))
    .filter(({ app, signedAt }) => {
      return (
        (!level || app.form.general.gradeLevel === level) &&
        (!from || signedAt >= from.getTime()) &&
        (!search || [app.no, formatPersonName(app.form.student.name)].some((value) => value.toLowerCase().includes(search)))
      );
    });
  matches.sort((a, b) => b.signedAt - a.signedAt || b.app.no.localeCompare(a.app.no));
  const current = Math.min(Math.max(1, page), Math.max(1, Math.ceil(matches.length / PAGE_SIZE)));
  const items = matches.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map(({ app }) => ({
    id: app.id,
    no: app.no,
    studentName: app.form.student.name,
    gradeLevel: app.form.general.gradeLevel,
    grade: app.form.general.grade,
    agreement: app.agreement,
    agreementAt: app.agreementAt,
    guardian: {
      relation: app.form.family.guardian.relation,
      relationOther: app.form.family.guardian.relationOther,
    },
  }));
  return { items, total: matches.length, pendingCount: pending.length, page: current, pageSize: PAGE_SIZE };
}

export async function completeHandover(id: string, { receiverName, signature }: CompleteHandoverInput): Promise<void> {
  requireLocalMode();
  const by = receiverName.trim();
  if (!by) throw new ApiError({ code: "VALIDATION", message: messages.required });
  if (signature?.mode !== "draw" || !/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(signature.dataUrl)) {
    throw new ApiError({ code: "VALIDATION", message: messages.signatureRequired });
  }
  updateApplication(id, (app) => {
    if (!awaitsHandover(app)) throw new ApiError({ code: "VALIDATION", message: messages.handoverChanged });
    return { ...app, status: "handover-done", handover: { by, at: new Date().toISOString(), signature } };
  });
}
