import assert from "node:assert/strict";
import { test } from "node:test";
import { toAddressPayload, toApplicationPayload } from "../assets/js/lib/format.js";
import { emptyApplicationForm } from "../assets/js/apply/steps.js";

const registered = {
  houseNo: " 99/1 ",
  moo: "",
  subdistrict: "ลุมพินี",
  district: "ปทุมวัน",
  province: "กรุงเทพมหานคร",
  postcode: "10330",
  sameAs: false,
};

/** ฟอร์มว่าง + ที่อยู่ทะเบียนบ้าน/ที่อยู่ติดต่อที่กำหนด */
const formWith = (contactAddress) => {
  const form = emptyApplicationForm();
  form.student.registeredAddress = { ...form.student.registeredAddress, ...registered };
  form.student.contactAddress = contactAddress;
  return form;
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
  const { student } = toApplicationPayload(formWith({ ...registered, sameAs: true, houseNo: "ค่าเก่า" }));
  assert.equal(student.contactSameAsRegistered, true);
  assert.deepEqual(student.contactAddress, toAddressPayload(registered));
});

test("ไม่ติ๊ก → ใช้ที่อยู่ติดต่อที่กรอกเอง", () => {
  const { student } = toApplicationPayload(formWith({ ...registered, houseNo: "12", sameAs: false }));
  assert.equal(student.contactSameAsRegistered, false);
  assert.equal(student.contactAddress.houseNo, "12");
});
