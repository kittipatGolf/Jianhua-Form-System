/**
 * สร้างและดาวน์โหลดไฟล์ CSV (ใช้ใน browser)
 * ใส่ UTF-8 BOM ไว้หน้าไฟล์ให้ Excel อ่านภาษาไทยถูก · ขึ้นบรรทัดด้วย CRLF ตาม RFC 4180
 */

const BOM = "\uFEFF";

function escapeCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** แถวแรกเป็นหัวคอลัมน์ */
export function toCsv(rows: readonly (readonly (string | number | null | undefined)[])[]): string {
  return BOM + rows.map((row) => row.map(escapeCell).join(",")).join("\r\n");
}

/** ดาวน์โหลดข้อความ CSV เป็นไฟล์ชื่อ filename */
export function downloadCsv(filename: string, csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
