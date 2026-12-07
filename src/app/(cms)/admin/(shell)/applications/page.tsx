import type { Metadata } from "next";
import { Suspense } from "react";
import { content } from "@/lib/content";
import { Skeleton } from "@/components/ui";
import { ApplicationListScreen } from "./_components/ApplicationListScreen";

export const metadata: Metadata = { title: content.cms.pages.applications.title };

/** A03 รายการใบสมัคร · ตัวกรองอยู่ใน URL (useSearchParams ต้องอยู่ใน Suspense) */
export default function AdminApplicationsPage() {
  return (
    <Suspense fallback={<Skeleton type="card" className="h-96" />}>
      <ApplicationListScreen />
    </Suspense>
  );
}
