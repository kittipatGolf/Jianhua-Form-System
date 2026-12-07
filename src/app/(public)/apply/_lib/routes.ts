import type { ApplyStepSlug } from "@/types/application";

/** หน้าในฟีเจอร์สมัคร: prepare = S02, ขั้นฟอร์ม = S03–S09, review = S10, payment = S11, agreement = S12, done = S13 */
export type ApplyPageId = "prepare" | ApplyStepSlug | "review" | "payment" | "agreement" | "done";

export const APPLY_ROUTES = {
  prepare: "/apply",
  review: "/apply/review",
  payment: "/apply/payment",
  agreement: "/apply/agreement",
  done: "/apply/done",
  /** หน้าพิมพ์ใบสมัคร (ชั่วคราวแทนไฟล์ PDF จาก backend) */
  donePrint: "/apply/done/print",
} as const;

export const stepHref = (slug: ApplyStepSlug) => `/apply/${slug}`;

/** หน้าหลังส่งใบสมัคร: ต้องมี applicationId ใน sessionStorage */
export const isPostSubmitPage = (page: ApplyPageId) =>
  page === "payment" || page === "agreement" || page === "done";
