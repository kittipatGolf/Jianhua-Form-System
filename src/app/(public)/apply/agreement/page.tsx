import type { Metadata } from "next";
import { content } from "@/lib/content";
import { PostSubmitHeader } from "../_components/ApplyHeader";
import { AgreementScreen } from "../_components/AgreementScreen";

export const metadata: Metadata = { title: content.titles.agreement };

/** S12 มอบตัวนักเรียน (ต้องมีใบสมัครที่ส่งแล้ว) */
export default function ApplyAgreementPage() {
  return (
    <>
      <PostSubmitHeader title={content.titles.agreement} />
      <AgreementScreen />
    </>
  );
}
