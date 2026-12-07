"use client";

import { Controller, useFormState, useWatch } from "react-hook-form";
import { DatePicker, Input, Select } from "@/components/ui";
import {
  AddressGroup,
  AgeDisplay,
  ConditionalUpload,
  FormRow,
  NameGroup,
  SectionCard,
  UploadController,
} from "@/components/form";
import { HAS_ID_CARD_LABELS, NAME_CHANGE_LABELS } from "@/app/_components/application/options";
import { useApply } from "./ApplyProvider";
import { OriginRow } from "./OriginRow";
import { useFormOptions } from "@/app/_components/application/useFormOptions";

/** ISO "YYYY-MM-DD" → Date เวลาเที่ยงคืนตามเวลาเครื่อง (new Date(iso) จะได้เวลา UTC) */
const localDate = (iso: string) => (iso ? new Date(`${iso}T00:00:00`) : undefined);

/** S04 ขั้นที่ 2 ข้อมูลนักเรียน (Figma 67:3029) */
export function StudentStep() {
  const { form } = useApply();
  const { control, register } = form;
  const options = useFormOptions();
  const { errors } = useFormState({ control, name: "student" });
  const e = errors.student;
  const [birthDate, applicationDate] = useWatch({ control, name: ["student.birthDate", "general.applicationDate"] });

  return (
    <div className="flex flex-col pb-6">
      <SectionCard flush no={1} title="ข้อมูลส่วนตัว">
        <FormRow label="รูปชุดนักเรียน 1 นิ้ว" required error={e?.photo?.message}>
          {(p) => <UploadController {...p} control={control} name="student.photo" kind="photo1in" />}
        </FormRow>

        <FormRow label="ชื่อ – นามสกุล" required group>
          <NameGroup control={control} name="student.name" prefixSet="student" />
        </FormRow>

        <FormRow label="วันเกิด" required error={e?.birthDate?.message}>
          {(p) => (
            <Controller
              control={control}
              name="student.birthDate"
              render={({ field }) => (
                <DatePicker
                  {...p}
                  ref={field.ref}
                  name={field.name}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          )}
        </FormRow>

        <FormRow label="อายุ" helper="คำนวณจากวันเกิด">
          {(p) => (
            <AgeDisplay
              id={p.id}
              aria-describedby={p["aria-describedby"]}
              birthDate={birthDate}
              at={localDate(applicationDate)}
            />
          )}
        </FormRow>

        <FormRow label="กลุ่มเลือด" required error={e?.bloodType?.message}>
          {(p) => (
            <Controller
              control={control}
              name="student.bloodType"
              render={({ field }) => (
                <Select
                  {...p}
                  ref={field.ref}
                  name={field.name}
                  options={options?.bloodTypes ?? []}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          )}
        </FormRow>

        <FormRow label="โรคประจำตัว" helper="ถ้าไม่มี เว้นว่างได้" divider={false}>
          {(p) => <Input {...p} {...register("student.medicalConditions")} />}
        </FormRow>
      </SectionCard>

      <SectionCard flush no={2} title="บัตรประชาชนและเอกสาร">
        <FormRow label="เลขประจำตัวประชาชน 13 หลัก" required error={e?.idCard?.message}>
          {(p) => (
            <Input
              {...p}
              {...register("student.idCard")}
              mask="id13"
              inputMode="numeric"
              placeholder="x-xxxx-xxxxx-xx-x"
            />
          )}
        </FormRow>

        <ConditionalUpload
          control={control}
          name="student.hasIdCard"
          fileName="student.idCardFile"
          label="บัตรประจำตัวประชาชน"
          yesLabel={HAS_ID_CARD_LABELS.yes}
          noLabel={HAS_ID_CARD_LABELS.no}
          uploadLabel="สำเนาบัตรประจำตัวประชาชน"
          labelPosition="side"
          variant="boxed"
        />

        <FormRow label="สำเนาสูติบัตรนักเรียน" required error={e?.birthCertFile?.message} divider={false}>
          {(p) => <UploadController {...p} control={control} name="student.birthCertFile" />}
        </FormRow>
      </SectionCard>

      <SectionCard flush no={3} title="ที่อยู่">
        <FormRow label="ที่อยู่ตามทะเบียนบ้าน" required group>
          <AddressGroup control={control} name="student.registeredAddress" withUpload />
        </FormRow>

        <FormRow label="ที่อยู่ที่สามารถติดต่อได้" required group divider={false}>
          <AddressGroup
            control={control}
            name="student.contactAddress"
            showSameAs
            sameAsSource="student.registeredAddress"
          />
        </FormRow>
      </SectionCard>

      <SectionCard flush no={4} title="ข้อมูลเพิ่มเติม">
        <OriginRow base="student" />

        <ConditionalUpload
          control={control}
          name="student.hasNameChange"
          fileName="student.nameChangeFile"
          label="นักเรียนเคยเปลี่ยนชื่อ – นามสกุลหรือไม่"
          yesLabel={NAME_CHANGE_LABELS.yes}
          noLabel={NAME_CHANGE_LABELS.no}
          uploadLabel="หลักฐานการเปลี่ยนชื่อ – นามสกุล"
          labelPosition="side"
          variant="boxed"
        />
      </SectionCard>
    </div>
  );
}
