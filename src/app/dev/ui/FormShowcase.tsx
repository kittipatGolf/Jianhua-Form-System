"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, Controller } from "react-hook-form";
import { z } from "zod";
import { Button, DatePicker, Input, useToast } from "@/components/ui";
import {
  AddressGroup,
  AgeDisplay,
  BankAccountCard,
  ConditionalUpload,
  DocChecklistItem,
  Field,
  FormRow,
  NameGroup,
  PhotoUpload1in,
  RadioWithOther,
  SectionCard,
  SelectWithOther,
  SignatureField,
} from "@/components/form";
import {
  addressSchema,
  dateSchema,
  emptyAddress,
  emptyName,
  fileSchema,
  nameGroupSchema,
  photo1inSchema,
  refineConditionalFile,
  refineOther,
  requiredSelect,
  signatureSchema,
} from "@/lib/validation/schemas";

const RELIGIONS = [
  { value: "buddhism", label: "พุทธ" },
  { value: "christianity", label: "คริสต์" },
  { value: "islam", label: "อิสลาม" },
];

const LIVING_WITH = [
  { value: "parents", label: "บิดาและมารดา" },
  { value: "father", label: "บิดา" },
  { value: "mother", label: "มารดา" },
];

const demoSchema = z
  .object({
    father: nameGroupSchema(),
    mother: nameGroupSchema(),
    religion: requiredSelect(),
    religionOther: z.string().optional(),
    livingWith: requiredSelect(),
    livingWithOther: z.string().optional(),
    hasNameChange: requiredSelect(),
    nameChangeFile: fileSchema({ required: false }),
    photo: photo1inSchema(),
    signature: signatureSchema(),
    typedSignature: signatureSchema(),
    birthDate: dateSchema(),
    houseRegAddress: addressSchema({ withUpload: true }),
    contactAddress: addressSchema({ withSameAs: true }),
  })
  .superRefine(refineOther("religion", "religionOther"))
  .superRefine(refineOther("livingWith", "livingWithOther"))
  .superRefine(refineConditionalFile("hasNameChange", "nameChangeFile"));

/** ส่วนแสดงชั้น ③ ทุกตัว ใช้ react-hook-form + zod จริง กด "ตรวจสอบ" เพื่อดู error ทุกช่อง */
export function FormShowcase() {
  const toast = useToast();
  const form = useForm({
    resolver: zodResolver(demoSchema),
    mode: "onTouched",
    defaultValues: {
      father: emptyName(),
      mother: emptyName(),
      religion: "",
      religionOther: "",
      livingWith: "",
      livingWithOther: "",
      hasNameChange: "",
      nameChangeFile: null,
      photo: null,
      signature: null,
      typedSignature: null,
      birthDate: "",
      houseRegAddress: emptyAddress(),
      contactAddress: emptyAddress(),
    },
  });
  const { control, handleSubmit } = form;
  const birthDate = useWatch({ control, name: "birthDate" });

  const onValid = () => toast.show({ type: "success", message: "ข้อมูลชั้น ③ ผ่านการตรวจทั้งหมด" });
  const onInvalid = () => toast.show({ type: "error", message: "มีช่องที่ยังไม่ถูกต้อง" });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onValid, onInvalid)}
      className="flex flex-col gap-6"
    >
      <SectionCard id="sectioncard" no={1} title="SectionCard · Field · FormRow" description="หัวกลุ่มแถบ primary-subtle มีเลขลำดับ">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <span className="text-caption text-text-muted">Field width: full (720) / 1-2 (348) / 1-3 (224)</span>
            <Field label={'width="full"'} helper="กว้างสุด 720px">
              {(p) => <Input {...p} />}
            </Field>
            <Field label={'width="1-2"'} width="1-2" required>
              {(p) => <Input {...p} />}
            </Field>
            <Field label={'width="1-3"'} width="1-3" required="optional" error="ตัวอย่างข้อความ error">
              {(p) => <Input {...p} />}
            </Field>
          </div>
          <div>
            <span className="text-caption text-text-muted">FormRow: ป้ายซ้าย 260px · จอ &lt; 768px ป้ายอยู่บน</span>
            <FormRow label="เลขที่ใบสมัคร">
              {(p) => <Input {...p} defaultValue="JH-2570-0001" readOnly />}
            </FormRow>
            <FormRow label="หมายเหตุ" required="optional" helper="แสดงในหน้า CMS เท่านั้น" divider={false}>
              {(p) => <Input {...p} />}
            </FormRow>
          </div>
        </div>
      </SectionCard>

      <SectionCard id="namegroup" no={2} title="NameGroup">
        <div className="flex flex-col gap-6">
          <NameGroup control={control} name="father" prefixSet="father" legend="ชื่อ-นามสกุลบิดา (prefixSet=father)" />
          <NameGroup control={control} name="mother" prefixSet="mother" legend="ชื่อ-นามสกุลมารดา (prefixSet=mother)" />
        </div>
      </SectionCard>

      <SectionCard id="withother" no={3} title="SelectWithOther · RadioWithOther · ConditionalUpload">
        <div className="flex flex-col gap-6">
          <SelectWithOther
            control={control}
            name="religion"
            otherName="religionOther"
            label="ศาสนา"
            options={RELIGIONS}
            required
            searchable
            width="1-2"
          />
          <RadioWithOther
            control={control}
            name="livingWith"
            otherName="livingWithOther"
            label="ปัจจุบันนักเรียนอาศัยอยู่กับ"
            required
            options={LIVING_WITH}
          />
          <ConditionalUpload
            control={control}
            name="hasNameChange"
            fileName="nameChangeFile"
            label="นักเรียนเคยเปลี่ยนชื่อ-นามสกุลหรือไม่"
            uploadLabel="สำเนาใบเปลี่ยนชื่อ-นามสกุล"
          />
        </div>
      </SectionCard>

      <SectionCard id="address" no={4} title="AddressGroup">
        <div className="flex flex-col gap-8">
          <AddressGroup control={control} name="houseRegAddress" legend="ที่อยู่ตามทะเบียนบ้าน (withUpload)" withUpload />
          <AddressGroup
            control={control}
            name="contactAddress"
            legend="ที่อยู่ที่สามารถติดต่อได้ (showSameAs)"
            showSameAs
            sameAsSource="houseRegAddress"
          />
        </div>
      </SectionCard>

      <SectionCard id="age" no={5} title="AgeDisplay · PhotoUpload1in · SignatureField">
        <div className="grid gap-x-gutter gap-y-6 md:grid-cols-3">
          <Controller
            control={control}
            name="birthDate"
            render={({ field, fieldState }) => (
              <Field label="วันเกิด" required error={fieldState.error?.message} className="md:col-span-2">
                {(p) => (
                  <DatePicker {...p} ref={field.ref} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
                )}
              </Field>
            )}
          />
          <Field label="อายุ ณ วันที่สมัคร" helper="ยังไม่เลือกวันเกิดแสดง –">
            {(p) => <AgeDisplay id={p.id} birthDate={birthDate} />}
          </Field>
          <Controller
            control={control}
            name="photo"
            render={({ field, fieldState }) => (
              <Field label="รูปถ่ายนักเรียน 1 นิ้ว" required error={fieldState.error?.message}>
                {(p) => (
                  <PhotoUpload1in {...p} ref={field.ref} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
                )}
              </Field>
            )}
          />
          <Controller
            control={control}
            name="signature"
            render={({ field, fieldState }) => (
              <Field label='ลายมือชื่อผู้ปกครอง (mode="draw")' required error={fieldState.error?.message} className="md:col-span-2">
                {(p) => (
                  <SignatureField {...p} ref={field.ref} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
                )}
              </Field>
            )}
          />
          <Controller
            control={control}
            name="typedSignature"
            render={({ field, fieldState }) => (
              <Field label='ลายมือชื่อ (mode="typed")' required error={fieldState.error?.message} width="1-2" className="md:col-span-3">
                {(p) => (
                  <SignatureField {...p} mode="typed" ref={field.ref} value={field.value} onChange={field.onChange} onBlur={field.onBlur} />
                )}
              </Field>
            )}
          />
        </div>
      </SectionCard>

      <SectionCard id="bank" no={6} title="BankAccountCard · DocChecklistItem">
        <div className="grid gap-gutter md:grid-cols-2">
          <BankAccountCard />
          <BankAccountCard layout="row" />
        </div>
        <ul className="mt-6">
          <DocChecklistItem title="สำเนาสูติบัตรนักเรียน" tag="required" description="1 ฉบับ" />
          <DocChecklistItem title="สำเนาทะเบียนบ้าน" tag="required" />
          <DocChecklistItem title="สำเนาใบเปลี่ยนชื่อ-นามสกุล" tag="optional" description="กรณีเคยเปลี่ยนชื่อ" />
        </ul>
      </SectionCard>

      <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
        <Button variant="secondary" onClick={() => form.reset()}>
          ล้างข้อมูล
        </Button>
        <Button type="submit" iconLeft="check">
          ตรวจสอบ (validate ชั้น ③)
        </Button>
      </div>
    </form>
  );
}
