"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { DateRangeFilter, HandoverQueue, HandoverQueueRow } from "@/types/admin";
import type { GradeLevel, SignatureValue } from "@/types/application";
import { adminApplicationHref } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { formatThaiDate, formatThaiDateTime } from "@/lib/date-th";
import { formatPersonName } from "@/lib/name";
import { messages } from "@/lib/validation/messages";
import { completeHandover, errorMessage, listHandoverQueue } from "@/api";
import {
  Alert, Button, Card, DataTable, DetailList, DetailRow, EmptyState, FilterBar, Input, Modal,
  Pagination, StatusBadge, useToast, type DataTableColumn,
} from "@/components/ui";
import { Field, SignatureField } from "@/components/form";
import { CmsPageHeading } from "@/components/layouts";
import { formatGradeFull } from "@/app/_components/application/grade";
import { withOther } from "@/app/_components/application/summary";
import { useFormOptions } from "@/app/_components/application/useFormOptions";
import { useCms } from "../../../_components/CmsProvider";
import { DATE_RANGES } from "../../../_lib/application-filters";

const { pages, applications, handoverQueue: text } = content.cms;
const approvedBadgeClass = "gap-1.5! py-0.75! pe-2.5!";
const receivedDateFormat = new Intl.DateTimeFormat("th-TH-u-ca-buddhist", {
  dateStyle: "long",
  timeZone: "Asia/Bangkok",
});

const columns: DataTableColumn<HandoverQueueRow>[] = [
  {
    key: "no", header: applications.columns.no, width: "w-42.5", variant: "link",
    href: (row) => adminApplicationHref(row.id, "handover"),
    render: (row) => <span className="whitespace-nowrap tabular-nums">{row.no}</span>,
  },
  { key: "name", header: applications.columns.name, variant: "strong", render: (row) => formatPersonName(row.studentName) },
  { key: "grade", header: applications.columns.grade, width: "w-47.5", render: formatGradeFull },
  {
    key: "signedAt", header: text.signedAt, width: "w-47.5", variant: "muted",
    render: (row) => (
      <span className="whitespace-nowrap tabular-nums">
        {row.agreementAt ? formatThaiDateTime(row.agreementAt) : formatThaiDate(row.agreement.date)}
      </span>
    ),
  },
  {
    key: "status", header: applications.columns.status, width: "w-36.5",
    render: () => <StatusBadge status="slip-approved" className={approvedBadgeClass} />,
  },
];

type QueueState = { key: string; year: number } & ({ data: HandoverQueue } | { error: string });

export function HandoverQueueScreen() {
  const { user, year, refreshCounts } = useCms();
  const toast = useToast();
  const options = useFormOptions();
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<GradeLevel | "">("");
  const [date, setDate] = useState<DateRangeFilter | "">("");
  const [page, setPage] = useState(1);
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<QueueState>();
  const [selected, setSelected] = useState<HandoverQueueRow>();
  const [receiver, setReceiver] = useState("");
  const [receivedDate, setReceivedDate] = useState("");
  const [signature, setSignature] = useState<SignatureValue | null>(null);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string>();
  const receiverInput = useRef<HTMLInputElement>(null);
  const signatureInput = useRef<HTMLElement>(null);
  const formId = useId();
  const q = search.trim();
  const key = JSON.stringify([year, q, level, date, page, version]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    listHandoverQueue({ year, q, level: level || undefined, date: date || undefined, page }).then(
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
  const signatureError = attempted && !signature ? messages.signatureRequired : undefined;

  function clearFilters() {
    setSearch("");
    setLevel("");
    setDate("");
    setPage(1);
  }

  function openHandover(row: HandoverQueueRow) {
    if (!user) return;
    setReceiver(user.name);
    setReceivedDate(receivedDateFormat.format(new Date()));
    setSignature(null);
    setAttempted(false);
    setSaveError(undefined);
    setSelected(row);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !user || saving) return;
    setAttempted(true);
    setSaveError(undefined);
    if (!receiver.trim()) {
      receiverInput.current?.focus();
      return;
    }
    if (signature?.mode !== "draw") {
      signatureInput.current?.focus();
      return;
    }
    setSaving(true);
    try {
      await completeHandover(selected.id, { receiverName: receiver, signature });
      setSelected(undefined);
      toast.show({ type: "success", message: text.saved(selected.no) });
    } catch (err) {
      setSaveError(errorMessage(err));
    } finally {
      setSaving(false);
      setVersion((value) => value + 1);
      refreshCounts();
    }
  }

  const parentSignature = selected?.agreement.signature;

  return (
    <>
      <CmsPageHeading
        title={pages.handover.title}
        description={pendingCount === undefined ? pages.handover.description : text.description(pendingCount)}
      />
      <FilterBar
        search={{
          value: search,
          onChange: (value) => { setSearch(value); setPage(1); },
          placeholder: content.cms.slipQueue.search,
          label: content.cms.slipQueue.search,
          showIcon: false,
        }}
        filters={[
          {
            key: "level", value: level, label: applications.levelLabel, allLabel: applications.allLevels,
            options: (options?.gradeLevels ?? []).map(({ value, label }) => ({ value, label })),
          },
          { key: "status", value: "", label: applications.statusLabel, allLabel: text.pendingFilter, options: [] },
          {
            key: "date", value: date, label: text.signedAt, allLabel: text.allDates,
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
          caption={pages.handover.title}
          columns={[
            ...columns,
            {
              key: "handover", srHeader: pages.handover.title, width: "w-35", align: "end",
              render: (row) => (
                <Button
                  variant="secondary"
                  className="whitespace-nowrap"
                  aria-label={`${pages.handover.title} ${row.no}`}
                  onClick={() => openHandover(row)}
                >
                  {pages.handover.title}
                </Button>
              ),
            },
          ]}
          rowKey={(row) => row.id}
          rows={queue?.items ?? []}
          loading={current === undefined}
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
            showSinglePage
          />
        )}
      </Card>

      {selected && (
        <Modal
          open
          layout="divided"
          size="lg"
          className="md:max-w-240"
          title={
            <span className="flex flex-wrap items-center gap-3">
              <span>{pages.handover.title} · {selected.no} · {formatPersonName(selected.studentName)}</span>
              <StatusBadge status="slip-approved" className={approvedBadgeClass} />
            </span>
          }
          onClose={() => { if (!saving) setSelected(undefined); }}
          disableBackdropClose={saving}
          hideCloseButton={saving}
          footer={
            <Button type="submit" form={formId} iconLeft="check" loading={saving}>
              {text.save}
            </Button>
          }
        >
          <div className="grid items-start gap-8 md:grid-cols-2">
            <section className="flex min-w-0 flex-col gap-3">
              <h3 className="text-label text-text-muted">{text.guardianSection}</h3>
              <DetailList className="px-0!">
                <DetailRow label={text.guardian} value={selected.agreement.guardianName} />
                <DetailRow
                  label={text.relation}
                  value={withOther(selected.guardian.relation, selected.guardian.relationOther, options?.guardianRelations)}
                />
                <DetailRow
                  className="last:border-b!"
                  label={text.agreementDate}
                  value={formatThaiDate(selected.agreement.date)}
                />
              </DetailList>
              <div className="flex flex-col gap-2">
                <p className="text-secondary text-text-muted">{text.guardianSignature}</p>
                <div className="flex h-24 w-full max-w-80 items-center justify-center overflow-hidden border border-border bg-surface-muted p-2">
                  {parentSignature?.mode === "draw" && (
                    // eslint-disable-next-line @next/next/no-img-element -- ลายเซ็นที่วาดเก็บเป็น data URL
                    <img
                      className="h-full w-full object-contain"
                      src={parentSignature.dataUrl}
                      alt={applications.detail.handover.signatureAlt(selected.agreement.guardianName)}
                    />
                  )}
                  {parentSignature?.mode === "typed" && <span className="text-h3 italic">{parentSignature.text}</span>}
                </div>
              </div>
            </section>

            <form id={formId} noValidate onSubmit={save} className="flex min-w-0 flex-col gap-3">
              <h3 className="text-label text-text-muted">{text.staffSection}</h3>
              {saveError && <Alert type="error">{saveError}</Alert>}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  className="gap-2!"
                  label={text.receiver}
                  required
                  error={attempted && !receiver.trim() ? messages.required : undefined}
                >
                  {(props) => (
                    <Input
                      {...props}
                      ref={receiverInput}
                      value={receiver}
                      readOnly={saving}
                      onChange={(event) => setReceiver(event.target.value)}
                    />
                  )}
                </Field>
                <Field className="gap-2!" label={text.receivedDate}>
                  {(props) => <Input {...props} value={receivedDate} readOnly />}
                </Field>
              </div>
              <Field className="gap-2!" label={text.staffSignature} required error={signatureError}>
                {(props) => (
                  <SignatureField
                    {...props}
                    ref={signatureInput}
                    variant="dashed"
                    value={signature}
                    onChange={setSignature}
                    disabled={saving}
                  />
                )}
              </Field>
            </form>
          </div>
        </Modal>
      )}
    </>
  );
}
