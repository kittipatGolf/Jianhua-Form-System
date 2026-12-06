import { ApplyHeader } from "../_components/ApplyHeader";
import { DoneScreen } from "../_components/ApplyScreens";

/** S13 ส่งใบสมัครเรียบร้อย (ต้องมีใบสมัครที่ส่งแล้ว) */
export default function ApplyDonePage() {
  return (
    <>
      <ApplyHeader />
      <DoneScreen />
    </>
  );
}
