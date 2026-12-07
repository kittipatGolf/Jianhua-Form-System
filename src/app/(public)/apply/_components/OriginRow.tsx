"use client";

import type { FieldPath } from "react-hook-form";
import type { ApplicationForm } from "@/types/application";
import type { Option } from "@/types/content";
import { FormRow, SelectWithOther } from "@/components/form";
import { useApply } from "./ApplyProvider";
import { useFormOptions } from "@/app/_components/application/useFormOptions";

type OriginKey = "ethnicity" | "nationality" | "religion";

/** เชื้อชาติ / สัญชาติ / ศาสนา (3 คอลัมน์ · มีตัวเลือก "อื่นๆ (ระบุ)") ของนักเรียน บิดา และมารดา */
export function OriginRow({ base }: { base: "student" | "family.father" | "family.mother" }) {
  const { form } = useApply();
  const options = useFormOptions();

  const select = (key: OriginKey, label: string, list: Option[] | undefined) => (
    <SelectWithOther
      control={form.control}
      name={`${base}.${key}` as FieldPath<ApplicationForm>}
      otherName={`${base}.${key}Other` as FieldPath<ApplicationForm>}
      label={label}
      required
      options={list ?? []}
      searchable
    />
  );

  return (
    <FormRow label="เชื้อชาติ / สัญชาติ / ศาสนา" required group>
      <div className="grid gap-x-gutter gap-y-4 md:grid-cols-3">
        {select("ethnicity", "เชื้อชาติ", options?.ethnicities)}
        {select("nationality", "สัญชาติ", options?.nationalities)}
        {select("religion", "ศาสนา", options?.religions)}
      </div>
    </FormRow>
  );
}
