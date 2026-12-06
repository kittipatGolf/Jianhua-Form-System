/**
 * class ร่วมของช่องกรอก (Input, ปุ่มเปิด Select) ให้ทุกสถานะหน้าตาตรงกัน
 * default · focus · filled · error (aria-invalid) · disabled · read-only
 */
export const controlClass = [
  "focus-ring block w-full min-h-control rounded-input border border-border-field bg-surface",
  "px-3 text-input text-text transition-colors",
  "placeholder:text-text-muted",
  "focus-visible:border-primary-text",
  "aria-invalid:border-danger",
  "disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-text-muted",
].join(" ");

/** สถานะอ่านอย่างเดียว: ใช้กับ <input readOnly> (ไม่รวม disabled) */
export const readOnlyClass =
  "read-only:not-disabled:border-border read-only:not-disabled:bg-surface-muted";
