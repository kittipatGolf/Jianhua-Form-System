"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, ConfirmModal, DatePicker, FileUpload, Input, useToast } from "@/components/ui";
import { AddressGroup, AgeDisplay, Field, NameGroup, SectionCard } from "@/components/form";
import { contactAddressPayload, toAddressPayload } from "@/lib/address";
import { unmask } from "@/lib/mask";
import {
  addressSchema,
  dateSchema,
  emptyAddress,
  emptyName,
  fileSchema,
  nameGroupSchema,
  phoneSchema,
  thaiIdSchema,
} from "@/lib/validation/schemas";

const schema = z.object({
  student: nameGroupSchema(),
  idCard: thaiIdSchema(),
  phone: phoneSchema(),
  birthDate: dateSchema(),
  houseRegAddress: addressSchema({ withUpload: true }),
  contactAddress: addressSchema({ withSameAs: true }),
  birthCert: fileSchema(),
});

type Values = z.output<typeof schema>;

/** ฟอร์มตัวอย่าง 1 ชุด validate ด้วย zod จริง → ยืนยันด้วย ConfirmModal → Toast */
export function SampleForm() {
  const toast = useToast();
  const [pending, setPending] = useState<Values | null>(null);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const { control, register, handleSubmit, formState, reset } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      student: emptyName(),
      idCard: "",
      phone: "",
      birthDate: "",
      houseRegAddress: emptyAddress(),
      contactAddress: emptyAddress(),
      birthCert: null,
    },
  });
  const birthDate = useWatch({ control, name: "birthDate" });
  const { errors } = formState;

  const save = () => {
    if (!pending) return;
    setSaving(true);
    setTimeout(() => {
      // ตัวอย่างค่าที่จะส่ง backend: ตัดขีดของเลขบัตร/เบอร์โทร แสดงไฟล์เป็นชื่อ
      // ที่อยู่ติดต่อส่งครบทุกช่องเสมอ (ติ๊ก "ใช้ที่อยู่เดียวกับทะเบียนบ้าน" = ค่าที่คัดลอกมา) + flag
      const { houseRegAddress, contactAddress, ...rest } = pending;
      const payload = {
        ...rest,
        idCard: unmask(pending.idCard),
        phone: unmask(pending.phone),
        birthCert: pending.birthCert?.name ?? null,
        registeredAddress: toAddressPayload(houseRegAddress),
        houseRegFile: houseRegAddress.houseRegFile?.name ?? null,
        ...contactAddressPayload(contactAddress, houseRegAddress),
      };
      setResult(JSON.stringify(payload, null, 2));
      setSaving(false);
      setPending(null);
      toast.show({ type: "success", message: "บันทึกใบสมัครตัวอย่างเรียบร้อย" });
    }, 800);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(setPending, () =>
        toast.show({ type: "error", message: "กรุณาตรวจสอบข้อมูลที่มีเครื่องหมาย * ให้ครบ" }),
      )}
      className="flex flex-col gap-6"
    >
      <SectionCard no={1} title="ข้อมูลนักเรียน">
        <div className="flex flex-col gap-4">
          <NameGroup control={control} name="student" prefixSet="student" />
          <div className="grid gap-x-gutter gap-y-4 md:grid-cols-3">
            <Field label="เลขประจำตัวประชาชน" required error={errors.idCard?.message}>
              {(p) => <Input {...p} {...register("idCard")} mask="id13" placeholder="x-xxxx-xxxxx-xx-x" />}
            </Field>
            <Field label="เบอร์โทรศัพท์ผู้ปกครอง" required error={errors.phone?.message}>
              {(p) => <Input {...p} {...register("phone")} mask="phone" placeholder="0xx-xxx-xxxx" />}
            </Field>
          </div>
          <div className="grid gap-x-gutter gap-y-4 md:grid-cols-3">
            <Controller
              control={control}
              name="birthDate"
              render={({ field, fieldState }) => (
                <Field label="วันเกิด" required error={fieldState.error?.message} className="md:col-span-2">
                  {(p) => (
                    <DatePicker
                      {...p}
                      ref={field.ref}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                    />
                  )}
                </Field>
              )}
            />
            <Field label="อายุ ณ วันที่สมัคร">
              {(p) => <AgeDisplay id={p.id} birthDate={birthDate} />}
            </Field>
          </div>
        </div>
      </SectionCard>

      <SectionCard no={2} title="ที่อยู่">
        <div className="flex flex-col gap-8">
          <AddressGroup control={control} name="houseRegAddress" legend="ที่อยู่ตามทะเบียนบ้าน" withUpload />
          <AddressGroup
            control={control}
            name="contactAddress"
            legend="ที่อยู่ที่สามารถติดต่อได้"
            showSameAs
            sameAsSource="houseRegAddress"
          />
        </div>
      </SectionCard>

      <SectionCard no={3} title="เอกสารแนบ">
        <Controller
          control={control}
          name="birthCert"
          render={({ field, fieldState }) => (
            <Field label="สำเนาสูติบัตร" required error={fieldState.error?.message}>
              {(p) => (
                <FileUpload
                  {...p}
                  ref={field.ref}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            </Field>
          )}
        />
      </SectionCard>

      <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
        <Button
          variant="secondary"
          onClick={() => {
            reset();
            setResult(null);
          }}
        >
          ล้างฟอร์ม
        </Button>
        <Button type="submit" size="lg" iconRight="send">
          ส่งใบสมัคร
        </Button>
      </div>

      {result && (
        <Alert type="success" title="ค่าที่จะส่ง backend (ตัวอย่าง)">
          <pre className="overflow-x-auto whitespace-pre-wrap text-caption">{result}</pre>
        </Alert>
      )}

      <ConfirmModal
        open={pending !== null}
        title="ยืนยันบันทึกใบสมัคร?"
        description="ตรวจสอบข้อมูลให้ถูกต้องก่อนบันทึก หลังบันทึกแล้วจะแก้ไขไม่ได้"
        confirmLabel="บันทึก"
        loading={saving}
        onConfirm={save}
        onCancel={() => setPending(null)}
      />
    </form>
  );
}
