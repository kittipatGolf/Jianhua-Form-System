"use client";

import { Controller, useFormState } from "react-hook-form";
import { Input, Select } from "@/components/ui";
import { FormRow, NameGroup, RadioWithOther, SectionCard } from "@/components/form";
import { useApply } from "./ApplyProvider";
import { PersonSection } from "./PersonSection";
import { useFormOptions } from "@/app/_components/application/useFormOptions";

/** S05 ขั้นที่ 3 ข้อมูลบิดา มารดา และผู้ปกครอง (Figma 137:6314) */
export function FamilyStep() {
  const { form } = useApply();
  const { control, register, getValues, setValue, clearErrors } = form;
  const options = useFormOptions();
  const { errors } = useFormState({ control, name: ["family.parentsStatus", "family.guardian.phone"] });

  /** เลือกบิดาหรือมารดาเป็นผู้ปกครอง → เติมชื่อและเบอร์ให้ (แก้ต่อได้) */
  const fillGuardian = (relation: string) => {
    if (relation !== "father" && relation !== "mother") return;
    const person = getValues(`family.${relation}`);
    setValue("family.guardian.name", { ...person.name }, { shouldDirty: true });
    setValue("family.guardian.phone", person.phone, { shouldDirty: true });
    clearErrors(["family.guardian.name", "family.guardian.phone"]);
  };

  return (
    <div className="flex flex-col pb-6">
      <SectionCard flush no={1} title="สถานภาพบิดา-มารดา">
        <FormRow
          label="สถานภาพปัจจุบันของบิดา-มารดา"
          required
          error={errors.family?.parentsStatus?.message}
          divider={false}
        >
          {(p) => (
            <Controller
              control={control}
              name="family.parentsStatus"
              render={({ field }) => (
                <Select
                  {...p}
                  ref={field.ref}
                  name={field.name}
                  options={options?.parentsStatuses ?? []}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          )}
        </FormRow>
      </SectionCard>

      <PersonSection role="father" no={2} />
      <PersonSection role="mother" no={3} />

      <SectionCard flush no={4} title="ข้อมูลผู้ปกครอง">
        <FormRow label="ชื่อ – นามสกุล" required group>
          <NameGroup control={control} name="family.guardian.name" prefixSet="guardian" />
        </FormRow>

        <RadioWithOther
          control={control}
          name="family.guardian.relation"
          otherName="family.guardian.relationOther"
          label="เกี่ยวข้องกับนักเรียนในฐานะ"
          required
          options={options?.guardianRelations ?? []}
          otherLabel="อื่น ๆ (โปรดระบุ)"
          variant="boxed"
          labelPosition="side"
          onValueChange={fillGuardian}
        />

        <FormRow
          label="เบอร์โทรศัพท์ที่ติดต่อได้"
          required
          error={errors.family?.guardian?.phone?.message}
          divider={false}
        >
          {(p) => (
            <Input
              {...p}
              {...register("family.guardian.phone")}
              mask="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="0xx-xxx-xxxx"
            />
          )}
        </FormRow>
      </SectionCard>
    </div>
  );
}
