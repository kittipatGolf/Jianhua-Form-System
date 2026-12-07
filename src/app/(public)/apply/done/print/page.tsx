import type { Metadata } from "next";
import { content } from "@/lib/content";
import { PrintScreen } from "../../_components/PrintScreen";

export const metadata: Metadata = { title: content.apply.done.printTitle };

/** พิมพ์ใบสมัคร / บันทึกเป็น PDF (ต้องมีใบสมัครที่ส่งแล้ว) · TODO(backend): แทนด้วยไฟล์ PDF จาก backend */
export default function ApplyDonePrintPage() {
  return <PrintScreen />;
}
