import type { Metadata } from "next";
import { Suspense } from "react";
import { content } from "@/lib/content";
import { Skeleton } from "@/components/ui";
import { ApplicationDetailScreen } from "./_components/ApplicationDetailScreen";

export const metadata: Metadata = { title: content.cms.pages.applications.title };

/** A04 รายละเอียดใบสมัคร · แท็บที่เปิดอยู่ใน ?tab= (useSearchParams ต้องอยู่ใน Suspense) */
export default function AdminApplicationDetailPage() {
  return (
    <Suspense fallback={<Skeleton type="card" className="h-96" />}>
      <ApplicationDetailScreen />
    </Suspense>
  );
}
