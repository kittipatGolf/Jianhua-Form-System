import type { Metadata } from "next";
import { content } from "@/lib/content";
import { Dashboard } from "./_components/Dashboard";

export const metadata: Metadata = { title: content.cms.pages.home.title };

/** A02 ภาพรวม */
export default function AdminHomePage() {
  return <Dashboard />;
}
