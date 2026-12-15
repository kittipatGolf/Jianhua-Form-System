# CMS · Behavior / States / Props (ฉบับบางส่วน)

> **Source:** Figma `ydXW5zemx8xO7CGPpBbmHE`, pages "09 CMS · Desktop" and "10 CMS · States".
>
> **How behavior was worked out:** by comparing before/after frame pairs and reading the C1–C7 notes. Prototype links were not opened.
>
> The "10 CMS · States" page carries this note: "ข้อความทุกจุดในหน้านี้ทีมเขียนเอง (ทีมเสนอ) รอ PO อ่านอีกรอบ"
>
> **Status:**
> - Read so far: A01, A01b, A05–A05f, A06–A06e, C1–C7, and the upper half of A07.
> - Not read yet (usage limit reached): A07b, A08*, A09*, A10*, A11*, A12*, A13*. Do not infer anything from them.

---

## A01 · เข้าสู่ระบบ (172:3) / A01b ผิดพลาด (229:18572) = C1

**Default screen**
- Card title: "เข้าสู่ระบบหลังบ้าน"
- Subtitle: "สำหรับเจ้าหน้าที่ระบบรับสมัครนักเรียน"
- อีเมล, placeholder "name@jianhua.ac.th"
- รหัสผ่าน, placeholder "กรอกรหัสผ่าน"
- Primary button: "เข้าสู่ระบบ"
- Footer: "ลืมรหัสผ่าน ติดต่อผู้ดูแลระบบของโรงเรียน" — plain text, not a link

**Error (C1)** — "A01 · กรอกอีเมลหรือรหัสผ่านผิด แสดงกล่องแจ้งเหนือช่อง ไม่บอกว่าผิดช่องไหน"
- A red alert box appears between the subtitle and the fields.
- Alert text: "อีเมลหรือรหัสผ่านไม่ถูกต้อง ลองอีกครั้ง หรือติดต่อผู้ดูแลระบบ"
- The fields do not turn red and keep the values the user typed.

**Other**
- Where the user lands after a successful login: ไม่มีในดีไซน์ (probably ภาพรวม, but this is not confirmed).
- Loading and disabled states of the button: ไม่มีในดีไซน์.

---

## A05 · ตรวจสลิป (188:3271)

**Page header**
- Title: "ตรวจสลิป"
- Description: "รอตรวจ {n} ใบ · เรียงจากส่งก่อน"
- Sorted oldest first.

**Filters**
- Search box: "ค้นหาชื่อ หรือเลขที่ใบสมัคร"
- "ทุกระดับชั้น"
- "สถานะ: รอตรวจสลิป"
- "ทุกวันที่ส่งสลิป"

**Table**
- Columns: เลขที่ใบสมัคร | ชื่อนักเรียน | ระดับชั้น | ส่งสลิปเมื่อ | สถานะ
- Each row ends with a secondary button "ตรวจสอบ", which opens popup A05b.
- Footer: "แสดง 1–8 จาก {total} รายการ" with pagination.
- The ตรวจสลิป badge in the sidebar equals {n}.

### A05b · Popup ตรวจสลิป (190:3712)

**Header**
- "{เลขที่} · {ชื่อ}"
- Badge "รอตรวจสลิป"
- × closes the popup.

**Slip image (left)**
- Placeholder: "ภาพสลิป · คลิกเพื่อขยาย"
- What the enlarged view looks like: ไม่มีในดีไซน์

**Details (right)**
- ยอดที่ต้องชำระ
- บัญชีปลายทาง
- แนบสลิปเมื่อ
- ผู้ปกครอง (ชื่อ · เบอร์)

**Note field**
- Label: "หมายเหตุ (ถ้ามี)"
- Placeholder: "ถ้าไม่ผ่าน ระบุเหตุผล เช่น ยอดเงินไม่ตรง"

**Info callout**
- "ระบบไม่แจ้งผู้ปกครองอัตโนมัติ ถ้าสลิปไม่ผ่าน เจ้าหน้าที่โทรแจ้งตามเบอร์ด้านบน"

**Buttons**
- "สลิปไม่ผ่าน" — secondary
- "สลิปผ่าน" — primary

**What happens on click**

| Action | Result |
|---|---|
| "สลิปผ่าน" (A05e 217:17088) | The popup closes and you stay on A05. The row disappears, {n} goes down by 1, the sidebar badge goes down by 1, and toast "สลิปผ่านแล้ว · {เลขที่}" appears. |
| "สลิปไม่ผ่าน" with an empty note (A05c 205:5873 = C3) | Nothing is saved. The label becomes "หมายเหตุ *", the field turns red, and the error "กรุณาระบุเหตุผลที่สลิปไม่ผ่าน" appears. |
| "สลิปไม่ผ่าน" with a note (A05c2 229:17325, then A05f 229:17695) | The popup closes, the row disappears, the counts go down by 1, and toast "บันทึกสลิปไม่ผ่านแล้ว · {เลขที่}" appears. |
| × | Closes the popup. Whether this asks for confirmation: ไม่มีในดีไซน์ |

- Where a rejected slip goes afterwards (for example, whether it shows up again when the parent re-uploads): ไม่มีในดีไซน์
- Loading and empty-list states: ไม่มีในดีไซน์ (C2 is the empty state for A03 only)

---

## A06 · รับมอบตัว (188:3879)

**Page header**
- Title: "รับมอบตัว"
- Description: "สลิปผ่านแล้ว รอเจ้าหน้าที่ลงชื่อรับมอบตัว {n} ใบ"

**Filters**
- Search box: "ค้นหาชื่อ หรือเลขที่ใบสมัคร"
- "ทุกระดับชั้น"
- "สถานะ: รอรับมอบตัว"
- "ทุกวันที่ลงชื่อ"

**Table**
- Columns: เลขที่ใบสมัคร | ชื่อนักเรียน | ระดับชั้น | ผู้ปกครองลงชื่อเมื่อ | สถานะ (badge "สลิปผ่าน")
- Each row ends with a secondary button "รับมอบตัว", which opens A06b.

### A06b · Popup รับมอบตัว (190:3841)

**Header**
- "รับมอบตัว · {เลขที่} · {ชื่อ}"
- Badge "สลิปผ่าน"
- × button

**Left column: "ส่วนของผู้ปกครอง"** (read only)
- ข้าพเจ้า
- เกี่ยวข้องเป็น
- วันที่ลงชื่อ
- Signature box "ลายมือชื่อผู้ปกครอง", placeholder "ภาพลายเซ็นที่ผู้ปกครองวาดไว้"

**Right column: "ส่วนของเจ้าหน้าที่"**
- "ผู้รับมอบตัว *" — input; the example is pre-filled with the staff name "สมใจ ใจดี"
- "วันที่รับมอบตัว" — read only, shows today's date in a gray box
- "ลงชื่อผู้รับมอบตัว *" — dashed signature pad, placeholder "เซ็นชื่อในกรอบนี้"
- Link "ล้าง" clears the pad.

**Footer**
- Primary button "✓ บันทึกการรับมอบตัว"

**What happens on click**
- "บันทึกการรับมอบตัว" (A06e 237:18170):
  - The popup closes.
  - The row disappears and the count goes 5 → 4: "แสดง 1–4 จาก 4 รายการ"; the sidebar badge goes down.
  - Toast: "บันทึกการรับมอบตัวแล้ว · {เลขที่}"
- Error when the signature or name is missing: ไม่มีในดีไซน์
- Whether the button is disabled before signing: ไม่มีในดีไซน์

---

## A07 · รอบรับสมัคร (174:1199) — top half only

**Page header**
- Breadcrumb and title: "รอบรับสมัคร"
- Description: "แต่ละรอบมีการตั้งค่าและฟอร์มของตัวเอง"
- Primary button: "+ สร้างรอบใหม่"

**Info callout**
- "สร้างรอบใหม่ระบบจะคัดลอกการตั้งค่าและฟอร์มจากรอบล่าสุดมาให้ แก้ได้จนกว่า…"
- The end of this sentence is cut off and has not been read.

**Table**
- Columns: ปีการศึกษา | ช่วงเปิดรับสมัคร | ใบสมัคร | ฟอร์ม | สถานะรอบ | 👁 icon

| ปีการศึกษา | ช่วงเปิดรับสมัคร | ใบสมัคร | ฟอร์ม | สถานะรอบ |
|---|---|---|---|---|
| 2571 | 1 ธ.ค. 2570 – 31 ม.ค. 2571 | 0 | ฉบับร่าง | ฉบับร่าง |
| 2570 | 1 ธ.ค. 2569 – 31 ม.ค. 2570 | 128 | ล็อกแล้ว (มีผู้สมัคร) | เปิดรับสมัคร |
| 2569 | 1 ธ.ค. 2568 – 31 ม.ค. 2569 | 214 | ล็อกแล้ว (มีผู้สมัคร) | ปิดรับแล้ว |

- The ฟอร์ม and สถานะรอบ badges were read at fit zoom, so check them against the image again.
- "+ สร้างรอบใหม่" and 👁 are probably linked to A07b and A08, but those frames have not been read yet.

---

## A09 / A11 states found on the States page (C4–C7)

**C4 · Confirm publish** — "A09/A11 · กด "เผยแพร่ฟอร์ม" แล้วถามยืนยัน เพราะเมื่อมีผู้สมัครแล้วจะแก้ไม่ได้"
- Modal title: "เผยแพร่ฟอร์มปีการศึกษา {ปี}"
- Body: "ฟอร์มจะใช้ได้เมื่อเปิดรับสมัคร และจะถูกล็อกทันทีที่มีผู้สมัครคนแรก ถ้าต้องแก้หลังจากนั้นต้องสร้างเวอร์ชันใหม่"
- Buttons: "กลับไปแก้" (secondary, closes the modal) and "เผยแพร่" (primary)
- What happens after "เผยแพร่" (toast, badge): not read yet

**C5 · Form locked** — "A09 ของรอบที่มีผู้สมัครแล้ว · ช่องทั้งหมดอ่านได้อย่างเดียว แสดงกล่องนี้เหนือ editor"
- Orange callout title: "ฟอร์มนี้ล็อกแล้ว"
- Text: "รอบปีการศึกษา {ปี} มีผู้สมัครแล้ว {n} คน จึงแก้ฟอร์มนี้ไม่ได้ ถ้าจำเป็นต้องแก้ให้สร้างเวอร์ชันใหม่ ใบสมัครเดิมยังผูกกับเวอร์ชันเดิม"
- Button: "+ สร้างเวอร์ชันใหม่"

**C6 · Core field** — "A09 · ช่องที่มีกุญแจ ลบและเปลี่ยนชนิดไม่ได้ แก้ได้แค่ชื่อช่องกับข้อความช่วย"
- Panel title: "ตั้งค่าช่อง · {ชื่อช่อง}"
- "ลบช่อง" is disabled.
- Info callout: "ช่องหลักใช้ใน PDF ใบสมัคร การค้นหา และไฟล์ Excel จึงลบหรือเปลี่ยนชนิดไม่ได้"
- "ชนิดช่อง *" select is disabled.
- "ชื่อช่อง *" and "ข้อความช่วย (ถ้ามี)" can be edited.
- "บังคับกรอก" switch is disabled, with hint "ช่องหลักบังคับเสมอ (PO ยืนยัน 2.2)"

**C7 · Add field** — "A09 · กด "เพิ่มช่อง" ใต้ขั้นตอนไหน ช่องใหม่ไปอยู่ท้ายขั้นนั้น แล้วเปิดแผงตั้งค่าช่องให้ทันที"
- Card title: "เลือกชนิดช่อง"
- Nine field types in a 3×3 grid:
  - ข้อความ
  - ตัวเลข
  - dropdown
  - เลือกได้ 1 ข้อ
  - เลือกได้หลายข้อ
  - วันที่
  - เบอร์โทร
  - อัปโหลดไฟล์
  - กลุ่มที่อยู่

---

## TypeScript props

```ts
// ---------- Shared ----------
export type ToastProps = {
  open: boolean;
  message: string;            // "สลิปผ่านแล้ว · JH2570-000123"
  icon?: 'check-circle';      // only this icon appears in the design
  onClose?: () => void;       // auto-hide timing: ไม่มีในดีไซน์
};

export type ConfirmDialogProps = {
  open: boolean;
  title: string;              // "เผยแพร่ฟอร์มปีการศึกษา 2571"
  description: string;
  cancelLabel: string;        // "กลับไปแก้"
  confirmLabel: string;       // "เผยแพร่"
  confirmLoading?: boolean;   // ไม่มีในดีไซน์ (เผื่อไว้)
  onCancel: () => void;
  onConfirm: () => void;
};

export type CalloutProps = {
  variant: 'info' | 'warning' | 'error';  // info = A05b/C6, warning = C5, error = C1
  title?: string;                          // "ฟอร์มนี้ล็อกแล้ว"
  children: React.ReactNode;
  action?: { label: string; onClick: () => void }; // "+ สร้างเวอร์ชันใหม่"
};

// ---------- A01 ----------
export type LoginFormProps = {
  email: string;
  password: string;
  error?: string;             // "อีเมลหรือรหัสผ่านไม่ถูกต้อง ลองอีกครั้ง หรือติดต่อผู้ดูแลระบบ"
  loading?: boolean;          // ไม่มีในดีไซน์
  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: () => void;
};

// ---------- A05 / A06 list ----------
export type QueueRow = {
  id: string;                 // "JH2570-000123"
  studentName: string;
  level: string;              // "ประถมศึกษาปีที่ 1"
  submittedAt: string;        // A05: ส่งสลิปเมื่อ / A06: ผู้ปกครองลงชื่อเมื่อ
  status: 'slip-pending' | 'slip-approved';
};

export type QueuePageProps = {
  kind: 'slip' | 'handover';
  pendingCount: number;       // "รอตรวจ 12 ใบ" / "… รอเจ้าหน้าที่ลงชื่อรับมอบตัว 5 ใบ"
  rows: QueueRow[];
  total: number;
  page: number;
  pageSize: number;           // 8
  onPageChange: (p: number) => void;
  onRowAction: (id: string) => void; // "ตรวจสอบ" | "รับมอบตัว"
};

// ---------- A05b ----------
export type SlipReviewModalProps = {
  open: boolean;
  applicationId: string;
  studentName: string;
  slipUrl?: string;
  amount: number;             // 100
  bankAccount: string;        // "โรงเรียนเจี้ยนหัว · 2001815280"
  uploadedAt: string;         // "3 ธ.ค. 2569 · 14:26"
  guardian: { name: string; phone: string };
  note: string;
  noteError?: string;         // "กรุณาระบุเหตุผลที่สลิปไม่ผ่าน" → label เป็น "หมายเหตุ *"
  onNoteChange: (v: string) => void;
  onSlipClick?: () => void;   // ขยายภาพ: ไม่มีในดีไซน์
  onApprove: () => void;      // ปิด popup + toast "สลิปผ่านแล้ว · {id}"
  onReject: () => void;       // ถ้า note ว่าง → set noteError; ไม่งั้นปิด + toast "บันทึกสลิปไม่ผ่านแล้ว · {id}"
  onClose: () => void;
};

// ---------- A06b ----------
export type HandoverModalProps = {
  open: boolean;
  applicationId: string;
  studentName: string;
  guardian: {
    name: string;
    relation: string;
    signedAt: string;
    signatureUrl?: string;
  };
  receiverName: string;       // "ผู้รับมอบตัว *"
  receivedDate: string;       // read-only
  staffSignature: string | null; // dataURL
  onReceiverNameChange: (v: string) => void;
  onSignatureChange: (v: string | null) => void;
  onClearSignature: () => void;  // "ล้าง"
  onSubmit: () => void;          // ปิด + toast "บันทึกการรับมอบตัวแล้ว · {id}"
  onClose: () => void;
};

// ---------- A07 ----------
export type AdmissionRound = {
  year: number;               // 2571
  openRange: string;          // "1 ธ.ค. 2570 – 31 ม.ค. 2571"
  applicationCount: number;
  formStatus: 'form-draft' | 'form-locked';
  roundStatus: 'round-draft' | 'round-open' | 'round-closed';
};

export type RoundListPageProps = {
  rounds: AdmissionRound[];
  onCreateRound: () => void;  // "+ สร้างรอบใหม่"
  onView: (year: number) => void;
};

// ---------- A09 (from C5–C7) ----------
export type FieldType =
  | 'text' | 'number' | 'dropdown' | 'radio' | 'checkbox'
  | 'date' | 'phone' | 'file' | 'address';

export type FieldTypePickerProps = {
  open: boolean;
  onSelect: (t: FieldType) => void; // field is added at the end of the step, then the settings panel opens
  onClose: () => void;
};

export type FieldSettingsPanelProps = {
  field: {
    id: string;
    type: FieldType;
    label: string;
    helpText?: string;
    required: boolean;
    isCore: boolean;          // มีกุญแจ
  };
  readOnly?: boolean;         // ฟอร์มล็อก (C5)
  onChange: (patch: Partial<FieldSettingsPanelProps['field']>) => void;
  onDelete: () => void;       // disabled เมื่อ isCore
};
// when isCore: delete, type and required are disabled; required is always true

export type LockedFormBannerProps = {
  year: number;
  applicantCount: number;
  onCreateVersion: () => void;
};
```
