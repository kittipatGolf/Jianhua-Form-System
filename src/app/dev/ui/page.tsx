import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Showcase } from "./Showcase";

export const metadata: Metadata = {
  title: "UI Components (dev)",
  robots: { index: false, follow: false },
};

/** หน้ารวม component สำหรับนักพัฒนา: เปิดได้เฉพาะ NODE_ENV=development */
export default function DevUiPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Showcase />;
}
