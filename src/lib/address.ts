/**
 * เตรียมที่อยู่สำหรับส่ง backend
 * (ค่าในฟอร์มมี houseRegFile / sameAs ปนอยู่ ซึ่งไม่ใช่ส่วนของที่อยู่)
 */

import type { Address } from "@/types/application";

/** ที่อยู่ที่ส่ง backend: ครบทุกช่อง หมู่ว่างได้ */
export type AddressPayload = Address;

type AddressFormValue = Partial<AddressPayload> & { sameAs?: boolean };

/** ตัดเฉพาะช่องที่อยู่ (ตัดช่องว่างหัวท้าย) */
export function toAddressPayload(v: AddressFormValue): AddressPayload {
  return {
    houseNo: v.houseNo?.trim() ?? "",
    moo: v.moo?.trim() ?? "",
    subdistrict: v.subdistrict?.trim() ?? "",
    district: v.district?.trim() ?? "",
    province: v.province ?? "",
    postcode: v.postcode?.trim() ?? "",
  };
}

/** ที่อยู่ 1 บรรทัด เช่น "12/3 หมู่ 4 ต./แขวง บางรัก อ./เขต บางรัก จ. กรุงเทพมหานคร 10500" · ช่องว่างถูกข้าม */
export function formatAddress(v: Partial<AddressPayload> | null | undefined): string {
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

/**
 * ที่อยู่ติดต่อสำหรับส่ง backend
 * ติ๊ก "ใช้ที่อยู่เดียวกับทะเบียนบ้าน" → ใช้ค่าจากที่อยู่ตามทะเบียนบ้านครบทุกช่อง
 * (ไม่พึ่งค่าที่ซิงก์ไว้ในฟอร์ม กันกรณีซิงก์ไม่ทัน) และส่ง flag contactSameAsRegistered ไปด้วย
 */
export function contactAddressPayload(
  contact: AddressFormValue,
  registered: AddressFormValue,
): { contactAddress: AddressPayload; contactSameAsRegistered: boolean } {
  const sameAs = Boolean(contact.sameAs);
  return {
    contactAddress: toAddressPayload(sameAs ? registered : contact),
    contactSameAsRegistered: sameAs,
  };
}
