"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { ApplicationDetail } from "@/types/admin";
import {
  ADMIN_ROUTES,
  APPLICATION_TABS,
  adminApplicationHref,
  type ApplicationTab,
} from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { formatThaiDateTime } from "@/lib/date-th";
import { formatPersonName } from "@/lib/name";
import { errorMessage, getApplicationDetail, isApiError } from "@/api";
import { Alert, Button, Skeleton, Tabs } from "@/components/ui";
import { CmsPageHeading } from "@/components/layouts";
import { listApplicationFiles } from "@/app/_components/application/files";
import { formatGradeFull } from "@/app/_components/application/grade";
import { CmsNotFound } from "../../../../_components/CmsNotFound";
import { useCms } from "../../../../_components/CmsProvider";
import { FilesCard, StatusCard } from "./DetailAside";
import { FilesTab, HandoverTab, InfoTab, PaymentTab } from "./DetailTabs";

const text = content.cms.applications.detail;

type DetailState =
  | { status: "loading" }
  | { status: "ok"; id: string; app: ApplicationDetail }
  | { status: "not-found"; id: string }
  | { status: "error"; id: string; message: string };

const parseTab = (value: string | null): ApplicationTab =>
  APPLICATION_TABS.includes(value as ApplicationTab) ? (value as ApplicationTab) : "info";

/**
 * A04 รายละเอียดใบสมัคร: หัวเรื่อง (ชื่อนักเรียน · เลขที่ · ชั้น · วันที่สมัคร) · แท็บ 4 แท็บ · การ์ดสถานะและไฟล์แนบด้านขวา
 * ไม่พบใบสมัคร → หน้าไม่พบของ CMS · ปุ่มอนุมัติ/ไม่ผ่านสลิปอยู่ในรอบ C3
 */
export function ApplicationDetailScreen() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setCrumb } = useCms();
  const tab = parseTab(searchParams.get("tab"));
  const [state, setState] = useState<DetailState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    getApplicationDetail(id).then(
      (app) => !cancelled && setState({ status: "ok", id, app }),
      (err: unknown) => {
        if (cancelled) return;
        setState(
          isApiError(err) && err.code === "NOT_FOUND"
            ? { status: "not-found", id }
            : { status: "error", id, message: errorMessage(err) },
        );
      },
    );
    return () => {
      cancelled = true;
    };
  }, [id]);

  const current = state.status !== "loading" && state.id === id ? state : null;
  const app = current?.status === "ok" ? current.app : null;

  // breadcrumb "ใบสมัคร / JH2570-000123"
  useEffect(() => {
    if (!app) return;
    setCrumb(app.no);
    return () => setCrumb(null);
  }, [app, setCrumb]);

  if (current?.status === "not-found") {
    return (
      <CmsNotFound
        title={text.notFound.title}
        text={text.notFound.text}
        action={{ label: text.notFound.action, href: ADMIN_ROUTES.applications }}
      />
    );
  }
  if (current?.status === "error") return <Alert type="error">{current.message}</Alert>;
  if (!app) return <DetailSkeleton />;

  const files = listApplicationFiles(app);
  const general = app.form.general;
  const panelId = "application-detail-panel";

  return (
    <>
      <CmsPageHeading
        title={formatPersonName(app.form.student.name)}
        description={[app.no, formatGradeFull(general), text.appliedAt(formatThaiDateTime(app.createdAt))]
          .filter(Boolean)
          .join(" · ")}
        actions={
          <div className="flex items-center gap-3 print:hidden">
            {/* TODO(backend): เปลี่ยนเป็นไฟล์ PDF จาก backend · ตอนนี้ใช้หน้าต่างพิมพ์ของเบราว์เซอร์ (บันทึกเป็น PDF ได้) */}
            <Button variant="secondary" iconLeft="download" onClick={() => window.print()}>
              {text.downloadPdf}
            </Button>
            {/* TODO(C3): เปิดตรวจสลิปของใบสมัครนี้ (A05b) · ตอนนี้ไปหน้ารายการตรวจสลิป */}
            {app.status === "slip-pending" && (
              <Button href={ADMIN_ROUTES.slips} iconLeft="receipt">
                {text.reviewSlip}
              </Button>
            )}
          </div>
        }
      />

      <Tabs
        className="print:hidden"
        aria-label={text.tabsLabel}
        items={[
          { value: "info", label: text.tabs.info, panelId },
          { value: "payment", label: text.tabs.payment, panelId },
          { value: "handover", label: text.tabs.handover, panelId },
          { value: "files", label: text.tabs.files(files.length), panelId },
        ]}
        value={tab}
        onChange={(value) => router.replace(adminApplicationHref(app.id, parseTab(value)), { scroll: false })}
      />

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div id={panelId} role="tabpanel" className="flex min-w-0 flex-1 flex-col gap-4">
          {tab === "info" && <InfoTab app={app} />}
          {tab === "payment" && <PaymentTab app={app} />}
          {tab === "handover" && <HandoverTab app={app} />}
          {tab === "files" && <FilesTab files={files} />}
        </div>
        <aside className="flex flex-col gap-4 xl:w-cms-aside xl:shrink-0 print:hidden">
          <StatusCard app={app} />
          {tab !== "files" && <FilesCard files={files} />}
        </aside>
      </div>
    </>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-80" />
        <Skeleton className="w-120" />
      </div>
      <Skeleton className="h-touch" />
      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="flex flex-1 flex-col gap-4">
          <Skeleton type="card" />
          <Skeleton type="card" />
        </div>
        <Skeleton type="card" className="xl:w-cms-aside" />
      </div>
    </div>
  );
}
