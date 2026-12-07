import type { Metadata } from "next";
import { content } from "@/lib/content";
import { HandoverQueueScreen } from "./_components/HandoverQueueScreen";

const page = content.cms.pages.handover;

export const metadata: Metadata = { title: page.title };

/** A06 รับมอบตัว */
export default function AdminHandoverPage() {
  return <HandoverQueueScreen />;
}
