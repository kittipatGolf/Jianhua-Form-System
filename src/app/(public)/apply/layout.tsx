import type { Metadata } from "next";
import { content } from "@/lib/content";
import { ApplyProvider } from "./_components/ApplyProvider";

export const metadata: Metadata = { title: content.titles.apply };

/** ทุกหน้าใต้ /apply ใช้ฟอร์มตัวเดียวกัน (react-hook-form + ร่างในเครื่อง) */
export default function ApplyLayout({ children }: LayoutProps<"/apply">) {
  return <ApplyProvider>{children}</ApplyProvider>;
}
