import { ADMIN_ROUTES } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { Card, EmptyState } from "@/components/ui";

export type CmsNotFoundProps = {
  title?: string;
  text?: string;
  /** ปุ่มกลับ (ตั้งต้น: กลับหน้าภาพรวม) */
  action?: { label: string; href: string };
};

/** หน้าไม่พบของ CMS (อยู่ในโครง Sidebar/TopBar) · ใช้ทั้ง not-found.tsx และใบสมัครที่ไม่มีอยู่ */
export function CmsNotFound({
  title = content.cms.notFound.title,
  text = content.cms.notFound.text,
  action = { label: content.cms.notFound.action, href: ADMIN_ROUTES.home },
}: CmsNotFoundProps) {
  return (
    <Card>
      <EmptyState icon="alert-circle" title={title} text={text} action={action} />
    </Card>
  );
}
