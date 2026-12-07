import type { Metadata } from "next";
import { content } from "@/lib/content";
import { SlipQueueScreen } from "./_components/SlipQueueScreen";

export const metadata: Metadata = { title: content.cms.pages.slips.title };

/** A05 ตรวจสลิป */
export default function AdminSlipsPage() {
  return <SlipQueueScreen />;
}
