"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import type { AdminCounts, AdminUser } from "@/types/admin";
import type { AdmissionRound } from "@/types/round";
import { ADMIN_ROLE_LABEL, ADMIN_ROUTES, adminRoundFormHref, adminRoundHref, getAdminRoundYear } from "@/lib/admin/routes";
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
  const [selectedYear, setYear] = useState<number>(admission.academicYearBE);
  const [roundsVersion, refreshRounds] = useReducer((version: number) => version + 1, 0);
  const [counts, setCounts] = useState<AdminCounts>();
  const [countsVersion, refreshCounts] = useReducer((version: number) => version + 1, 0);
  const [loggingOut, setLoggingOut] = useState(false);
  const [crumb, setCrumb] = useState<string | null>(null);
  const detailYear = getAdminRoundYear(pathname);
  const onRoundForm = detailYear !== undefined && pathname === adminRoundFormHref(detailYear);
  const year = detailYear ?? (rounds.length && !rounds.some((r) => r.year === selectedYear) ? rounds[0].year : selectedYear);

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
  }, [roundsVersion]);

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

  const yearOptions = [...new Set([...(rounds.length > 0 ? rounds.map((r) => r.year) : []), year])].map((y) => ({
    value: String(y),
    label: cms.yearOption(y),
  }));
  const round = rounds.find((r) => r.year === year);
  const context = useMemo<CmsContextValue>(
    () => ({ user, year, refreshCounts, refreshRounds, setCrumb }),
    [user, year, refreshCounts, refreshRounds],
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
            breadcrumb={onRoundForm && detailYear
              ? [
                { label: cms.pages.rounds.title, href: ADMIN_ROUTES.rounds },
                { label: cms.yearOption(detailYear), href: adminRoundHref(detailYear) },
                { label: cms.pages.form.title },
              ]
              : buildBreadcrumb(pathname, detailYear ? cms.yearOption(detailYear) : crumb)}
            actions={
              <>
                <div className="w-56">
                  <Select
                    aria-label={cms.yearSelectLabel}
                    iconLeft="calendar"
                    options={yearOptions}
                    value={String(year)}
                    onChange={(value) => {
                      const nextYear = Number(value);
                      if (onRoundForm) router.push(adminRoundFormHref(nextYear));
                      else if (detailYear) router.push(adminRoundHref(nextYear));
                      else setYear(nextYear);
                    }}
                  />
                </div>
                {round && <StatusBadge status={round.state ?? (round.isOpen ? "round-open" : "round-closed")} />}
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
