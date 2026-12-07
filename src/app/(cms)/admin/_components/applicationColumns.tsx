import type { ApplicationRow } from "@/types/admin";
import { adminApplicationHref } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { formatThaiDateTime } from "@/lib/date-th";
import { formatPersonName } from "@/lib/name";
import { IconButton, StatusBadge, type DataTableColumn } from "@/components/ui";
import { formatGradeFull } from "@/app/_components/application/grade";

const { columns, view } = content.cms.applications;

/** คอลัมน์ตารางใบสมัคร (A02 ใบสมัครล่าสุด · A03) · withView = คอลัมน์ปุ่มดูท้ายแถว (A03) */
export function applicationColumns({ withView = false } = {}): DataTableColumn<ApplicationRow>[] {
  const list: DataTableColumn<ApplicationRow>[] = [
    {
      key: "no",
      header: columns.no,
      width: "w-42",
      variant: "link",
      href: (row) => adminApplicationHref(row.id),
      render: (row) => <span className="whitespace-nowrap tabular-nums">{row.no}</span>,
    },
    { key: "name", header: columns.name, variant: "strong", render: (row) => formatPersonName(row.studentName) },
    { key: "grade", header: columns.grade, width: "w-45", render: (row) => formatGradeFull(row) },
    {
      key: "date",
      header: columns.date,
      width: "w-48",
      variant: "muted",
      render: (row) => <span className="whitespace-nowrap tabular-nums">{formatThaiDateTime(row.createdAt)}</span>,
    },
    { key: "status", header: columns.status, width: "w-44", render: (row) => <StatusBadge status={row.status} /> },
  ];
  if (withView) {
    list.push({
      key: "view",
      srHeader: "ดู",
      width: "w-17",
      align: "end",
      render: (row) => <IconButton icon="eye" label={view(row.no)} href={adminApplicationHref(row.id)} />,
    });
  }
  return list;
}
