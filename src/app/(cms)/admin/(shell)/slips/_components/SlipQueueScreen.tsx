"use client";

import { useEffect, useRef, useState } from "react";
import type { DateRangeFilter, SlipQueue, SlipQueueRow } from "@/types/admin";
import type { GradeLevel, SlipReview } from "@/types/application";
import { adminApplicationHref } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { formatThaiDateTime } from "@/lib/date-th";
import { formatMask } from "@/lib/mask";
import { formatPersonName } from "@/lib/name";
import { messages } from "@/lib/validation/messages";
import { errorMessage, listSlipQueue, reviewSlip } from "@/api";
import {
  Alert, Button, Card, DataTable, DetailList, DetailRow, EmptyState, FilterBar, Icon, Input, Modal,
  Pagination, StatusBadge, useToast, type DataTableColumn,
} from "@/components/ui";
import { Field } from "@/components/form";
import { CmsPageHeading } from "@/components/layouts";
import { formatGradeFull } from "@/app/_components/application/grade";
import { useFormOptions } from "@/app/_components/application/useFormOptions";
import { useCms } from "../../../_components/CmsProvider";
import { DATE_RANGES } from "../../../_lib/application-filters";

const { admission, payment, cms } = content;
const { pages, slipQueue: text, applications } = cms;
// CMS/StatusBadge ใน A05 ใช้ label 14 px และระยะรอบจุดตาม Figma
const pendingBadgeClass = "gap-1.5! py-0.75! pe-2.5!";
const columns: DataTableColumn<SlipQueueRow>[] = [
  {
    key: "no", header: applications.columns.no, width: "w-42", variant: "link",
    href: (row) => adminApplicationHref(row.id, "payment"),
    render: (row) => <span className="whitespace-nowrap tabular-nums">{row.no}</span>,
  },
  { key: "name", header: applications.columns.name, variant: "strong", render: (row) => formatPersonName(row.studentName) },
  { key: "grade", header: applications.columns.grade, width: "w-48", render: formatGradeFull },
  {
    key: "sentAt", header: text.sentAt, width: "w-48", variant: "muted",
    render: (row) => <span className="whitespace-nowrap tabular-nums">{row.slipAt ? formatThaiDateTime(row.slipAt) : "—"}</span>,
  },
  {
    key: "status", header: applications.columns.status, width: "w-36.5",
    render: () => <StatusBadge status="slip-pending" className={pendingBadgeClass} />,
  },
];

type QueueState = { key: string; year: number } & ({ data: SlipQueue } | { error: string });

export function SlipQueueScreen() {
  const { user, year, refreshCounts } = useCms();
  const toast = useToast();
  const options = useFormOptions();
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<GradeLevel | "">("");
  const [date, setDate] = useState<DateRangeFilter | "">("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<QueueState>();
  const [selected, setSelected] = useState<SlipQueueRow>();
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [saving, setSaving] = useState<SlipReview["result"]>();
  const noteInput = useRef<HTMLInputElement>(null);
  const q = search.trim();
  const key = JSON.stringify([year, q, level, date, page, version]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    listSlipQueue({ year, q, level: level || undefined, date: date || undefined, page }).then(
      (data) => !cancelled && setState({ key, year, data }),
      (err: unknown) => !cancelled && setState({ key, year, error: errorMessage(err) }),
    );
    return () => { cancelled = true; };
  }, [user, year, q, level, date, page, key]);

  const current = state?.key === key ? state : undefined;
  const queue = current && "data" in current ? current.data : undefined;
  const loadError = current && "error" in current ? current.error : undefined;
  const pendingCount = state?.year === year && "data" in state ? state.data.pendingCount : undefined;
  const filtered = Boolean(q || level || date);

  function clearFilters() {
    setSearch("");
    setLevel("");
    setDate("");
    setPage(1);
  }

  function openReview(row: SlipQueueRow) {
    setNote("");
    setNoteError(false);
    setPreviewFailed(false);
    setSelected(row);
  }

  async function save(result: SlipReview["result"]) {
    if (!selected || !user || saving) return;
    if (result === "rejected" && !note.trim()) {
      setNoteError(true);
      noteInput.current?.focus();
      return;
    }
    setSaving(result);
    try {
      await reviewSlip(selected.id, { result, note, slipId: selected.slip?.id }, user);
      setSelected(undefined);
      toast.show({
        type: "success",
        message: result === "approved" ? text.approved(selected.no) : text.rejected(selected.no),
      });
    } catch (err) {
      toast.show({ type: "error", message: errorMessage(err) });
    } finally {
      setSaving(undefined);
      setVersion((value) => value + 1);
      refreshCounts();
    }
  }

  const slip = selected?.slip;
  const guardian = selected?.guardian;
  const imageSlip = slip?.mime.startsWith("image/");

  return (
    <>
      <CmsPageHeading
        title={pages.slips.title}
        description={pendingCount === undefined ? pages.slips.description : text.description(pendingCount)}
      />
      <FilterBar
        search={{
          value: search,
          onChange: (value) => { setSearch(value); setPage(1); },
          placeholder: text.search,
          label: text.search,
        }}
        filters={[
          {
            key: "level", value: level, label: applications.levelLabel, allLabel: applications.allLevels,
            options: (options?.gradeLevels ?? []).map(({ value, label }) => ({ value, label })),
          },
          { key: "status", value: "", label: applications.statusLabel, allLabel: text.pendingFilter, options: [] },
          {
            key: "date", value: date, label: text.sentAt, allLabel: text.allDates,
            options: DATE_RANGES.map((value) => ({ value, label: applications.dateOptions[value] })),
          },
        ]}
        onFilterChange={(filter, value) => {
          if (filter === "level") setLevel(value as GradeLevel | "");
          if (filter === "date") setDate(value as DateRangeFilter | "");
          if (filter !== "status") setPage(1);
        }}
      />

      {loadError && <Alert type="error">{loadError}</Alert>}

      <Card>
        <DataTable
          className="[&_tbody_td:last-child]:py-0"
          caption={pages.slips.title}
          columns={[
            ...columns,
            {
              key: "check", srHeader: text.check, width: "w-35", align: "end",
              render: (row) => (
                <Button
                  variant="secondary"
                  className="whitespace-nowrap"
                  aria-label={`${text.check} ${row.no}`}
                  onClick={() => openReview(row)}
                >
                  {text.check}
                </Button>
              ),
            },
          ]}
          rowKey={(row) => row.id}
          rows={queue?.items ?? []}
          loading={current === undefined}
          loadingRows={8}
          empty={queue && (
            filtered ? (
              <EmptyState
                icon="search"
                title={applications.empty.title}
                action={{ label: applications.empty.action, onClick: clearFilters }}
              />
            ) : (
              <EmptyState title={text.empty} />
            )
          )}
        />
        {queue && queue.total > 0 && (
          <Pagination
            className="border-t border-border"
            page={queue.page}
            pageSize={queue.pageSize}
            total={queue.total}
            onPageChange={setPage}
          />
        )}
      </Card>

      {selected && (
        <Modal
          open
          title={
            <span className="flex flex-wrap items-center gap-3">
              <span>{selected.no} · {formatPersonName(selected.studentName)}</span>
              <StatusBadge status="slip-pending" className={pendingBadgeClass} />
            </span>
          }
          size="lg"
          layout="divided"
          className="md:max-w-200"
          onClose={() => { if (!saving) setSelected(undefined); }}
          disableBackdropClose={Boolean(saving)}
          hideCloseButton={Boolean(saving)}
        >
          <div className="grid items-start gap-6 md:grid-cols-[var(--size-slip-preview)_minmax(0,1fr)]">
            <div className="flex aspect-slip w-full max-w-slip-preview flex-col items-center justify-center gap-2 overflow-hidden border border-border bg-surface-muted">
              {slip && imageSlip && !previewFailed ? (
                <Button
                  href={slip.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="ghost"
                  className="size-full flex-col p-2!"
                  aria-label={text.preview}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- รูปสลิปใน localStorage อ้างถึง object URL */}
                  <img
                    src={slip.url}
                    alt={slip.name}
                    className="min-h-0 w-full flex-1 object-contain"
                    onError={() => setPreviewFailed(true)}
                  />
                  <span className="text-caption text-text-muted">{text.preview}</span>
                </Button>
              ) : (
                <>
                  <Icon name="image" />
                  {slip && !imageSlip ? (
                    <Button href={slip.url} target="_blank" rel="noopener noreferrer" variant="link">
                      {text.viewFile}
                    </Button>
                  ) : (
                    <span className="text-center text-caption text-text-muted">{text.missingPreview}</span>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-col gap-4">
              <DetailList className="px-0! md:[&_dt]:w-50">
                <DetailRow label={text.amount} value={admission.fee} />
                <DetailRow label={text.account} value={`${payment.accountName} · ${payment.accountNo}`} />
                <DetailRow label={text.attachedAt} value={selected.slipAt && formatThaiDateTime(selected.slipAt)} />
                <DetailRow
                  className="last:border-b!"
                  label={text.guardian}
                  value={guardian && [formatPersonName(guardian.name), formatMask(guardian.phone, "phone")].filter(Boolean).join(" · ")}
                />
              </DetailList>
              <Field
                label={text.note}
                required={noteError ? true : "optional"}
                error={noteError ? messages.slipRejectReasonRequired : undefined}
              >
                {(props) => (
                  <Input
                    {...props}
                    ref={noteInput}
                    value={note}
                    readOnly={Boolean(saving)}
                    placeholder={noteError ? undefined : text.notePlaceholder}
                    className={noteError ? "border-strong focus-visible:border-danger!" : undefined}
                    onChange={(event) => {
                      setNote(event.target.value);
                      if (event.target.value.trim()) setNoteError(false);
                    }}
                  />
                )}
              </Field>
              <Alert type="info" className="[--color-info-bg:var(--color-surface-muted)] [--color-info:var(--color-inverse)]">
                {text.notification}
              </Alert>
              <div className="flex flex-wrap justify-end gap-3">
                <Button
                  variant="secondary"
                  iconLeft="x-circle"
                  loading={saving === "rejected"}
                  disabled={saving === "approved"}
                  onClick={() => void save("rejected")}
                >
                  {text.reject}
                </Button>
                <Button
                  iconLeft="check"
                  loading={saving === "approved"}
                  disabled={saving === "rejected"}
                  onClick={() => void save("approved")}
                >
                  {text.approve}
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
