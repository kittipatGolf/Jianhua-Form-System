import type { Metadata } from "next";
import { content } from "@/lib/content";
import { PostSubmitHeader } from "../_components/ApplyHeader";
import { PaymentScreen } from "../_components/PaymentScreen";

export const metadata: Metadata = { title: content.titles.payment };

/** S11 ชำระค่าสมัคร (ต้องมีใบสมัครที่ส่งแล้ว) */
export default function ApplyPaymentPage() {
  return (
    <>
      <PostSubmitHeader title={content.titles.payment} />
      <PaymentScreen />
    </>
  );
}
