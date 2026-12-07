import { Suspense } from "react";
import { Skeleton } from "@/components/ui";
import { CmsShell } from "../_components/CmsShell";

/** ทุกหน้าที่เข้าสู่ระบบแล้ว: Sidebar + TopBar */
export default function AdminShellLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<Skeleton type="card" className="m-module" />}>
      <CmsShell>{children}</CmsShell>
    </Suspense>
  );
}
