/**
 * เลื่อนจอไปช่องแรกที่ error (ตามลำดับในหน้า) แล้ว focus ช่องนั้น
 * ช่องที่ error ต้องมี aria-invalid="true" (Input, Select, Radio ในระบบตั้งให้แล้ว)
 * ต้องเรียกหลัง React วาด error ลงจอแล้ว (ถ้าไม่แน่ใจใช้ focusFirstInvalidWhenReady)
 *
 * @returns true ถ้าเจอช่องที่ error
 */
export function focusFirstInvalid(root: ParentNode = document): boolean {
  const el = root.querySelector<HTMLElement>(
    'input[aria-invalid="true"]:not([type="hidden"]), button[aria-invalid="true"], textarea[aria-invalid="true"], select[aria-invalid="true"]',
  );
  if (!el) return false;
  // เลื่อนให้อยู่กลางจอ: บนมือถือไม่โดนแถบปุ่มที่ติดล่างจอบัง
  el.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  el.focus({ preventScroll: true });
  return true;
}

/**
 * เหมือน focusFirstInvalid แต่รอให้ React วาด aria-invalid ลงจอก่อน (ลองใหม่ทุกเฟรม สูงสุด maxFrames เฟรม)
 * ใช้ใน callback ตอน validate ไม่ผ่าน เช่น handleSubmit(onValid, () => focusFirstInvalidWhenReady(formEl))
 */
export function focusFirstInvalidWhenReady(root: ParentNode = document, maxFrames = 10): void {
  let frame = 0;
  const attempt = () => {
    if (focusFirstInvalid(root) || ++frame >= maxFrames) return;
    requestAnimationFrame(attempt);
  };
  requestAnimationFrame(attempt);
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
