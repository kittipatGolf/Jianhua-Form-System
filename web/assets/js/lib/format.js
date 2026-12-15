/** จัดรูปชื่อ ที่อยู่ และเตรียมข้อมูลใบสมัครสำหรับส่ง backend */
import { OTHER_VALUE } from "./data.js";
import { unmask } from "./mask.js";

/** "นาย สมชาย ใจดี" · คำนำหน้า "อื่นๆ" ใช้ค่าที่ระบุ · ช่องว่างถูกข้าม */
export function formatPersonName(name) {
  if (!name) return "";
  const prefix = name.prefix === OTHER_VALUE ? name.prefixOther : name.prefix;
  return [prefix, name.firstName, name.lastName]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join(" ");
}

/** ตัดเฉพาะช่องที่อยู่ (ตัดช่องว่างหัวท้าย) */
export function toAddressPayload(v) {
  return {
    houseNo: v.houseNo?.trim() ?? "",
    moo: v.moo?.trim() ?? "",
    subdistrict: v.subdistrict?.trim() ?? "",
    district: v.district?.trim() ?? "",
    province: v.province ?? "",
    postcode: v.postcode?.trim() ?? "",
  };
}

/** "12/3 หมู่ 4 ต./แขวง บางรัก อ./เขต บางรัก จ. กรุงเทพมหานคร 10500" */
export function formatAddress(v) {
  if (!v) return "";
  return [
    v.houseNo,
    v.moo && `หมู่ ${v.moo}`,
    v.subdistrict && `ต./แขวง ${v.subdistrict}`,
    v.district && `อ./เขต ${v.district}`,
    v.province && `จ. ${v.province}`,
    v.postcode,
  ]
    .map((s) => (typeof s === "string" ? s.trim() : s))
    .filter(Boolean)
    .join(" ");
}

function personPayload(person, studentAddress) {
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

/**
 * ค่าฟอร์มสมัคร → ข้อมูลที่ส่ง backend
 * - ที่อยู่ติดต่อส่งครบทุกช่อง: ติ๊ก "ใช้ที่อยู่เดียวกับทะเบียนบ้าน" = ใช้ค่าจากทะเบียนบ้าน + contactSameAsRegistered
 * - ที่อยู่บิดา/มารดา: ติ๊ก "ใช้ที่อยู่เดียวกับนักเรียน" = ใช้ที่อยู่ตามทะเบียนบ้านของนักเรียน + sameAddressAsStudent
 * - แยก houseRegFile ออกจากที่อยู่ · ตัดขีดออกจากเลขบัตรและเบอร์โทร
 */
export function toApplicationPayload(form) {
  const { registeredAddress, contactAddress, ...student } = form.student;
  const { father, mother, guardian, ...family } = form.family;
  const sameAs = Boolean(contactAddress.sameAs);
  return {
    ...form,
    student: {
      ...student,
      idCard: unmask(student.idCard),
      registeredAddress: toAddressPayload(registeredAddress),
      houseRegFile: registeredAddress.houseRegFile,
      contactAddress: toAddressPayload(sameAs ? registeredAddress : contactAddress),
      contactSameAsRegistered: sameAs,
    },
    family: {
      ...family,
      father: personPayload(father, registeredAddress),
      mother: personPayload(mother, registeredAddress),
      guardian: { ...guardian, phone: unmask(guardian.phone) },
    },
  };
}

/** เลขบัญชี 10 หลัก → "200-1-81528-0" */
export function formatAccountNo(digits) {
  const d = String(digits).replace(/\D/g, "");
  if (d.length !== 10) return d;
  return `${d.slice(0, 3)}-${d.slice(3, 4)}-${d.slice(4, 9)}-${d.slice(9)}`;
}
