"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { AdmissionRound } from "@/types/round";
import { content } from "@/lib/content";
import { getCurrentRound } from "@/api";
import { Alert, Badge, Button, KeepWords, Modal } from "@/components/ui";

const { home, actions, site } = content;

type RoundState = { status: "loading" } | { status: "ok"; round: AdmissionRound } | { status: "error" };

/**
 * กลางหน้าแรก: ตรา · ชื่อโรงเรียน · ปุ่มสมัคร · ปุ่มรายละเอียด (S01b popup PDF)
 * ถ้ารอบรับสมัครยังไม่เปิด: ปิดปุ่มสมัครและแจ้ง · โหลดรอบไม่ได้: ไม่บล็อก (backend ตรวจซ้ำตอนส่ง)
 */
export function HomeActions() {
  const [state, setState] = useState<RoundState>({ status: "loading" });
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCurrentRound().then(
      (round) => !cancelled && setState({ status: "ok", round }),
      () => !cancelled && setState({ status: "error" }),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const closed = state.status === "ok" && !state.round.isOpen;
  const pdfUrl = state.status === "ok" ? state.round.pdfUrl : undefined;

  return (
    <div className="px-page-mobile pt-6 pb-6 md:px-6 md:pt-12 md:pb-24">
      <div className="mx-auto flex w-full max-w-120 flex-col items-center gap-4 px-4 py-6 md:px-0 md:py-10">
        <Image src={site.logoSrc} alt="" width={88} height={88} className="size-22 rounded-pill" />
        {/* มือถือ: ชื่อกว้างกว่าปุ่มได้ (Figma ชื่ออยู่บรรทัดเดียว) */}
        <h1 className="-mx-4 text-center text-h2 whitespace-pre-wrap text-text md:mx-0">
          <KeepWords>{home.schoolName}</KeepWords>
        </h1>

        {closed && (
          <Alert type="info" className="w-full">
            {home.roundClosed}
          </Alert>
        )}

        {state.status === "loading" || closed ? (
          <Button size="lg" fullWidth disabled loading={state.status === "loading"}>
            {actions.apply}
          </Button>
        ) : (
          <Button size="lg" fullWidth href="/apply">
            {actions.apply}
          </Button>
        )}
        <Button
          size="lg"
          variant="secondary"
          fullWidth
          disabled={!pdfUrl}
          aria-haspopup="dialog"
          onClick={() => setDetailsOpen(true)}
        >
          {home.detailsButton}
        </Button>
      </div>

      {pdfUrl && (
        <Modal
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
          title={home.detailsTitle}
          eyebrow={
            <Badge tone="primary" size="sm" dot={false}>
              {home.detailsSampleBadge}
            </Badge>
          }
          hideCloseButton
          className="md:max-w-140"
          footer={
            <Button variant="secondary" size="lg" fullWidth onClick={() => setDetailsOpen(false)}>
              {home.close}
            </Button>
          }
        >
          {/* desktop แสดง PDF ในหน้า · มือถือเปิดไฟล์ในแท็บใหม่ (iframe PDF บนมือถือใช้งานยาก) */}
          <iframe src={pdfUrl} title={home.detailsTitle} className="hidden h-90 w-full border-0 bg-surface-muted md:block" />
          <div className="md:hidden">
            <Button href={pdfUrl} target="_blank" rel="noopener noreferrer" variant="primary" size="lg" iconLeft="file" fullWidth>
              {home.openPdf}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
