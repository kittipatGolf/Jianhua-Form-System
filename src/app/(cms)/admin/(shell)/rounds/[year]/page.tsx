import type { Metadata } from "next";
import { Suspense } from "react";
import { content } from "@/lib/content";
import { Skeleton } from "@/components/ui";
import { RoundSettingsScreen } from "../_components/RoundSettingsScreen";

export const metadata: Metadata = { title: content.cms.pages.rounds.title };

/** A08 ตั้งค่ารอบรับสมัคร */
export default function AdminRoundSettingsPage() {
  return (
    <Suspense fallback={<Skeleton type="card" className="h-96" />}>
      <RoundSettingsScreen />
    </Suspense>
  );
}
