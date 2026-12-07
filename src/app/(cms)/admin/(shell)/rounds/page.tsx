import type { Metadata } from "next";
import { content } from "@/lib/content";
import { RoundListScreen } from "./_components/RoundListScreen";

const page = content.cms.pages.rounds;

export const metadata: Metadata = { title: page.title };

/** A07 รอบรับสมัคร */
export default function AdminRoundsPage() {
  return <RoundListScreen />;
}
