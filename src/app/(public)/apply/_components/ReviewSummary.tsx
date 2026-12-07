"use client";

import type { ApplicationPayload } from "@/types/application";
import { ReviewList, ReviewSection } from "@/components/form";
import { buildApplicationSummary } from "@/app/_components/application/summary";
import { useFormOptions } from "@/app/_components/application/useFormOptions";
import { stepHref } from "../_lib/routes";

export type ReviewSummaryProps = {
  /** ข้อมูลใบสมัครในรูปที่ส่ง backend (toApplicationPayload) */
  data: ApplicationPayload;
  /** หน้าพิมพ์: เปิดทุกกลุ่ม ไม่มีลิงก์แก้ไข */
  print?: boolean;
};

/**
 * S10 สรุปข้อมูล 4 ขั้น (พับได้ · ลิงก์ "แก้ไข" กลับไปขั้นนั้น) ใช้ซ้ำในหน้าพิมพ์ใบสมัคร
 * การจัดรูปค่าอยู่ที่ buildApplicationSummary (ใช้ร่วมกับหน้ารายละเอียดใบสมัครใน CMS)
 */
export function ReviewSummary({ data, print = false }: ReviewSummaryProps) {
  const options = useFormOptions();
  return (
    <div>
      {buildApplicationSummary(data, options).map((section) => (
        <ReviewSection
          key={section.slug}
          title={section.title}
          editHref={print ? undefined : stepHref(section.slug)}
          collapsible={!print}
        >
          <div className="flex flex-col gap-4">
            {section.groups.map((group, i) => (
              <ReviewList key={i} heading={group.heading} items={group.items} />
            ))}
          </div>
        </ReviewSection>
      ))}
    </div>
  );
}
