import type { Metadata } from "next";
import { content } from "@/lib/content";
import { CmsAuthLayout } from "@/components/layouts";
import { LoginForm } from "../_components/LoginForm";

const { cms, school, site } = content;

export const metadata: Metadata = { title: cms.login.title };

/** A01 เข้าสู่ระบบหลังบ้าน (ไม่มี Sidebar) · มี session อยู่แล้ว src/proxy.ts พาไป /admin */
export default function AdminLoginPage() {
  return (
    <CmsAuthLayout
      brand={{ name: school.nameTh, subName: school.nameEn, logoSrc: site.logoSrc }}
      title={cms.login.title}
      description={cms.login.description}
    >
      <LoginForm />
    </CmsAuthLayout>
  );
}
