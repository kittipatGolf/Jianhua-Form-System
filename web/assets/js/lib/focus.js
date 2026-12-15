/**
 * เลื่อนจอไปช่องแรกที่ error (ตามลำดับในหน้า) แล้ว focus · ช่องที่ error ต้องมี aria-invalid="true"
 * @returns true ถ้าเจอช่องที่ error
 */
export function focusFirstInvalid(root = document) {
  const el = root.querySelector(
    'input[aria-invalid="true"]:not([type="hidden"]), button[aria-invalid="true"], textarea[aria-invalid="true"], select[aria-invalid="true"]',
  );
  if (!el) return false;
  // เลื่อนให้อยู่กลางจอ: บนมือถือไม่โดนแถบปุ่มที่ติดล่างจอบัง
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  el.focus({ preventScroll: true });
  return true;
}

/** รอให้ error วาดลงจอก่อน (ลองใหม่ทุกเฟรม สูงสุด maxFrames เฟรม) */
export function focusFirstInvalidWhenReady(root = document, maxFrames = 10) {
  let frame = 0;
  const attempt = () => {
    if (focusFirstInvalid(root) || ++frame >= maxFrames) return;
    requestAnimationFrame(attempt);
  };
  requestAnimationFrame(attempt);
}
