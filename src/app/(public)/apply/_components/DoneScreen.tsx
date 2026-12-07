"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { content } from "@/lib/content";
import { getCurrentApplicationId } from "@/lib/storage/current-application";
import { errorMessage, getApplication } from "@/api";
import { Alert, Button, CopyButton, Panel, ResultState, Skeleton } from "@/components/ui";
import { PageContainer } from "@/components/layouts";
import { APPLY_ROUTES } from "../_lib/routes";
import { useApplyPage } from "./ApplyProvider";

const { done } = content.apply;

type DoneState = { status: "loading" } | { status: "ok"; no: string } | { status: "error"; message: string };

/**
 * S13 เสร็จเรียบร้อย (Figma 68:6495): เลขที่ใบสมัคร + คัดลอก · ดาวน์โหลด PDF · กลับหน้าหลัก
 * applicationId ยังเก็บไว้จนกดกลับหน้าหลัก (หน้าพิมพ์ใบสมัครต้องใช้)
 */
export function DoneScreen() {
  const { finishApplication } = useApplyPage("done");
  const router = useRouter();
  const [state, setState] = useState<DoneState>({ status: "loading" });

  useEffect(() => {
    const applicationId = getCurrentApplicationId();
    if (!applicationId) return; // ตัวกันข้ามหน้าของ ApplyProvider พาไป /apply
    let cancelled = false;
    getApplication(applicationId).then(
      (app) => !cancelled && setState({ status: "ok", no: app.no }),
      (err: unknown) => !cancelled && setState({ status: "error", message: errorMessage(err) }),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  /** จบใบสมัครนี้: ล้าง applicationId ใน sessionStorage แล้วกลับหน้าแรก */
  const goHome = () => {
    finishApplication();
    router.push("/");
  };

  return (
    <PageContainer>
      <div className="px-page-mobile pt-4 md:px-0 md:pt-8">
        <ResultState title={done.title}>
          {state.status === "loading" && <Skeleton className="h-16 w-full max-w-100" />}
          {state.status === "error" && (
            <Alert type="error" className="w-full max-w-100">
              {state.message}
            </Alert>
          )}
          {state.status === "ok" && (
            <Panel className="flex w-full max-w-100 items-center justify-between gap-4 text-start">
              <div className="flex min-w-0 flex-col">
                <span className="text-secondary text-text-muted">{done.applicationNoLabel}</span>
                <span className="text-h3 tabular-nums text-text">{state.no}</span>
              </div>
              <CopyButton
                text={state.no}
                successMessage={done.copied}
                aria-label={`คัดลอก${done.applicationNoLabel} ${state.no}`}
              />
            </Panel>
          )}
          {/* TODO(backend): เปลี่ยนเป็นลิงก์ไฟล์ PDF จาก backend · ตอนนี้เปิดหน้าพิมพ์แล้วเรียก window.print() */}
          <Button href={APPLY_ROUTES.donePrint} size="lg" iconLeft="download">
            {done.downloadPdf}
          </Button>
          <Button variant="ghost" onClick={goHome}>
            {done.backHome}
          </Button>
        </ResultState>
      </div>
    </PageContainer>
  );
}
