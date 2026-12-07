import type { Metadata } from "next";
import { content } from "@/lib/content";

export const metadata: Metadata = {
  title: { template: `%s · ${content.cms.caption}`, default: content.cms.caption },
  robots: { index: false, follow: false },
};

/** หลังบ้าน (/admin/*): src/proxy.ts กันหน้าที่ต้องเข้าสู่ระบบ */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
