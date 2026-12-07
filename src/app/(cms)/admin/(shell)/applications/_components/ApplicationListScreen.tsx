"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { ApplicationList, ApplicationRow } from "@/types/admin";
import { adminApplicationHref } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { downloadCsv, toCsv } from "@/lib/csv";
import { formatThaiDateTime } from "@/lib/date-th";
import { formatPersonName } from "@/lib/name";
import { messages } from "@/lib/validation/messages";
import { errorMessage, exportApplications, listApplications } from "@/api";
import {
  Alert,
  Button,
  Card,
  DataTable,
  EmptyState,
  FilterBar,
  Pagination,
  STATUS_META,
  useToast,
} from "@/components/ui";
import { CmsPageHeading } from "@/components/layouts";
import { formatGradeFull } from "@/app/_components/application/grade";
import { useFormOptions } from "@/app/_components/application/useFormOptions";
import { applicationColumns } from "../../../_components/applicationColumns";
import { useCms } from "../../../_components/CmsProvider";
import {
  APPLICATION_STATUSES,
  DATE_RANGES,
  hasActiveFilters,
  listHref,
  parseListQuery,
  toFilters,
  type ListQuery,
} from "../../../_lib/application-filters";

const { pages } = content.cms;
const text = content.cms.applications;
const COLUMNS = applicationColumns({ withView: true });
/** หน่วงการค้นหาหลังหยุดพิมพ์ (ms) */
const SEARCH_DELAY = 300;

/** ผลของคำขอไหน (key = ปี + ตัวกรอง) · key ไม่ตรงกับตัวกรองปัจจุบัน = กำลังโหลด */
type ListState =
  | { status: "loading" }
  | { status: "ok"; key: string; list: ApplicationList }
  | { status: "error"; key: string; message: string };

/**
 * A03 ใบสมัครทั้งหมดของปีที่เลือก: ค้นหา · กรองสถานะ/ระดับชั้น/ช่วงวันที่ · หน้าละ 20 · Export (CSV)
 * ตัวกรองและหน้าอยู่ใน URL: เปิดใบสมัครแล้วกด Back กลับมาที่เดิม
 */
export function ApplicationListScreen() {
  const { year } = useCms();
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const options = useFormOptions();

  const query = useMemo(() => parseListQuery(new URLSearchParams(searchParams.toString())), [searchParams]);
  const filters = useMemo(() => toFilters(year, query), [year, query]);
  const requestKey = JSON.stringify(filters);

  const [state, setState] = useState<ListState>({ status: "loading" });
  const [yearTotal, setYearTotal] = useState<{ year: number; total: number } | null>(null);
  const [exporting, setExporting] = useState(false);

  // ช่องค้นหา: พิมพ์แล้วรอ SEARCH_DELAY ก่อนเปลี่ยน URL · URL เปลี่ยนเอง (Back / ล้างตัวกรอง) → ช่องตาม
  const [searchInput, setSearchInput] = useState(query.q);
  const [syncedQ, setSyncedQ] = useState(query.q);
  if (syncedQ !== query.q) {
    setSyncedQ(query.q);
    setSearchInput(query.q);
  }

  const navigate = (next: Partial<ListQuery>) => {
    router.replace(listHref({ ...query, page: 1, ...next }), { scroll: false });
  };

  useEffect(() => {
    if (searchInput.trim() === query.q.trim()) return;
    const timer = setTimeout(() => {
      router.replace(listHref({ ...query, q: searchInput, page: 1 }), { scroll: false });
    }, SEARCH_DELAY);
    return () => clearTimeout(timer);
  }, [searchInput, query, router]);

  useEffect(() => {
    let cancelled = false;
    listApplications(filters).then(
      (list) => !cancelled && setState({ status: "ok", key: requestKey, list }),
      (err: unknown) => !cancelled && setState({ status: "error", key: requestKey, message: errorMessage(err) }),
    );
    return () => {
      cancelled = true;
    };
  }, [filters, requestKey]);

  // จำนวนใบสมัครทั้งปี (ไม่ขึ้นกับตัวกรอง) สำหรับคำอธิบายใต้หัวเรื่อง
  useEffect(() => {
    let cancelled = false;
    listApplications({ year, page: 1, pageSize: 1 }).then(
      (list) => !cancelled && setYearTotal({ year, total: list.total }),
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [year]);

  const current = state.status !== "loading" && state.key === requestKey ? state : null;
  const list = current?.status === "ok" ? current.list : null;
  const filtered = hasActiveFilters(query);

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const rows = await exportApplications({ ...filters, page: undefined });
      downloadCsv(text.exportFileName(year), toCsv([CSV_HEADER, ...rows.map(toCsvRow)]));
    } catch {
      toast.show({ type: "error", message: messages.exportFailed });
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <CmsPageHeading
        title={pages.applications.title}
        description={text.description(year, yearTotal?.year === year ? yearTotal.total : undefined)}
        actions={
          <Button variant="secondary" iconLeft="download" loading={exporting} onClick={handleExport}>
            {text.export}
          </Button>
        }
      />

      <FilterBar
        search={{
          value: searchInput,
          onChange: setSearchInput,
          placeholder: text.searchPlaceholder,
          label: text.searchLabel,
        }}
        filters={[
          {
            key: "level",
            label: text.levelLabel,
            allLabel: text.allLevels,
            options: (options?.gradeLevels ?? []).map((o) => ({ value: o.value, label: o.label })),
            value: query.level,
          },
          {
            key: "status",
            label: text.statusLabel,
            allLabel: text.allStatuses,
            options: APPLICATION_STATUSES.map((s) => ({ value: s, label: STATUS_META[s].label })),
            value: query.status,
          },
          {
            key: "date",
            label: text.dateLabel,
            allLabel: text.allDates,
            options: DATE_RANGES.map((d) => ({ value: d, label: text.dateOptions[d] })),
            value: query.date,
          },
        ]}
        onFilterChange={(key, value) => navigate({ [key]: value })}
      />

      {current?.status === "error" && <Alert type="error">{current.message}</Alert>}

      <Card>
        <DataTable
          caption={pages.applications.title}
          columns={COLUMNS}
          rows={list?.items ?? []}
          rowKey={(row) => row.id}
          onRowClick={(row) => router.push(adminApplicationHref(row.id))}
          loading={current === null}
          loadingRows={8}
          empty={
            list &&
            (filtered ? (
              <EmptyState
                icon="search"
                title={text.empty.title}
                text={text.empty.text}
                action={{ label: text.empty.action, onClick: () => router.replace(listHref({}), { scroll: false }) }}
              />
            ) : (
              <EmptyState title={text.emptyYear.title} text={text.emptyYear.text} />
            ))
          }
        />
        {list && list.total > 0 && (
          <Pagination
            className="border-t border-border"
            page={list.page}
            pageSize={list.pageSize}
            total={list.total}
            onPageChange={(page) => router.push(listHref({ ...query, page }), { scroll: false })}
          />
        )}
      </Card>
    </>
  );
}

/* ---------- ไฟล์ดาวน์โหลด ---------- */

const CSV_HEADER = [
  text.columns.no,
  text.columns.name,
  text.columns.idCard,
  text.columns.grade,
  text.columns.date,
  text.columns.status,
];

function toCsvRow(row: ApplicationRow): string[] {
  return [
    row.no,
    formatPersonName(row.studentName),
    // ใส่ ="..." ให้ Excel แสดงเลข 13 หลักครบ (ไม่แปลงเป็นเลขยกกำลัง)
    row.idCard ? `="${row.idCard}"` : "",
    formatGradeFull(row),
    formatThaiDateTime(row.createdAt),
    STATUS_META[row.status].label,
  ];
}
