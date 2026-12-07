/**
 * แปลงค่าฟอร์มสมัคร (react-hook-form) เป็นข้อมูลที่ส่ง backend
 * - ที่อยู่ติดต่อส่งครบทุกช่องเสมอ: ติ๊ก "ใช้ที่อยู่เดียวกับทะเบียนบ้าน" = ใช้ค่าจากทะเบียนบ้าน + contactSameAsRegistered
 * - ที่อยู่บิดา/มารดา: ติ๊ก "ใช้ที่อยู่เดียวกับนักเรียน" = ใช้ที่อยู่ตามทะเบียนบ้านของนักเรียน + sameAddressAsStudent
 * - แยก houseRegFile ออกจากที่อยู่ · ตัดขีดออกจากเลขบัตรและเบอร์โทร
 */
import type { Address, ApplicationForm, ApplicationPayload, Person, PersonPayload } from "@/types/application";
import { contactAddressPayload, toAddressPayload } from "./address";
import { unmask } from "./mask";

function personPayload(person: Person, studentAddress: Address): PersonPayload {
  const { address, ...rest } = person;
  return {
    ...rest,
    idCard: unmask(person.idCard),
    phone: unmask(person.phone),
    address: toAddressPayload(address.sameAs ? studentAddress : address),
    houseRegFile: address.houseRegFile,
    sameAddressAsStudent: address.sameAs,
  };
}

export function toApplicationPayload(form: ApplicationForm): ApplicationPayload {
  const { registeredAddress, contactAddress, ...student } = form.student;
  const { father, mother, guardian, ...family } = form.family;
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
      ...family,
      father: personPayload(father, registeredAddress),
      mother: personPayload(mother, registeredAddress),
      guardian: { ...guardian, phone: unmask(guardian.phone) },
    },
  };
}
