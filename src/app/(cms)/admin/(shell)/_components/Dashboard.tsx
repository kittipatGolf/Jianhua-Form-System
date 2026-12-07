"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { AdminDashboard } from "@/types/admin";
import { ADMIN_ROUTES } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { formatThaiDateShort } from "@/lib/date-th";
import { errorMessage, getDashboard } from "@/api";
import { Alert, Button, Card, DataTable, Icon, Skeleton, StatCard, type IconName } from "@/components/ui";
import { CmsPageHeading } from "@/components/layouts";
import { formatGradeFull } from "@/app/_components/application/grade";
import { applicationColumns } from "../../_components/applicationColumns";
import { useCms } from "../../_components/CmsProvider";
import { listHref } from "../../_lib/application-filters";

const { pages, dashboard: text } = content.cms;
const DAY = 86_400_000;
const COLUMNS = applicationColumns();

/** ผลของปีไหน (เปลี่ยนปีแล้วยังไม่ได้ผลใหม่ = กำลังโหลด) */
type State =
  | { status: "loading" }
  | { status: "ok"; year: number; data: AdminDashboard }
  | { status: "error"; year: number; message: string };

/** A02 ภาพรวมของปีการศึกษาที่เลือกใน TopBar: ตัวเลขสรุป · งานที่ต้องทำ · ตามระดับชั้น · ใบสมัครล่าสุด */
export function Dashboard() {
  const { year } = useCms();
  const [state, setState] = useState<State>({ status: "loading" });
  /** เวลาที่โหลด: ใช้คำนวณ "เก่าสุดรอ n วัน" (ไม่เรียก Date.now() ตอน render) */
  const [loadedAt, setLoadedAt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getDashboard(year).then(
      (data) => {
        if (cancelled) return;
        setLoadedAt(Date.now());
        setState({ status: "ok", year, data });
      },
      (err: unknown) => !cancelled && setState({ status: "error", year, message: errorMessage(err) }),
    );
    return () => {
      cancelled = true;
    };
  }, [year]);

  const current = state.status !== "loading" && state.year === year ? state : null;
  const data = current?.status === "ok" ? current.data : null;
  const loading = current === null;
  const round = data?.round;

  return (
    <>
      <CmsPageHeading
        title={pages.home.title}
        description={text.description(
          year,
          round ? formatThaiDateShort(round.openDate) : undefined,
          round ? formatThaiDateShort(round.closeDate) : undefined,
        )}
      />

      {current?.status === "error" && <Alert type="error">{current.message}</Alert>}

      <div className="grid grid-cols-2 gap-6 xl:grid-cols-4">
        <StatCard
          loading={loading}
          label={text.total.label}
          value={data?.total}
          meta={data && text.total.meta(data.newLast7Days)}
        />
        <StatCard
          loading={loading}
          label={text.slipPending.label}
          value={data?.slipPending}
          meta={
            data &&
            (data.oldestSlipPendingAt
              ? text.slipPending.meta(Math.floor((loadedAt - new Date(data.oldestSlipPendingAt).getTime()) / DAY))
              : text.slipPending.none)
          }
        />
        <StatCard loading={loading} label={text.slipRejected.label} value={data?.slipRejected} meta={text.slipRejected.meta} />
        <StatCard
          loading={loading}
          label={text.handoverDone.label}
          value={data?.handoverDone}
          meta={data && text.handoverDone.meta(data.total ? Math.round((data.handoverDone / data.total) * 100) : 0)}
        />
      </div>

      {/* การ์ดสูงตามเนื้อหา (Figma: Hug) ไม่ยืดตามการ์ดข้าง ๆ */}
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card title={text.tasks.title}>
          {loading ? (
            <div className="flex flex-col gap-4 p-5">
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </div>
          ) : (
            data && (
              <ul className="flex flex-col px-5">
                <TaskRow
                  icon="receipt"
                  title={text.tasks.slip.title(data.slipPending)}
                  caption={
                    data.oldestSlipPendingAt
                      ? text.tasks.slip.caption(formatThaiDateShort(data.oldestSlipPendingAt))
                      : text.tasks.slip.none
                  }
                  action={text.tasks.slip.action}
                  href={ADMIN_ROUTES.slips}
                />
                <TaskRow
                  icon="clipboard-check"
                  title={text.tasks.handover.title(data.handoverPending)}
                  caption={text.tasks.handover.caption}
                  action={text.tasks.handover.action}
                  href={ADMIN_ROUTES.handover}
                />
                <TaskRow
                  icon="x-circle"
                  title={text.tasks.rejected.title(data.slipRejected)}
                  caption={text.tasks.rejected.caption}
                  action={text.tasks.rejected.action}
                  href={listHref({ status: "slip-rejected" })}
                />
              </ul>
            )
          )}
        </Card>

        <Card title={text.byGrade.title}>
          {loading ? (
            <div className="flex flex-col gap-4 p-5">
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} />
              ))}
            </div>
          ) : (
            data && <GradeBars items={data.byGrade} />
          )}
        </Card>
      </div>

      <Card
        title={text.recent.title}
        actions={
          <Link
            href={ADMIN_ROUTES.applications}
            className="focus-ring rounded-button text-label text-primary-text hover:underline"
          >
            {text.recent.viewAll}
          </Link>
        }
      >
        <DataTable
          caption={text.recent.title}
          columns={COLUMNS}
          rows={data?.recent ?? []}
          rowKey={(row) => row.id}
          loading={loading}
          empty={<p className="px-5 py-8 text-center text-secondary text-text-muted">{text.recent.empty}</p>}
        />
      </Card>
    </>
  );
}

function TaskRow({
  icon,
  title,
  caption,
  action,
  href,
}: {
  icon: IconName;
  title: string;
  caption: string;
  action: string;
  href: string;
}) {
  return (
    <li className="flex items-center gap-3 border-b border-border py-4 last:border-b-0">
      <Icon name={icon} className="shrink-0 text-text" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-label text-text">{title}</span>
        <span className="text-caption text-text-muted">{caption}</span>
      </div>
      <Button href={href} variant="link" className="shrink-0">
        {action}
      </Button>
    </li>
  );
}

/** กราฟแท่งแนวนอนตามระดับชั้น (div + CSS) · แท่งยาวสุด = ชั้นที่มีผู้สมัครมากสุด */
function GradeBars({ items }: { items: AdminDashboard["byGrade"] }) {
  if (items.length === 0) {
    return <p className="px-5 py-8 text-center text-secondary text-text-muted">{text.byGrade.empty}</p>;
  }
  const max = Math.max(...items.map((i) => i.count));
  return (
    <ul className="flex flex-col gap-4 p-5">
      {items.map((item) => {
        const label = formatGradeFull(item);
        return (
          <li key={`${item.gradeLevel}-${item.grade}`} className="flex items-center gap-4">
            <span className="w-bar-label shrink-0 truncate text-secondary text-text">{label}</span>
            <span
              className="h-bar flex-1 overflow-hidden rounded-pill bg-surface-muted"
              role="img"
              aria-label={`${label} ${item.count} ${text.byGrade.unit}`}
            >
              <span className="block h-full rounded-pill bg-primary" style={{ width: `${(item.count / max) * 100}%` }} />
            </span>
            <span aria-hidden="true" className="w-10 shrink-0 text-end text-label tabular-nums text-text">
              {item.count}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
