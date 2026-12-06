/**
 * ไฟล์ที่อัปโหลดแล้ว: ฟอร์มและร่างเก็บ FileRef เท่านั้น ห้ามเก็บ File
 * url: mock = blob: URL (ใช้ได้เฉพาะแท็บเดิม) · http = URL จาก server
 */
export type FileRef = {
  id: string;
  name: string;
  /** ขนาด (bytes) */
  size: number;
  mime: string;
  url?: string;
};
