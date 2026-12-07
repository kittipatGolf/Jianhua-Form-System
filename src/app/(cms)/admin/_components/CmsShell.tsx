"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import type { AdminCounts, AdminUser } from "@/types/admin";
import type { AdmissionRound } from "@/types/round";
import { ADMIN_ROLE_LABEL, ADMIN_ROUTES } from "@/lib/admin/routes";
import { content } from "@/lib/content";
import { messages } from "@/lib/validation/messages";
import { errorMessage, getAdminCounts, getMe, getRounds, logout } from "@/api";
import { Select, StatusBadge, useToast } from "@/components/ui";
import { CmsLayout, CmsSidebar, CmsTopBar } from "@/components/layouts";
import { buildBreadcrumb, buildNav } from "../_lib/nav";
import { CmsContext, type CmsContextValue } from "./CmsProvider";

const { cms, school, site, admission } = content;

/**
 * โครงหน้า CMS ที่เข้าสู่ระบบแล้ว: Sidebar (เมนู + ตัวเลขรอดำเนินการ) · TopBar (breadcrumb · ปีการศึกษา · สถานะรอบ)
 * src/proxy.ts กันคนที่ยังไม่เข้าสู่ระบบไว้แล้ว · ที่นี่ตรวจซ้ำกับ backend (getMe) เผื่อ token ถูกยกเลิก
 */
export function CmsShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [user, setUser] = useState<AdminUser>();
  const [rounds, setRounds] = useState<AdmissionRound[]>([]);
  const [year, setYear] = useState<number>(admission.academicYearBE);
  const [counts, setCounts] = useState<AdminCounts>();
  const [countsVersion, refreshCounts] = useReducer((version: number) => version + 1, 0);
  const [loggingOut, setLoggingOut] = useState(false);
  const [crumb, setCrumb] = useState<string | null>(null);

  // ผู้ใช้ปัจจุบัน · session หมดอายุ → หน้าเข้าสู่ระบบ
  useEffect(() => {
    let cancelled = false;
    getMe().then(
      (me) => {
        if (cancelled) return;
        if (me) {
          setUser(me);
          return;
        }
        toast.show({ type: "error", message: messages.sessionExpired });
        router.replace(`${ADMIN_ROUTES.login}?next=${encodeURIComponent(window.location.pathname)}`);
      },
      (err: unknown) => !cancelled && toast.show({ type: "error", message: errorMessage(err) }),
    );
    return () => {
      cancelled = true;
    };
  }, [router, toast]);

  useEffect(() => {
    let cancelled = false;
    getRounds().then(
      (list) => !cancelled && setRounds(list),
      () => {}, // โหลดไม่ได้: ตัวเลือกมีแค่ปีปัจจุบัน
    );
    return () => {
      cancelled = true;
    };
  }, []);

  // ตัวเลขบนเมนู: โหลดใหม่เมื่อเปลี่ยนปี เปลี่ยนหน้า หรือบันทึกงานในหน้าเดิม
  useEffect(() => {
    let cancelled = false;
    getAdminCounts(year).then(
      (next) => !cancelled && setCounts(next),
      () => {}, // ไม่แสดงตัวเลข
    );
    return () => {
      cancelled = true;
    };
  }, [year, pathname, countsVersion]);

  const signOut = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      router.replace(ADMIN_ROUTES.login);
      router.refresh();
    } catch {
      toast.show({ type: "error", message: messages.logoutFailed });
      setLoggingOut(false);
    }
  };

  const yearOptions = (rounds.length > 0 ? rounds.map((r) => r.year) : [year]).map((y) => ({
    value: String(y),
    label: cms.yearOption(y),
  }));
  const round = rounds.find((r) => r.year === year);
  const context = useMemo<CmsContextValue>(
    () => ({ user, year, refreshCounts, setCrumb }),
    [user, year, refreshCounts],
  );

  return (
    <CmsContext.Provider value={context}>
      <CmsLayout
        sidebar={
          <CmsSidebar
            brand={{ name: school.nameTh, subName: school.nameEn, logoSrc: site.logoSrc, href: ADMIN_ROUTES.home }}
            caption={cms.caption}
            groups={buildNav(pathname, counts)}
            user={user && { name: user.name, roleLabel: ADMIN_ROLE_LABEL[user.role] }}
            onLogout={signOut}
            logoutLabel={cms.logout}
            logoutLoading={loggingOut}
          />
        }
        topBar={
          <CmsTopBar
            breadcrumb={buildBreadcrumb(pathname, crumb)}
            actions={
              <>
                <div className="w-56">
                  <Select
                    aria-label={cms.yearSelectLabel}
                    iconLeft="calendar"
                    options={yearOptions}
                    value={String(year)}
                    onChange={(value) => setYear(Number(value))}
                  />
                </div>
                {round && <StatusBadge status={round.isOpen ? "round-open" : "round-closed"} />}
              </>
            }
          />
        }
      >
        {children}
      </CmsLayout>
    </CmsContext.Provider>
  );
}
