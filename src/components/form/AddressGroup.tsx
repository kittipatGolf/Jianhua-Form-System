"use client";

import { useEffect, type ReactNode } from "react";
import {
  useController,
  useWatch,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import { Checkbox, Input, Select } from "@/components/ui";
import { cx } from "@/lib/cx";
import { PROVINCE_OPTIONS } from "@/lib/data/provinces";
import { Field } from "./Field";
import { UploadController } from "./UploadController";

/** ฟิลด์ที่อยู่ที่คัดลอกได้ (ไม่รวมไฟล์และ sameAs) */
const ADDRESS_KEYS = ["houseNo", "moo", "subdistrict", "district", "province", "postcode"] as const;
type AddressKey = (typeof ADDRESS_KEYS)[number];
type AddressFields = Partial<Record<AddressKey, string>>;

export type AddressGroupProps<T extends FieldValues> = {
  /** control จาก useForm() */
  control: Control<T>;
  /**
   * path ของ object ที่อยู่ เช่น "contactAddress" → ใช้ฟิลด์ houseNo, moo, subdistrict,
   * district, province, postcode (+ houseRegFile, sameAs)
   * ค่าเริ่มต้นใช้ emptyAddress() และตรวจด้วย addressSchema() จาก "@/lib/validation/schemas"
   */
  name: FieldPath<T>;
  /** มีช่องแนบ "สำเนาทะเบียนบ้าน" (บังคับ) → ฟิลด์ houseRegFile · ใช้กับที่อยู่ตามทะเบียนบ้านเท่านั้น (ที่อยู่ติดต่อไม่มีช่องแนบ) */
  withUpload?: boolean;
  /**
   * มี checkbox "ใช้ที่อยู่เดียวกับทะเบียนบ้าน" → ฟิลด์ sameAs
   * ติ๊กแล้วคัดลอกค่าจาก sameAsSource ซ่อนช่อง และ schema ไม่ตรวจซ้ำ
   * ตอนส่ง backend ใช้ contactAddressPayload() จาก "@/lib/address" (ส่งที่อยู่ครบ + contactSameAsRegistered)
   * ยกเลิกติ๊กแล้วแสดงช่องพร้อมค่าที่คัดลอกมาให้แก้ต่อ
   */
  showSameAs?: boolean;
  /** path ของที่อยู่ต้นทาง (ใช้คู่กับ showSameAs) เช่น "houseRegAddress" */
  sameAsSource?: FieldPath<T>;
  /**
   * ติ๊ก sameAs แล้ว: false (ตั้งต้น) = ซ่อนช่องและแสดงสรุปที่อยู่ · true = แสดงช่องที่คัดลอกมาแบบแก้ไม่ได้
   * (ช่องแนบสำเนาทะเบียนบ้านยังแสดงและบังคับ) ใช้กับที่อยู่บิดา/มารดา "ใช้ที่อยู่เดียวกับนักเรียน"
   */
  sameAsReadOnly?: boolean;
  /** ข้อความของ checkbox (ตั้งต้น "ใช้ที่อยู่เดียวกับทะเบียนบ้าน") */
  sameAsLabel?: ReactNode;
  /** หัวข้อของกลุ่ม (แสดงเป็น legend) */
  legend?: ReactNode;
  /** prefix ของ id (ไม่ส่งใช้ name) */
  id?: string;
  className?: string;
};

/**
 * ที่อยู่: บ้านเลขที่ · หมู่ (ไม่บังคับ) · ตำบล · อำเภอ · จังหวัด (ค้นหาได้) · รหัสไปรษณีย์ 5 หลัก
 * เรียง 3 คอลัมน์บน desktop · ไม่มี dropdown ตำบล/อำเภอแบบผูกกัน (กรอกเป็นข้อความ)
 */
export function AddressGroup<T extends FieldValues>({
  control,
  name,
  withUpload = false,
  showSameAs = false,
  sameAsSource,
  sameAsReadOnly = false,
  sameAsLabel = "ใช้ที่อยู่เดียวกับทะเบียนบ้าน",
  legend,
  id,
  className,
}: AddressGroupProps<T>) {
  const path = (key: string) => `${name}.${key}` as FieldPath<T>;
  const baseId = (id ?? name).replace(/\./g, "-");

  // controller ของทุกช่องอยู่ระดับบนสุด เพื่อให้คัดลอกค่าได้แม้ช่องถูกซ่อน
  const fields = {
    houseNo: useController({ control, name: path("houseNo") }),
    moo: useController({ control, name: path("moo") }),
    subdistrict: useController({ control, name: path("subdistrict") }),
    district: useController({ control, name: path("district") }),
    province: useController({ control, name: path("province") }),
    postcode: useController({ control, name: path("postcode") }),
  } satisfies Record<AddressKey, unknown>;

  const sameAs = Boolean(useWatch({ control, name: path("sameAs") }));
  const synced = Boolean(showSameAs && sameAsSource && sameAs);
  const hidden = synced && !sameAsReadOnly;
  const locked = synced && sameAsReadOnly;

  const applyAddress = (source: AddressFields | undefined) => {
    for (const key of ADDRESS_KEYS) fields[key].field.onChange(source?.[key] ?? "");
  };

  const text = (key: AddressKey, label: string, opts: { required?: boolean; inputMode?: "numeric"; maxLength?: number; autoComplete?: string } = {}) => {
    const { field, fieldState } = fields[key];
    return (
      <Field
        id={`${baseId}-${key}`}
        label={label}
        required={opts.required === false ? "optional" : true}
        error={fieldState.error?.message}
      >
        {(p) => (
          <Input
            {...p}
            ref={field.ref}
            name={field.name}
            value={(field.value as string | undefined) ?? ""}
            onChange={field.onChange}
            onBlur={field.onBlur}
            readOnly={locked}
            inputMode={opts.inputMode}
            maxLength={opts.maxLength}
            autoComplete={opts.autoComplete}
          />
        )}
      </Field>
    );
  };

  const province = fields.province;

  const body = (
    <div className="flex flex-col gap-4">
      {showSameAs && sameAsSource && (
        <SameAsToggle
          control={control}
          name={path("sameAs")}
          source={sameAsSource}
          label={sameAsLabel}
          onSync={applyAddress}
        />
      )}

      {hidden ? (
        <AddressSummary control={control} source={sameAsSource as FieldPath<T>} />
      ) : (
        <>
          <div className="grid gap-x-gutter gap-y-4 md:grid-cols-3">
            {text("houseNo", "บ้านเลขที่")}
            {text("moo", "หมู่", { required: false })}
            {text("subdistrict", "ตำบล/แขวง")}
            {text("district", "อำเภอ/เขต")}
            <Field
              id={`${baseId}-province`}
              label="จังหวัด"
              required
              error={province.fieldState.error?.message}
            >
              {(p) => (
                <Select
                  {...p}
                  ref={province.field.ref}
                  name={province.field.name}
                  options={PROVINCE_OPTIONS}
                  searchable
                  disabled={locked}
                  value={(province.field.value as string | undefined) ?? ""}
                  onChange={province.field.onChange}
                  onBlur={province.field.onBlur}
                />
              )}
            </Field>
            {text("postcode", "รหัสไปรษณีย์", {
              inputMode: "numeric",
              maxLength: 5,
              autoComplete: "postal-code",
            })}
          </div>
          {withUpload && (
            <HouseRegUpload control={control} name={path("houseRegFile")} id={`${baseId}-house-reg`} />
          )}
        </>
      )}
    </div>
  );

  if (!legend) return <div className={className}>{body}</div>;
  return (
    <fieldset className={cx("min-w-0", className)}>
      <legend className="mb-3 text-body-medium text-text">{legend}</legend>
      {body}
    </fieldset>
  );
}

/** checkbox "ใช้ที่อยู่เดียวกับทะเบียนบ้าน": ติ๊กอยู่ = คัดลอกค่าจากต้นทางตลอดเวลา */
function SameAsToggle<T extends FieldValues>({
  control,
  name,
  source,
  label,
  onSync,
}: {
  control: Control<T>;
  name: FieldPath<T>;
  source: FieldPath<T>;
  label: ReactNode;
  onSync: (source: AddressFields | undefined) => void;
}) {
  const {
    field: { ref, name: fieldName, value, onChange, onBlur },
  } = useController({ control, name });
  const sourceValue = useWatch({ control, name: source }) as AddressFields | undefined;
  const checked = Boolean(value);
  const sourceKey = JSON.stringify(ADDRESS_KEYS.map((k) => sourceValue?.[k] ?? ""));

  // ติ๊กอยู่และต้นทางเปลี่ยน → คัดลอกตาม (sourceKey แทน object ที่เปลี่ยน reference ทุก render)
  useEffect(() => {
    if (checked) onSync(sourceValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checked, sourceKey]);

  return (
    <Checkbox
      ref={ref}
      name={fieldName}
      label={label}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      onBlur={onBlur}
    />
  );
}

/** สรุปที่อยู่ที่คัดลอกมา (แสดงแทนช่องกรอกระหว่างติ๊ก "ใช้ที่อยู่เดียวกับ...") */
function AddressSummary<T extends FieldValues>({
  control,
  source,
}: {
  control: Control<T>;
  source: FieldPath<T>;
}) {
  const v = (useWatch({ control, name: source }) ?? {}) as AddressFields;
  const parts = [
    v.houseNo,
    v.moo && `หมู่ ${v.moo}`,
    v.subdistrict && `ต./แขวง ${v.subdistrict}`,
    v.district && `อ./เขต ${v.district}`,
    v.province && `จ. ${v.province}`,
    v.postcode,
  ].filter(Boolean);
  return (
    <p className="bg-surface-muted px-4 py-3 text-secondary text-text-muted rounded-card">
      {parts.length ? parts.join(" ") : "ยังไม่ได้กรอกที่อยู่ตามทะเบียนบ้าน"}
    </p>
  );
}

/** ช่องแนบสำเนาทะเบียนบ้าน (บังคับ) · ใต้ <FileUploadProvider> อัปโหลดทันทีและเก็บ FileRef */
function HouseRegUpload<T extends FieldValues>({
  control,
  name,
  id,
}: {
  control: Control<T>;
  name: FieldPath<T>;
  id: string;
}) {
  const { fieldState } = useController({ control, name });
  return (
    <Field id={id} label="สำเนาทะเบียนบ้าน" required error={fieldState.error?.message}>
      {(p) => <UploadController {...p} control={control} name={name} accept=".jpg,.jpeg,.png,.pdf" maxSizeMB={5} />}
    </Field>
  );
}
