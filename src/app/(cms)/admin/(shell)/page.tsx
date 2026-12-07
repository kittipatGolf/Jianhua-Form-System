import type { Metadata } from "next";
import { content } from "@/lib/content";
import { CmsPageHeading } from "@/components/layouts";

const page = content.cms.pages.home;

export const metadata: Metadata = { title: page.title };

/** หน้าหลักของหลังบ้าน */
export default function AdminHomePage() {
  return <CmsPageHeading title={page.title} description={page.description} />;
}
