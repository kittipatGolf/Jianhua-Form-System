"use client";

import { useEffect, useState } from "react";
import { Controller, useFormState, useWatch } from "react-hook-form";
import type { GradeLevelOption } from "@/types/content";
import { content } from "@/lib/content";
import { formatThaiDate, todayISO } from "@/lib/date-th";
import { getFormOptions } from "@/api";
import { Input, Select } from "@/components/ui";
import { FormRow } from "@/components/form";
import { levelHasGrades } from "../_lib/steps";
import { useApply } from "./ApplyProvider";

/** S03 ขั้นที่ 1 ข้อมูลทั่วไป (Figma 68:729): วันที่สมัคร (ระบบใส่ให้) · ระดับชั้น → ชั้น */
export function GeneralStep() {
  const { form, ready } = useApply();
  const { control, setValue, clearErrors } = form;
  const [levels, setLevels] = useState<GradeLevelOption[]>([]);

  const [gradeLevel, applicationDate] = useWatch({
    control,
    name: ["general.gradeLevel", "general.applicationDate"],
  });
  const { errors } = useFormState({ control, name: ["general.gradeLevel", "general.grade"] });
  const levelError = errors.general?.gradeLevel?.message;
  const gradeError = errors.general?.grade?.message;

  useEffect(() => {
    let cancelled = false;
    getFormOptions().then(
      (o) => !cancelled && setLevels(o.gradeLevels),
      () => {}, // โหลดไม่ได้: Select ว่าง ผู้ใช้ refresh ได้
    );
    return () => {
      cancelled = true;
    };
  }, []);

  // วันที่สมัคร = วันนี้เสมอ (ตั้งหลังตอบเรื่องร่างแล้ว ไม่ให้ร่างเขียนทับ)
  useEffect(() => {
    if (!ready) return;
    const today = todayISO();
    if (form.getValues("general.applicationDate") !== today) {
      setValue("general.applicationDate", today, { shouldDirty: true });
    }
  }, [ready, form, setValue]);

  const showGrade = gradeLevel === "" || levelHasGrades(gradeLevel);
  const grades = levels.find((l) => l.value === gradeLevel)?.grades ?? [];

  return (
    <>
      <FormRow label="วันที่สมัครเข้าเรียน" helper={content.apply.general.applicationDateHelper}>
        {(p) => <Input {...p} readOnly value={applicationDate ? formatThaiDate(applicationDate) : ""} />}
      </FormRow>

      <FormRow label="ระดับชั้นที่สมัคร" required error={levelError ?? gradeError} divider={false}>
        {(p) => (
          <div className="grid grid-cols-2 gap-4">
            <Controller
              control={control}
              name="general.gradeLevel"
              render={({ field }) => (
                <Select
                  {...p}
                  ref={field.ref}
                  aria-invalid={levelError ? true : undefined}
                  options={levels}
                  placeholder="++เลือก++ ระดับ"
                  value={field.value}
                  onBlur={field.onBlur}
                  onChange={(value) => {
                    if (value === field.value) return;
                    field.onChange(value);
                    // เปลี่ยนระดับ = ล้างชั้นที่เลือกไว้
                    setValue("general.grade", "", { shouldDirty: true });
                    clearErrors("general.grade");
                  }}
                />
              )}
            />
            {showGrade && (
              <Controller
                control={control}
                name="general.grade"
                render={({ field }) => (
                  <Select
                    ref={field.ref}
                    aria-label="ชั้นที่สมัคร"
                    aria-describedby={p["aria-describedby"]}
                    aria-invalid={gradeError ? true : undefined}
                    aria-required
                    disabled={gradeLevel === ""}
                    options={grades}
                    placeholder="++เลือก++ ชั้น"
                    value={field.value}
                    onBlur={field.onBlur}
                    onChange={field.onChange}
                  />
                )}
              />
            )}
          </div>
        )}
      </FormRow>
    </>
  );
}
