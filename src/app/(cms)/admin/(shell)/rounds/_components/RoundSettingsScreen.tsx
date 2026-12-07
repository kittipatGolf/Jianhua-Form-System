"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import type { AdminRound, RoundOptionGroup, RoundSettings } from "@/types/round";
import { ADMIN_ROUTES, adminRoundFormHref, adminRoundHref } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { formatThaiDate, isValidParts, isoToParts, partsToISO, THAI_MONTHS, toCE } from "@/lib/date-th";
import { messages } from "@/lib/validation/messages";
import { errorMessage, getAdminRound, isApiError, saveAdminRound } from "@/api";
import { Alert, Button, Card, Checkbox, DetailList, DetailRow, ErrorText, Input, Modal, Select, Skeleton, STATUS_META, Switch, Tabs, useToast } from "@/components/ui";
import { DocChecklistItem, Field } from "@/components/form";
import { CmsPageHeading } from "@/components/layouts";
import { CmsNotFound } from "../../../_components/CmsNotFound";
import { useCms } from "../../../_components/CmsProvider";
import { RoundOptionEditor } from "./RoundOptionEditor";

const { rounds: text, yearOption } = content.cms;
const groupKeys: RoundOptionGroup[] = ["annualIncomes", "documents", "religions"];
const bankChoices = ["ธนาคารกรุงเทพ", "ธนาคารกรุงไทย", "ธนาคารกรุงศรีอยุธยา", "ธนาคารกสิกรไทย", "ธนาคารไทยพาณิชย์", "ธนาคารออมสิน"];
const OTHER_BANK = "other";

type Load = { year: number } & ({ round: AdminRound } | { error: string; notFound: boolean });
type Draft = Omit<RoundSettings, "year" | "fee"> & { year: string; fee: string };
type Errors = Partial<Record<"year" | "openDate" | "closeDate" | "fee" | "accountNo" | "accountName" | "grades", string>>;

function toDraft(round: AdminRound): Draft {
  return {
    ...round,
    year: String(round.year),
    fee: String(round.fee),
    openDate: formatThaiDate(round.openDate),
    closeDate: formatThaiDate(round.closeDate),
  };
}

/** รับวันที่ที่แสดงในช่อง (พ.ศ.) หรือ ISO ค.ศ. แล้วเก็บเป็น ISO */
function parseDate(input: string): string {
  const value = input.trim();
  const isoParts = isoToParts(value);
  if (isoParts && partsToISO(isoParts) === value) return value;
  const [day, month, year, extra] = value.split(/\s+/);
  const index = THAI_MONTHS.findIndex((name) => name === month);
  if (extra !== undefined || index < 0 || !/^\d{4}$/.test(year ?? "")) return "";
  const parts = { d: Number(day), m: index + 1, y: toCE(Number(year)) };
  return parts.y > 0 && isValidParts(parts) ? partsToISO(parts) : "";
}

export function RoundSettingsScreen() {
  const { year: segment } = useParams<{ year: string }>();
  const { user } = useCms();
  const year = /^\d{4}$/.test(segment) ? Number(segment) : 0;
  const [load, setLoad] = useState<Load>();

  useEffect(() => {
    if (!user || !year) return;
    let cancelled = false;
    getAdminRound(year).then(
      (round) => !cancelled && setLoad({ year, round }),
      (error: unknown) => !cancelled && setLoad({
        year, error: errorMessage(error), notFound: isApiError(error) && error.code === "NOT_FOUND",
      }),
    );
    return () => { cancelled = true; };
  }, [user, year]);

  const current = load?.year === year ? load : undefined;
  if (!year || (current && "notFound" in current && current.notFound)) {
    return <CmsNotFound title={messages.roundNotFound} action={{ label: text.back, href: ADMIN_ROUTES.rounds }} />;
  }
  if (!current) return <Skeleton type="card" className="h-96" />;
  if ("error" in current) return <Alert type="error">{current.error}</Alert>;
  return <RoundSettingsForm key={year} initial={current.round} />;
}

function RoundSettingsForm({ initial }: { initial: AdminRound }) {
  const router = useRouter();
  const toast = useToast();
  const { refreshRounds } = useCms();
  const [round, setRound] = useState(initial);
  const [draft, setDraft] = useState<Draft>(() => toDraft(initial));
  const [customBank, setCustomBank] = useState(Boolean(initial.bankName && !bankChoices.includes(initial.bankName)));
  const [errors, setErrors] = useState<Errors>({});
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [optionGroup, setOptionGroup] = useState<RoundOptionGroup>();
  const [preview, setPreview] = useState(false);
  const editable = round.state === "round-draft" && round.applicationCount === 0;
  const readOnly = !editable || saving;

  function set<K extends keyof Draft>(field: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
    if (field in errors) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaveError(undefined);
    const openDate = parseDate(draft.openDate);
    const closeDate = parseDate(draft.closeDate);
    const errors: Errors = {};
    if (editable) {
      if (!/^\d{4}$/.test(draft.year)) errors.year = messages.roundYearInvalid;
      if (!openDate) errors.openDate = messages.roundDateFormat;
      if (!closeDate) errors.closeDate = messages.roundDateFormat;
      else if (openDate && closeDate < openDate) errors.closeDate = messages.roundDateOrder;
      if (!draft.fee.trim() || !Number.isFinite(Number(draft.fee)) || Number(draft.fee) < 0) errors.fee = messages.roundFeeInvalid;
      if (!/^\d+$/.test(draft.accountNo)) errors.accountNo = messages.roundAccountInvalid;
      if (!draft.accountName.trim()) errors.accountName = messages.required;
      if (!draft.openGrades.length) errors.grades = messages.roundGradeRequired;
    }
    setErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setSaving(true);
    try {
      const next = await saveAdminRound(round.year, {
        ...draft, year: Number(draft.year), fee: Number(draft.fee), openDate, closeDate,
      });
      setRound(next);
      setDraft(toDraft(next));
      refreshRounds();
      toast.show({ type: "success", message: text.saved });
      if (next.year !== round.year) router.replace(adminRoundHref(next.year));
    } catch (error) {
      setSaveError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <form className="flex flex-col gap-6" onSubmit={save} noValidate>
        <CmsPageHeading
          title={yearOption(round.year)}
          description={round.state === "round-draft"
            ? text.draftDescription
            : `${STATUS_META[round.state].label} · ${text.locked}`}
          actions={
            <>
              <Button variant="secondary" iconLeft="eye" onClick={() => setPreview(true)}>{text.preview}</Button>
              <Button type="submit" loading={saving}>{text.save}</Button>
            </>
          }
        />
        <Tabs
          className="[&>[role=tab]]:text-label"
          aria-label={text.info}
          value="general"
          onChange={(tab) => { if (tab === "form") router.push(adminRoundFormHref(round.year)); }}
          items={[
            { value: "general", label: text.general, panelId: "round-general" },
            { value: "form", label: text.formTab },
            { value: "conditions", label: text.conditions, disabled: true },
          ]}
        />
        {saveError && <Alert type="error">{saveError}</Alert>}
        <div id="round-general" role="tabpanel" aria-label={text.general} className="flex flex-col gap-6">
          <Card title={text.info} bodyClassName="gap-4 p-5">
            <div className="grid gap-4 md:grid-cols-3">
              <Field label={text.year} required error={errors.year}>
                {(props) => <Input {...props} value={draft.year} readOnly={readOnly} inputMode="numeric" maxLength={4} onChange={(e) => set("year", e.target.value)} />}
              </Field>
              <Field label={text.openDate} required error={errors.openDate}>
                {(props) => <Input {...props} value={draft.openDate} readOnly={readOnly} onChange={(e) => set("openDate", e.target.value)} />}
              </Field>
              <Field label={text.closeDate} required error={errors.closeDate}>
                {(props) => <Input {...props} value={draft.closeDate} readOnly={readOnly} onChange={(e) => set("closeDate", e.target.value)} />}
              </Field>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-label">{text.open}</p>
                <p id="round-open-hint" className="text-caption text-text-muted">{text.openHint}</p>
              </div>
              <Switch
                aria-label={text.open}
                aria-describedby="round-open-hint"
                checked={draft.isOpen}
                disabled={saving}
                onChange={(checked) => set("isOpen", checked)}
              />
            </div>
          </Card>

          <Card title={text.payment} bodyClassName="gap-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Field label={text.fee} required error={errors.fee}>
                {(props) => <Input {...props} inputMode="decimal" readOnly={readOnly} value={draft.fee} onChange={(e) => set("fee", e.target.value)} />}
              </Field>
              <Field label={text.bank} required>
                {(props) => <Select
                  {...props}
                  disabled={readOnly}
                  placeholder={text.selectBank}
                  value={customBank ? OTHER_BANK : draft.bankName}
                  options={[
                    ...bankChoices.map((label) => ({ value: label, label })),
                    { value: OTHER_BANK, label: text.otherBank },
                  ]}
                  onChange={(value) => {
                    setCustomBank(value === OTHER_BANK);
                    set("bankName", value === OTHER_BANK ? "" : value);
                  }}
                />}
              </Field>
              <Field label={text.accountNo} required error={errors.accountNo}>
                {(props) => <Input {...props} inputMode="numeric" readOnly={readOnly} value={draft.accountNo} onChange={(e) => set("accountNo", e.target.value)} />}
              </Field>
              <Field label={text.accountName} required error={errors.accountName}>
                {(props) => <Input {...props} readOnly={readOnly} value={draft.accountName} onChange={(e) => set("accountName", e.target.value)} />}
              </Field>
            </div>
            {customBank && (
              <Field label={text.otherBank} required width="1-2">
                {(props) => <Input {...props} readOnly={readOnly} value={draft.bankName} onChange={(e) => set("bankName", e.target.value)} />}
              </Field>
            )}
            <Field label={text.refund} helper={text.refundHint} className="max-w-none!">
              {(props) => <Input {...props} value={draft.refundNote} readOnly={readOnly} onChange={(e) => set("refundNote", e.target.value)} />}
            </Field>
          </Card>

          <Card title={text.grades} bodyClassName="gap-2 p-5">
            <div className="grid gap-x-4 sm:grid-cols-2 xl:grid-cols-4">
              {round.gradeChoices.map((grade) => (
                <Checkbox
                  key={grade.value}
                  disabled={readOnly}
                  label={grade.label}
                  checked={draft.openGrades.includes(grade.value)}
                  className="[&_label]:text-secondary"
                  onChange={(event) => {
                    const checked = event.target.checked;
                    set("openGrades", checked
                      ? [...draft.openGrades, grade.value]
                      : draft.openGrades.filter((value) => value !== grade.value));
                    setErrors((current) => ({ ...current, grades: undefined }));
                  }}
                />
              ))}
            </div>
            {errors.grades && <ErrorText>{errors.grades}</ErrorText>}
          </Card>

          <Card title={text.options} bodyClassName="px-5">
            <ul>
              {groupKeys.map((group) => {
                const { label, description } = text.optionGroups[group];
                return (
                  <li key={group} className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0">
                    <div>
                      <p className="text-label">{label}</p>
                      <p className="text-caption text-text-muted">{description(draft.options[group].length)}</p>
                    </div>
                    <Button variant="link" disabled={readOnly} onClick={() => setOptionGroup(group)} aria-label={`${text.edit} ${label}`}>
                      {text.edit}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </form>
      {optionGroup && (
        <RoundOptionEditor
          group={optionGroup}
          items={draft.options[optionGroup]}
          onClose={() => setOptionGroup(undefined)}
          onSave={async (items) => {
            const next = await saveAdminRound(round.year, {
              ...round, options: { ...round.options, [optionGroup]: items },
            });
            setRound(next);
            set("options", next.options);
            setOptionGroup(undefined);
            toast.show({ type: "success", message: text.saved });
          }}
        />
      )}
      {preview && (
        <Modal
          open
          layout="divided"
          size="lg"
          title={`${text.preview} · ${yearOption(Number(draft.year) || round.year)}`}
          onClose={() => setPreview(false)}
          footer={<Button variant="secondary" onClick={() => setPreview(false)}>{text.close}</Button>}
        >
          <div className="flex flex-col gap-4">
            <p className="text-secondary text-text-muted">{text.previewHint}</p>
            <Card title={text.grades}>
              <DetailList>
                <DetailRow
                  label={text.grades}
                  value={round.gradeChoices.filter(({ value }) => draft.openGrades.includes(value)).map(({ label }) => label).join(", ")}
                />
                <DetailRow label={text.fee} value={draft.fee} />
              </DetailList>
            </Card>
            <Card title={text.optionGroups.documents.label} bodyClassName="px-5">
              <ul className="py-2">
                {draft.options.documents.map(({ value, label, tag }) => (
                  <DocChecklistItem key={value} title={label} tag={tag ?? "required"} />
                ))}
              </ul>
            </Card>
          </div>
        </Modal>
      )}
    </>
  );
}
