"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Application } from "@/types/application";
import { content } from "@/lib/content";
import { getCurrentApplicationId } from "@/lib/storage/current-application";
import { errorMessage, getApplication } from "@/api";
import { Alert, Skeleton } from "@/components/ui";
import { FooterActionBar, FormSheet } from "@/components/form";
import { PageContainer } from "@/components/layouts";
import { APPLY_ROUTES } from "../_lib/routes";
import { ReviewSummary } from "./ReviewSummary";

const { done } = content.apply;

type PrintState = { status: "loading" } | { status: "ok"; app: Application } | { status: "error"; message: string };

/**
 * หน้าพิมพ์ใบสมัคร (/apply/done/print): สรุปข้อมูลทุกขั้นแล้วเปิดหน้าต่างพิมพ์ให้ (บันทึกเป็น PDF ได้)
 * TODO(backend): เมื่อ backend สร้างไฟล์ PDF ได้ ให้ปุ่ม "ดาวน์โหลดไฟล์ PDF" ใน S13 ลิงก์ไปไฟล์นั้นแทนหน้านี้
 */
export function PrintScreen() {
  const router = useRouter();
  const [state, setState] = useState<PrintState>({ status: "loading" });

  useEffect(() => {
    const applicationId = getCurrentApplicationId();
    if (!applicationId) {
      router.replace(APPLY_ROUTES.prepare);
      return;
    }
    let cancelled = false;
    getApplication(applicationId).then(
      (app) => !cancelled && setState({ status: "ok", app }),
      (err: unknown) => !cancelled && setState({ status: "error", message: errorMessage(err) }),
    );
    return () => {
      cancelled = true;
    };
  }, [router]);

  // โหลดเสร็จแล้วเปิดหน้าต่างพิมพ์ (รอให้วาดเนื้อหาเสร็จก่อน)
  const ready = state.status === "ok";
  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => window.print(), 300);
    return () => clearTimeout(timer);
  }, [ready]);

  return (
    <PageContainer>
      <FormSheet
        title={done.printTitle}
        description={state.status === "ok" ? `${done.applicationNoLabel} ${state.app.no}` : undefined}
        footer={
          <FooterActionBar
            backHref={APPLY_ROUTES.done}
            backLabel={done.backToDone}
            onNext={() => window.print()}
            nextLabel={done.print}
            nextDisabled={!ready}
            fixedOnMobile={false}
            className="print:hidden"
          />
        }
      >
        <div className="pb-6">
          {state.status === "loading" && <Skeleton className="h-40 w-full" />}
          {state.status === "error" && <Alert type="error">{state.message}</Alert>}
          {state.status === "ok" && <ReviewSummary data={state.app.form} print />}
        </div>
      </FormSheet>
    </PageContainer>
  );
}
