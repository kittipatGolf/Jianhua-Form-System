// ③ ชิ้นส่วนฟอร์ม: ประกอบจาก ② Core UI
// ชั้นนี้ import ได้จาก src/lib/*, src/components/ui และไฟล์ใน src/components/form/ เท่านั้น
// คอมโพเนนต์ที่รับ control + name ใช้กับ react-hook-form โดยตรง
// คอมโพเนนต์ที่รับ value + onChange ใช้กับ <Controller> หรือ state ธรรมดาได้

export { AddressGroup, type AddressGroupProps } from "./AddressGroup";
export { AgeDisplay, type AgeDisplayProps } from "./AgeDisplay";
export { BankAccountCard, type BankAccountCardProps } from "./BankAccountCard";
export { ConditionalUpload, type ConditionalUploadProps } from "./ConditionalUpload";
export { DocChecklistItem, type DocChecklistItemProps } from "./DocChecklistItem";
export { Field, type FieldProps, type FieldWidth } from "./Field";
export { type FieldControlProps } from "./field-a11y";
export { FooterActionBar, type DraftStatus, type FooterActionBarProps } from "./FooterActionBar";
export { FormRow, type FormRowProps } from "./FormRow";
export { FormSheet, type FormSheetProps } from "./FormSheet";
export { NameGroup, type NameGroupProps } from "./NameGroup";
export { PhotoUpload1in, type PhotoUpload1inProps } from "./PhotoUpload1in";
export {
  ReviewList,
  ReviewSection,
  type ReviewItem,
  type ReviewListProps,
  type ReviewSectionProps,
} from "./ReviewSection";
export { SectionCard, type SectionCardProps } from "./SectionCard";
export { SignatureField, type SignatureFieldProps, type SignatureValue } from "./SignatureField";
export {
  FileUploadProvider,
  UploadController,
  type UploadControllerProps,
  type UploadFn,
} from "./UploadController";
export {
  RadioWithOther,
  SelectWithOther,
  type RadioWithOtherProps,
  type SelectWithOtherProps,
} from "./WithOther";
