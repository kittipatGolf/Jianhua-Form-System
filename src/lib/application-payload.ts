/**
 * แปลงค่าฟอร์มสมัคร (react-hook-form) เป็นข้อมูลที่ส่ง backend
 * - ที่อยู่ติดต่อส่งครบทุกช่องเสมอ: ติ๊ก "ใช้ที่อยู่เดียวกับทะเบียนบ้าน" = ใช้ค่าจากทะเบียนบ้าน + contactSameAsRegistered
 * - แยก houseRegFile ออกจากที่อยู่
 */
import type { ApplicationForm, ApplicationPayload } from "@/types/application";
import { contactAddressPayload, toAddressPayload } from "./address";
import { unmask } from "./mask";

export function toApplicationPayload(form: ApplicationForm): ApplicationPayload {
  const { registeredAddress, contactAddress, ...student } = form.student;
  return {
    ...form,
    student: {
      ...student,
      idCard: unmask(student.idCard),
      registeredAddress: toAddressPayload(registeredAddress),
      houseRegFile: registeredAddress.houseRegFile,
      ...contactAddressPayload(contactAddress, registeredAddress),
    },
    family: {
      ...form.family,
      father: { ...form.family.father, idCard: unmask(form.family.father.idCard), phone: unmask(form.family.father.phone) },
      mother: { ...form.family.mother, idCard: unmask(form.family.mother.idCard), phone: unmask(form.family.mother.phone) },
      guardian: form.family.guardian.person
        ? {
            ...form.family.guardian,
            person: {
              ...form.family.guardian.person,
              idCard: unmask(form.family.guardian.person.idCard),
              phone: unmask(form.family.guardian.person.phone),
            },
          }
        : form.family.guardian,
    },
  };
}
