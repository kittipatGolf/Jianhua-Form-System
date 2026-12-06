/**
 * ชิ้นส่วน zod schema ที่ใช้ซ้ำในฟอร์ม: ประกอบเป็น schema ของแต่ละหน้าได้เลย
 * ข้อความ error มาจาก ./messages ทั้งหมด
 *
 * test (node --experimental-strip-types) import ไฟล์นี้ผ่าน schema ของฟอร์มสมัคร
 * จึงใช้ path แบบ relative + .ts แทน "@/" (ยกเว้น import type ซึ่งถูกตัดทิ้งตอนรัน)
 */
import { z } from "zod";
import type { SignatureValue } from "@/types/application";
import { OTHER_VALUE } from "../data/prefixes.ts";
import { toYMD } from "../date.ts";
import { checkFile, describeAccept, isFileRef, isUploadedFile, type UploadedFile } from "../file.ts";
import { unmask } from "../mask.ts";
import { messages } from "./messages.ts";
import { isValidThaiId } from "./thai-id.ts";

/* ---------- ข้อความ / ตัวเลือก ---------- */

/** ข้อความบังคับกรอก (ตัดช่องว่างหัวท้ายก่อนตรวจ) */
export const requiredText = (message: string = messages.required) =>
  z.string().trim().min(1, message);

/** ข้อความไม่บังคับ */
export const optionalText = () => z.string().trim().optional();

/** ตัวเลือกบังคับ ("" = ยังไม่เลือก) */
export const requiredSelect = (message: string = messages.requiredSelect) =>
  z.string().min(1, message);

/* ---------- รูปแบบเฉพาะ ---------- */

/** เลขประจำตัวประชาชน 13 หลัก (รับแบบมีขีด) ตรวจ checksum · ใช้ unmask() ก่อนส่ง backend */
export const thaiIdSchema = () =>
  z
    .string()
    .refine((v) => unmask(v).length === 13, messages.id13Length)
    .refine((v) => unmask(v).length !== 13 || isValidThaiId(v), messages.id13Invalid);

/** เบอร์มือถือ 10 หลักขึ้นต้นด้วย 0 (รับแบบมีขีด) */
export const phoneSchema = () =>
  z.string().refine((v) => /^0\d{9}$/.test(unmask(v)), messages.phone);

/** รหัสไปรษณีย์ 5 หลัก */
export const postcodeSchema = () => z.string().trim().regex(/^\d{5}$/, messages.postcode);

/** วันที่ ISO "YYYY-MM-DD" จาก DatePicker ("" = เลือกไม่ครบ) */
export const dateSchema = () =>
  z
    .string()
    .min(1, messages.dateRequired)
    .refine((v) => toYMD(v) !== null, messages.dateInvalid);

/* ---------- ไฟล์ ---------- */

export type FileValue = File | UploadedFile | null;

/**
 * ไฟล์แนบ: File (เพิ่งเลือก) หรือ {name, url} (อัปโหลดแล้ว) หรือ null
 * รับ FileRef จาก api.uploadFile() ด้วย (ฟอร์มสมัครเก็บ FileRef ผ่าน UploadController)
 * ตรวจชนิดและขนาดซ้ำฝั่ง schema เผื่อค่าถูกตั้งโดยไม่ผ่าน FileUpload
 */
export const fileSchema = ({
  required = true,
  accept = ".jpg,.jpeg,.png,.pdf",
  maxSizeMB = 5,
  typeMessage,
  sizeMessage,
}: {
  required?: boolean;
  accept?: string;
  maxSizeMB?: number;
  typeMessage?: string;
  sizeMessage?: string;
} = {}) =>
  z.custom<FileValue>(
    (v) => v === null || v === undefined || v instanceof File || isUploadedFile(v) || isFileRef(v),
  )
    .superRefine((v, ctx) => {
      if (!v) {
        if (required) ctx.addIssue({ code: "custom", message: messages.requiredFile });
        return;
      }
      if (!(v instanceof File)) return;
      const problem = checkFile(v, accept, maxSizeMB);
      if (problem === "type")
        ctx.addIssue({
          code: "custom",
          message: typeMessage ?? messages.fileType(describeAccept(accept)),
        });
      if (problem === "size")
        ctx.addIssue({ code: "custom", message: sizeMessage ?? messages.fileSize(maxSizeMB) });
    });

/** รูปถ่าย 1 นิ้ว: JPG/PNG ไม่เกิน 5 MB */
export const photo1inSchema = (required = true) =>
  fileSchema({
    required,
    accept: ".jpg,.jpeg,.png",
    maxSizeMB: 5,
    typeMessage: messages.photo1in,
    sizeMessage: messages.photo1in,
  });

/* ---------- ลายมือชื่อ ---------- */

export type { SignatureValue };

export const signatureSchema = () =>
  z.custom<SignatureValue | null>().refine(
    (v) => (v?.mode === "draw" ? Boolean(v.dataUrl) : Boolean(v?.text.trim())),
    messages.signatureRequired,
  );

/* ---------- ตัวเลือก "อื่นๆ (ระบุ)" ---------- */

/**
 * บังคับกรอกช่อง "ระบุ" เฉพาะเมื่อเลือก OTHER_VALUE ใช้กับ .superRefine()
 * เช่น z.object({ religion, religionOther }).superRefine(refineOther("religion", "religionOther"))
 */
export function refineOther<K extends string, O extends string>(field: K, otherField: O) {
  return (data: Partial<Record<K | O, unknown>>, ctx: z.RefinementCtx) => {
    if (data[field] !== OTHER_VALUE) return;
    const other = data[otherField];
    if (typeof other !== "string" || !other.trim()) {
      ctx.addIssue({ code: "custom", path: [otherField], message: messages.requiredOther });
    }
  };
}

/**
 * ConditionalUpload: บังคับแนบไฟล์เมื่อตอบ "yes" ใช้กับ .superRefine()
 * เช่น z.object({ hasDoc: requiredSelect(), hasDocFile: fileSchema({ required: false }) })
 *        .superRefine(refineConditionalFile("hasDoc", "hasDocFile"))
 */
export function refineConditionalFile<K extends string, F extends string>(field: K, fileField: F) {
  return (data: Partial<Record<K | F, unknown>>, ctx: z.RefinementCtx) => {
    if (data[field] === "yes" && !data[fileField]) {
      ctx.addIssue({ code: "custom", path: [fileField], message: messages.requiredFile });
    }
  };
}

/* ---------- กลุ่มฟิลด์ ---------- */

/** NameGroup: { prefix, prefixOther, firstName, lastName } */
export const nameGroupSchema = () =>
  z
    .object({
      prefix: requiredSelect(),
      prefixOther: z.string().trim().optional(),
      firstName: requiredText(),
      lastName: requiredText(),
    })
    .superRefine(refineOther("prefix", "prefixOther"));

export type NameGroupValue = z.input<ReturnType<typeof nameGroupSchema>>;

/** ค่าเริ่มต้นของ NameGroup */
export const emptyName = (): NameGroupValue => ({
  prefix: "",
  prefixOther: "",
  firstName: "",
  lastName: "",
});

/**
 * AddressGroup: บ้านเลขที่ · หมู่ (ไม่บังคับ) · ตำบล · อำเภอ · จังหวัด · รหัสไปรษณีย์
 * - withUpload: บังคับแนบสำเนาทะเบียนบ้าน (houseRegFile)
 * - withSameAs: มี sameAs (ใช้ที่อยู่เดียวกับทะเบียนบ้าน) เมื่อเป็น true จะไม่ตรวจช่องในกลุ่มนี้ซ้ำ
 */
export const addressSchema = ({
  withUpload = false,
  withSameAs = false,
}: { withUpload?: boolean; withSameAs?: boolean } = {}) => {
  const required = requiredText();
  const select = requiredSelect();
  const postcode = postcodeSchema();
  const file = fileSchema();

  return z
    .object({
      houseNo: z.string(),
      moo: z.string().optional(),
      subdistrict: z.string(),
      district: z.string(),
      province: z.string(),
      postcode: z.string(),
      houseRegFile: z.custom<FileValue>().optional(),
      sameAs: z.boolean().optional(),
    })
    .superRefine((v, ctx) => {
      if (withSameAs && v.sameAs) return;
      const check = (key: keyof typeof v, schema: z.ZodType) => {
        const result = schema.safeParse(v[key]);
        if (!result.success)
          ctx.addIssue({ code: "custom", path: [key], message: result.error.issues[0].message });
      };
      check("houseNo", required);
      check("subdistrict", required);
      check("district", required);
      check("province", select);
      check("postcode", postcode);
      if (withUpload) check("houseRegFile", file);
    });
};

export type AddressValue = z.input<ReturnType<typeof addressSchema>>;

/** ค่าเริ่มต้นของ AddressGroup */
export const emptyAddress = (): AddressValue => ({
  houseNo: "",
  moo: "",
  subdistrict: "",
  district: "",
  province: "",
  postcode: "",
  houseRegFile: null,
  sameAs: false,
});
