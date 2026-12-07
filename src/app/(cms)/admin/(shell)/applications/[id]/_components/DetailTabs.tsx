"use client";

import type { ApplicationDetail } from "@/types/admin";
import { content, formatAccountNo } from "@/lib/content";
import { formatThaiDateTime } from "@/lib/date-th";
import { formatFileSize } from "@/lib/file";
import { Alert, Card, DetailList, DetailRow, FileListItem, Icon } from "@/components/ui";
import type { ApplicationFile } from "@/app/_components/application/files";
import { buildApplicationSummary, withOther } from "@/app/_components/application/summary";
import { useFormOptions } from "@/app/_components/application/useFormOptions";

const { admission, payment: account } = content;
const text = content.cms.applications.detail;

const when = (at: string | undefined) => (at ? formatThaiDateTime(at) : "");

/** แท็บ "ข้อมูลใบสมัคร": การ์ดละ 1 ขั้น · ค่าจัดรูปด้วยตัวเดียวกับหน้าสรุป S10 (buildApplicationSummary) */
export function InfoTab({ app }: { app: ApplicationDetail }) {
  const options = useFormOptions();
  return buildApplicationSummary(app.form, options).map((section) => (
    <Card key={section.slug} title={section.title} className="break-inside-avoid">
      {section.groups.map((group, i) => (
        <div key={i} className="flex flex-col">
          {group.heading && (
            <h3 className="border-b border-border bg-surface-muted px-5 py-2 text-label text-text">{group.heading}</h3>
          )}
          <DetailList>
            {group.items.map((item) => (
              <DetailRow key={item.label} label={item.label} value={item.value} />
            ))}
          </DetailList>
        </div>
      ))}
    </Card>
  ));
}

function slipResult(app: ApplicationDetail): string {
  if (!app.slip) return text.payment.noSlip;
  const review = app.slipReview;
  if (app.status === "slip-pending" || !review) return text.payment.resultPending;
  if (review.result === "rejected") {
    return [text.payment.resultRejected, review.reason, review.by, when(review.at)].filter(Boolean).join(" · ");
  }
  return [text.payment.resultApproved, review.by, when(review.at)].filter(Boolean).join(" · ");
}

/** แท็บ "การชำระเงิน": ยอด · บัญชี · เวลาแนบสลิป · ผลตรวจ + ภาพสลิป (ปุ่มตรวจสลิปอยู่ในรอบ C3) */
export function PaymentTab({ app }: { app: ApplicationDetail }) {
  const slip = app.slip;
  const isImage = slip?.mime.startsWith("image/");
  return (
    <>
      <Card title={text.payment.title}>
        <DetailList>
          <DetailRow label={text.payment.amount} value={admission.fee} />
          <DetailRow label={text.payment.account} value={`${account.accountName} · ${formatAccountNo(account.accountNo)}`} />
          <DetailRow label={text.payment.slipAt} value={when(app.slipAt)} />
          <DetailRow label={text.payment.result} value={slipResult(app)} />
        </DetailList>
      </Card>
      <Card title={text.payment.slipCard}>
        <div className="p-4">
          {!slip && <p className="text-secondary text-text-muted">{text.payment.noSlip}</p>}
          {slip && isImage && (
            <a
              href={slip.url}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring group flex w-slip-preview flex-col gap-2 rounded-card"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- ไฟล์จาก backend / object URL ใช้ next/image ไม่ได้ */}
              <img
                src={slip.url}
                alt={`${text.payment.slipCard} ${app.no}`}
                className="aspect-slip w-full border border-border bg-surface-muted object-contain"
              />
              <span className="flex items-center gap-1 text-caption text-text-muted group-hover:text-text">
                <Icon name="image" size="sm" />
                {text.payment.slipHint}
              </span>
            </a>
          )}
          {slip && !isImage && (
            <ul>
              <FileListItem name={slip.name} meta={formatFileSize(slip.size)} url={slip.url} downloadable />
            </ul>
          )}
        </div>
      </Card>
    </>
  );
}

/** แท็บ "มอบตัว": ผู้ปกครองที่ลงชื่อ · เวลา · ผู้รับมอบตัว + ลายมือชื่อ (ปุ่มยืนยันรับมอบตัวอยู่ในรอบ C3) */
export function HandoverTab({ app }: { app: ApplicationDetail }) {
  const options = useFormOptions();
  const { guardian } = app.form.family;
  const agreement = app.agreement;
  const relation = withOther(guardian.relation, guardian.relationOther, options?.guardianRelations);
  const canHandover = app.status === "slip-approved" || app.status === "handover-done";
  const signature = agreement?.signature;

  return (
    <>
      <Card title={text.handover.title}>
        {!canHandover && (
          <div className="px-5 pt-4">
            <Alert type="info">{text.handover.callout}</Alert>
          </div>
        )}
        <DetailList>
          <DetailRow
            label={text.handover.guardian}
            value={agreement && [agreement.guardianName, relation].filter(Boolean).join(" · ")}
          />
          <DetailRow label={text.handover.signedAt} value={when(app.agreementAt)} />
          <DetailRow
            label={text.handover.receiver}
            value={app.handover ? `${app.handover.by} · ${when(app.handover.at)}` : text.handover.notReceived}
          />
        </DetailList>
      </Card>
      <Card title={text.handover.signature}>
        <div className="p-4">
          <div className="flex h-signature-preview items-center justify-center border border-border bg-surface p-2 rounded-card">
            {!signature && <span className="text-secondary text-text-muted">{text.handover.noSignature}</span>}
            {signature?.mode === "draw" && (
              // eslint-disable-next-line @next/next/no-img-element -- ภาพลายมือชื่อเป็น data URL ใช้ next/image ไม่ได้
              <img
                src={signature.dataUrl}
                alt={text.handover.signatureAlt(agreement?.guardianName ?? "")}
                className="h-full w-auto object-contain"
              />
            )}
            {signature?.mode === "typed" && <span className="text-h3 italic text-text">{signature.text}</span>}
          </div>
        </div>
      </Card>
    </>
  );
}

const fileType = (name: string) => name.split(".").pop()?.toUpperCase() ?? "";

/** แท็บ "ไฟล์แนบ": รายการไฟล์ทั้งหมด · ชนิด · ขนาด · ที่มา · ปุ่มดูและดาวน์โหลด */
export function FilesTab({ files }: { files: ApplicationFile[] }) {
  return (
    <Card title={text.filesTab.title(files.length)}>
      {files.length === 0 ? (
        <p className="px-5 py-4 text-secondary text-text-muted">{text.filesTab.empty}</p>
      ) : (
        <ul className="px-5 py-1">
          {files.map(({ file, source }) => (
            <FileListItem
              key={file.id}
              name={file.name}
              meta={[fileType(file.name), formatFileSize(file.size), source].filter(Boolean).join(" · ")}
              url={file.url}
              downloadable
              viewLabel={text.filesTab.view}
              downloadLabel={text.filesTab.download}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
