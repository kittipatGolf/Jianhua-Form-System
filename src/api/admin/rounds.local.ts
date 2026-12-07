import type { AdminRound, AdminRoundRow, AdmissionRound, RoundFormState, RoundSettings, RoundState } from "@/types/round";
import type { FormDefinition, FormVersion, RoundForms } from "@/types/form-editor";
import { baseAdmissionForm } from "@/lib/admin/form-blueprint";
import { content } from "@/lib/content";
import { daysInMonth, isoToParts, partsToISO } from "@/lib/date-th";
import { storageGet, storageSet } from "@/lib/storage/safe-storage";
import { messages } from "@/lib/validation/messages";
import { formOptions } from "@/mock/data/options";
import { rounds } from "@/mock/data/rounds";
import { readApplications } from "@/mock/db";
import { USE_MOCK } from "../config";
import { ApiError } from "../errors";

const STORAGE_KEY = "jianhua:local:admission-rounds";
type StoredRound = RoundSettings & {
  pdfUrl: string;
  state: RoundState;
  formState: Exclude<RoundFormState, "form-locked">;
  forms?: RoundForms;
};

const gradeChoices = formOptions.gradeLevels.flatMap((level) =>
  level.grades.length ? level.grades.map(({ value, label }) => ({
    value: `${level.value}:${value}`,
    label: `${level.label}${level.value === "kindergarten" ? " " : "ปีที่ "}${label.split(".").pop()}`,
  })) : [{ value: level.value, label: level.label }],
);

function defaults(): StoredRound[] {
  return rounds.map((round) => ({
    ...round,
    state: round.isOpen ? "round-open" : "round-closed",
    formState: "form-published",
    fee: Number.parseInt(content.admission.fee, 10),
    bankName: content.payment.bankName.startsWith("TODO:") ? "" : content.payment.bankName,
    accountNo: content.payment.accountNo,
    accountName: content.payment.accountName,
    refundNote: content.apply.payment.refundNote,
    openGrades: gradeChoices.map(({ value }) => value),
    options: {
      annualIncomes: structuredClone(formOptions.annualIncomes),
      documents: content.apply.prepare.documents.map(({ title, tag }, i) => ({
        value: String(i + 1), label: title, tag,
      })),
      religions: structuredClone(formOptions.religions),
    },
  }));
}

function read(): StoredRound[] {
  const raw = storageGet("local", STORAGE_KEY);
  if (raw) {
    try {
      const value: unknown = JSON.parse(raw);
      if (Array.isArray(value) && value.length && value.every((round) => round?.options && Number.isInteger(round.year))) {
        return value as StoredRound[];
      }
    } catch {
      // ใช้รอบเดิมของโปรเจกต์เมื่อข้อมูลที่อ่านไม่ใช่ JSON
    }
  }
  return defaults();
}

function write(list: StoredRound[]) {
  if (!storageSet("local", STORAGE_KEY, JSON.stringify(list))) {
    throw new ApiError({ code: "STORAGE", message: messages.apiStorageUnavailable });
  }
}

function requireLocalMode() {
  if (!USE_MOCK) throw new ApiError({ code: "SERVER", message: messages.roundsApiUnavailable });
}

const invalid = (message: string) => new ApiError({ code: "VALIDATION", message });
const byYear = (a: StoredRound, b: StoredRound) => b.year - a.year;

/** ใช้โดย TopBar, หน้าแรก และการส่งใบสมัครในโหมด local ที่มีอยู่แล้ว */
export function readLocalRounds(): AdmissionRound[] {
  return read().sort(byYear).map(({ year, isOpen, openDate, closeDate, pdfUrl, state }) => ({
    year, isOpen, openDate, closeDate, pdfUrl, state,
  }));
}

function applicationCounts(): Map<number, number> {
  const counts = new Map<number, number>();
  for (const app of readApplications()) {
    const year = Number(/^JH(\d{4})-/.exec(app.no)?.[1]);
    if (Number.isInteger(year)) counts.set(year, (counts.get(year) ?? 0) + 1);
  }
  return counts;
}

const formState = (round: StoredRound, count: number): RoundFormState =>
  count > 0 ? "form-locked" : round.formState;

export async function listAdminRounds(): Promise<AdminRoundRow[]> {
  requireLocalMode();
  const counts = applicationCounts();
  return read().sort(byYear).map((round) => {
    const { year, openDate, closeDate, state } = round;
    const applicationCount = counts.get(year) ?? 0;
    return { year, openDate, closeDate, state, applicationCount, formState: formState(round, applicationCount) };
  });
}

function findRound(list: StoredRound[], year: number): StoredRound {
  const found = list.find((round) => round.year === year);
  if (!found) throw new ApiError({ code: "NOT_FOUND", message: messages.roundNotFound });
  return found;
}

function toAdmin(round: StoredRound, applicationCount: number): AdminRound {
  return { ...round, formState: formState(round, applicationCount), applicationCount, gradeChoices };
}

export async function getAdminRound(year: number): Promise<AdminRound> {
  requireLocalMode();
  return toAdmin(findRound(read(), year), applicationCounts().get(year) ?? 0);
}

function nextYearDate(date: string) {
  const parts = isoToParts(date);
  if (!parts) return "";
  const y = parts.y + 1;
  return partsToISO({ ...parts, y, d: Math.min(parts.d, daysInMonth(parts.m, y)) });
}

export async function createAdminRound(): Promise<number> {
  requireLocalMode();
  const list = read().sort(byYear);
  const latest = list[0];
  const year = latest.year + 1;
  if (year > 9999) throw invalid(messages.roundYearInvalid);
  const next: StoredRound = {
    ...latest,
    year,
    openDate: nextYearDate(latest.openDate),
    closeDate: nextYearDate(latest.closeDate),
    isOpen: false,
    state: "round-draft",
    formState: "form-draft",
    pdfUrl: "",
    forms: { draft: { number: 1, definition: structuredClone(currentForm(latest).definition) }, published: [] },
  };
  write([...list, next]);
  return year;
}

function formsOf(round: StoredRound): RoundForms {
  if (round.forms) return round.forms;
  const initial = { number: 1, definition: baseAdmissionForm() };
  return round.formState === "form-draft" ? { draft: initial, published: [] } : { published: [initial] };
}

function currentForm(round: StoredRound): FormVersion {
  const forms = formsOf(round);
  return forms.draft ?? forms.published[forms.published.length - 1];
}

export async function getAdminForm(year: number) {
  requireLocalMode();
  const round = findRound(read(), year);
  const count = applicationCounts().get(year) ?? 0;
  return { round: toAdmin(round, count), forms: formsOf(round) };
}

export async function createAdminFormVersion(year: number): Promise<FormVersion> {
  requireLocalMode();
  const list = read();
  const round = findRound(list, year);
  const forms = formsOf(round);
  if (forms.draft) return forms.draft;
  const previous = currentForm(round);
  const draft = { number: previous.number + 1, definition: structuredClone(previous.definition), updatedAt: new Date().toISOString() };
  write(list.map((item) => item.year === year ? { ...round, forms: { ...forms, draft } } : item));
  return draft;
}

function validateDefinition(definition: FormDefinition, previous: FormDefinition, publish: boolean) {
  const fieldMap = new Map(definition.steps.flatMap((step) => step.fields.map((field) => [field.id, field] as const)));
  const seen = new Set<string>();
  for (const step of definition.steps) {
    if (seen.has(step.id) || (publish && (!step.label.trim() || !step.fields.length))) throw invalid(messages.formInvalid);
    seen.add(step.id);
    for (const field of step.fields) {
      if (seen.has(field.id) || (publish && !field.label.trim())) throw invalid(messages.formInvalid);
      if (publish && !field.core && ["dropdown", "radio", "checkbox"].includes(field.type) && !field.options?.length) {
        throw invalid(messages.formChoicesRequired);
      }
      for (const rule of field.rules) {
        if (rule.sourceId === field.id || !fieldMap.has(rule.sourceId) || !rule.value.trim()) throw invalid(messages.formInvalid);
      }
      seen.add(field.id);
    }
  }
  for (const step of previous.steps) {
    for (const old of step.fields.filter((field) => field.core)) {
      const field = definition.steps.find((item) => item.id === step.id)?.fields.find((item) => item.id === old.id);
      if (!field || !field.core || field.type !== old.type || field.required !== old.required ||
          JSON.stringify(field.rules) !== JSON.stringify(old.rules) || JSON.stringify(field.options) !== JSON.stringify(old.options)) {
        throw invalid(messages.formCoreLocked);
      }
    }
  }
  // เงื่อนไขที่อ้างย้อนกันจะไม่มีลำดับประมวลผลที่ชัดเจน
  function visit(id: string, ancestors: Set<string>): void {
    if (ancestors.has(id)) throw invalid(messages.formRuleCycle);
    const next = new Set(ancestors).add(id);
    for (const rule of fieldMap.get(id)?.rules ?? []) visit(rule.sourceId, next);
  }
  for (const id of fieldMap.keys()) visit(id, new Set());
}

export async function saveAdminForm(year: number, number: number, definition: FormDefinition, publish = false): Promise<FormVersion> {
  requireLocalMode();
  const list = read();
  const round = findRound(list, year);
  const forms = formsOf(round);
  if (forms.draft?.number !== number) throw invalid(messages.formDraftChanged);
  validateDefinition(definition, forms.draft.definition, publish);
  const at = new Date().toISOString();
  const version: FormVersion = { number, updatedAt: at, definition: structuredClone(definition), ...(publish && { publishedAt: at }) };
  const next: StoredRound = {
    ...round,
    formState: publish ? "form-published" : round.formState,
    forms: publish ? { published: [...forms.published, version] } : { ...forms, draft: version },
  };
  write(list.map((item) => item.year === year ? next : item));
  return version;
}

export async function saveAdminRound(originalYear: number, settings: RoundSettings): Promise<AdminRound> {
  requireLocalMode();
  const list = read();
  const round = findRound(list, originalYear);
  const count = applicationCounts().get(originalYear) ?? 0;
  const canEdit = round.state === "round-draft" && count === 0;
  if (settings.isOpen && !round.isOpen) {
    if (round.formState === "form-draft") throw invalid(messages.roundPublishFirst);
    if (round.year !== content.admission.academicYearBE) throw invalid(messages.roundPublicYearMismatch);
  }
  const state: RoundState = settings.isOpen ? "round-open" : round.state === "round-draft" ? "round-draft" : "round-closed";
  const next: StoredRound = { ...round, isOpen: settings.isOpen, state };
  if (canEdit) {
    const { year, openDate, closeDate, fee, bankName, accountNo, accountName, refundNote, openGrades, options } = settings;
    if (!Number.isInteger(year) || year < 1000 || year > 9999) throw invalid(messages.roundYearInvalid);
    if (year !== originalYear && list.some((item) => item.year === year)) throw invalid(messages.roundYearDuplicate);
    if (!isoToParts(openDate) || !isoToParts(closeDate) || closeDate < openDate) throw invalid(messages.roundDateOrder);
    if (!Number.isFinite(fee) || fee < 0) throw invalid(messages.roundFeeInvalid);
    if (!/^\d+$/.test(accountNo)) throw invalid(messages.roundAccountInvalid);
    if (!accountName.trim()) throw invalid(messages.required);
    if (!openGrades.length || openGrades.some((value) => !gradeChoices.some((grade) => grade.value === value))) {
      throw invalid(messages.roundGradeRequired);
    }
    Object.assign(next, {
      year, openDate, closeDate, fee, bankName: bankName.trim(), accountNo, accountName: accountName.trim(),
      refundNote: refundNote.trim(), openGrades: [...new Set(openGrades)], options: structuredClone(options),
    });
  }
  write(list.map((item) => item.year === originalYear ? next : item));
  return toAdmin(next, count);
}
