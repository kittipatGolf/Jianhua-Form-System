import type { Metadata } from "next";
import { content } from "@/lib/content";
import { CmsPageHeading } from "@/components/layouts";

const page = content.cms.pages.content;

export const metadata: Metadata = { title: page.title };

/** เนื้อหาหน้าแรก (รอบนี้แสดงแค่หัวเรื่อง) */
export default function AdminContentPage() {
  return <CmsPageHeading title={page.title} description={page.description} />;
}
