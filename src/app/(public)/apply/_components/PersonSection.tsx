"use client";

import { useEffect, useRef } from "react";
import { Controller, useFormState, useWatch } from "react-hook-form";
import { Input, Select } from "@/components/ui";
import {
  AddressGroup,
  FormRow,
  NameGroup,
  RadioWithOther,
  SectionCard,
  UploadController,
} from "@/components/form";
import { isDeceased } from "../_lib/schema/family";
import { useApply } from "./ApplyProvider";
import { OriginRow } from "./OriginRow";
import { useFormOptions } from "@/app/_components/application/useFormOptions";

const TITLE = { father: "ข้อมูลบิดา", mother: "ข้อมูลมารดา" } as const;

/** ข้อความใต้ช่องที่ไม่บังคับเมื่อบิดา/มารดาเสียชีวิต (Figma 82:10066) */
const OPTIONAL_HELPER = "ไม่จำเป็นต้องกรอก";

/**
 * S05 ข้อมูลบิดา / มารดา (Figma 137:6314)
 * เลือก "เสียชีวิต" แล้ว อาชีพ รายได้ และเบอร์โทร แสดง "(ถ้ามี)" และไม่บังคับ
 * ติ๊ก "ใช้ที่อยู่เดียวกับนักเรียน" แล้วคัดลอกที่อยู่ตามทะเบียนบ้านของนักเรียนมาแบบแก้ไม่ได้ (สำเนาทะเบียนบ้านยังบังคับ)
 */
export function PersonSection({ role, no }: { role: "father" | "mother"; no: number }) {
  const { form } = useApply();
  const { control, register, clearErrors } = form;
  const options = useFormOptions();
  const base = `family.${role}` as const;
  const { errors } = useFormState({ control, name: base });
  const e = errors.family?.[role];

  const lifeStatus = useWatch({ control, name: `${base}.lifeStatus` });
  const deceased = isDeceased(lifeStatus);
  const optionalWhenDeceased = deceased ? ("optional" as const) : true;
  const helper = deceased ? OPTIONAL_HELPER : undefined;

  // เปลี่ยนเป็น "เสียชีวิต": ช่องที่ไม่บังคับแล้วไม่ต้องค้าง error "กรุณากรอกข้อมูล"
  const wasDeceased = useRef(deceased);
  useEffect(() => {
    if (deceased && !wasDeceased.current) {
      clearErrors([`${base}.occupation`, `${base}.annualIncome`]);
      if (!form.getValues(`${base}.phone`)) clearErrors(`${base}.phone`);
    }
    wasDeceased.current = deceased;
  }, [deceased, base, clearErrors, form]);

  return (
    <SectionCard flush no={no} title={TITLE[role]}>
      <FormRow label="ชื่อ – นามสกุล" required group>
        <NameGroup control={control} name={`${base}.name`} prefixSet={role} />
      </FormRow>

      <FormRow label="เลขประจำตัวประชาชน 13 หลัก" required error={e?.idCard?.message}>
        {(p) => (
          <Input
            {...p}
            {...register(`${base}.idCard`)}
            mask="id13"
            inputMode="numeric"
            placeholder="x-xxxx-xxxxx-xx-x"
          />
        )}
      </FormRow>

      <FormRow label="สำเนาบัตรประจำตัวประชาชน" required error={e?.idCardFile?.message}>
        {(p) => <UploadController {...p} control={control} name={`${base}.idCardFile`} />}
      </FormRow>

      <OriginRow base={base} />

      <RadioWithOther
        control={control}
        name={`${base}.lifeStatus`}
        otherName={`${base}.lifeStatusOther`}
        label="สถานภาพ"
        required
        options={options?.lifeStatuses ?? []}
        variant="boxed"
        labelPosition="side"
      />

      <FormRow label="อาชีพ" required={optionalWhenDeceased} helper={helper} error={e?.occupation?.message}>
        {(p) => <Input {...p} {...register(`${base}.occupation`)} />}
      </FormRow>

      <FormRow label="รายได้ต่อปี" required={optionalWhenDeceased} helper={helper} error={e?.annualIncome?.message}>
        {(p) => (
          <Controller
            control={control}
            name={`${base}.annualIncome`}
            render={({ field }) => (
              <Select
                {...p}
                ref={field.ref}
                name={field.name}
                options={options?.annualIncomes ?? []}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          />
        )}
      </FormRow>

      <FormRow
        label="เบอร์โทรศัพท์ที่ติดต่อได้"
        required={optionalWhenDeceased}
        helper={helper}
        error={e?.phone?.message}
      >
        {(p) => (
          <Input
            {...p}
            {...register(`${base}.phone`)}
            mask="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="0xx-xxx-xxxx"
          />
        )}
      </FormRow>

      <FormRow label="ที่อยู่ตามทะเบียนบ้าน" required group divider={false}>
        <AddressGroup
          control={control}
          name={`${base}.address`}
          withUpload
          showSameAs
          sameAsSource="student.registeredAddress"
          sameAsReadOnly
          sameAsLabel="ใช้ที่อยู่เดียวกับนักเรียน"
        />
      </FormRow>
    </SectionCard>
  );
}
