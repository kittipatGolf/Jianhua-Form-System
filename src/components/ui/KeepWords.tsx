/**
 * ตัดบรรทัดเฉพาะตรงช่องว่าง: ใช้กับหัวเรื่องภาษาไทย ไม่ให้เบราว์เซอร์ตัดกลางคำ เช่น "ปีการ | ศึกษา"
 * (CSS word-break: keep-all ใช้กับภาษาไทยไม่ได้)
 * แต่ละช่วงเป็น inline-block กว้างไม่เกินกรอบ ช่วงที่ยาวเกินกรอบยังตัดบรรทัดภายในได้ตามปกติ
 */
export function KeepWords({ children }: { children: string }) {
  const parts = children.split(/(\s+)/);
  return (
    <>
      {parts.map((part, i) =>
        /^\s+$/.test(part) ? (
          part
        ) : part ? (
          <span key={i} className="inline-block max-w-full">
            {part}
          </span>
        ) : null,
      )}
    </>
  );
}
