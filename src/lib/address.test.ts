import assert from "node:assert/strict";
import { test } from "node:test";
import { contactAddressPayload, toAddressPayload } from "./address.ts";

const registered = {
  houseNo: " 99/1 ",
  moo: "",
  subdistrict: "ลุมพินี",
  district: "ปทุมวัน",
  province: "กรุงเทพมหานคร",
  postcode: "10330",
  sameAs: false,
};

test("toAddressPayload ตัดช่องที่ไม่ใช่ที่อยู่และช่องว่างหัวท้าย", () => {
  assert.deepEqual(toAddressPayload({ ...registered, sameAs: true }), {
    houseNo: "99/1",
    moo: "",
    subdistrict: "ลุมพินี",
    district: "ปทุมวัน",
    province: "กรุงเทพมหานคร",
    postcode: "10330",
  });
});

test("ติ๊กใช้ที่อยู่เดียวกับทะเบียนบ้าน → ที่อยู่ติดต่อครบทุกช่องจากทะเบียนบ้าน + flag", () => {
  const result = contactAddressPayload({ sameAs: true, houseNo: "ค่าเก่า" }, registered);
  assert.equal(result.contactSameAsRegistered, true);
  assert.deepEqual(result.contactAddress, toAddressPayload(registered));
});

test("ไม่ติ๊ก → ใช้ที่อยู่ติดต่อที่กรอกเอง", () => {
  const contact = { ...registered, houseNo: "12", sameAs: false };
  const result = contactAddressPayload(contact, registered);
  assert.equal(result.contactSameAsRegistered, false);
  assert.equal(result.contactAddress.houseNo, "12");
});
