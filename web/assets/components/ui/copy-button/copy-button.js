import { button } from "../button/button.js";
import { toast } from "../toast/toast.js";

/** ปุ่มคัดลอกข้อความลงคลิปบอร์ด แล้วแจ้งผลด้วย Toast */
export function copyButton({
  text,
  label = "คัดลอก",
  successMessage = "คัดลอกแล้ว",
  errorMessage = "คัดลอกไม่สำเร็จ กรุณาจดไว้เอง",
  ariaLabel,
}) {
  return button({
    text: label,
    variant: "secondary",
    iconLeft: "copy",
    attrs: { "aria-label": ariaLabel },
    onClick: async () => {
      try {
        await navigator.clipboard.writeText(text);
        toast.show({ type: "success", message: successMessage });
      } catch {
        toast.show({ type: "error", message: errorMessage });
      }
    },
  });
}
