import assert from "node:assert/strict";
import { test } from "node:test";
import { formatMask, maskMaxLength, unmask } from "../mask.ts";
import { isValidThaiId } from "./thai-id.ts";

test("เลขบัตรที่ checksum ถูกต้อง", () => {
  assert.equal(isValidThaiId("1103702071561"), true);
  assert.equal(isValidThaiId("3100600112237"), true);
});

test("รับแบบมีขีดได้", () => {
  assert.equal(isValidThaiId("1-1037-02071-56-1"), true);
});

test("checksum ผิด / ความยาวผิด / มีตัวอักษร", () => {
  assert.equal(isValidThaiId("1103702071562"), false);
  assert.equal(isValidThaiId("110370207156"), false);
  assert.equal(isValidThaiId("11037020715611"), false);
  assert.equal(isValidThaiId("11037020715a1"), false);
  assert.equal(isValidThaiId(""), false);
});

test("mask id13 / phone", () => {
  assert.equal(formatMask("1103702071561", "id13"), "1-1037-02071-56-1");
  assert.equal(formatMask("11037", "id13"), "1-1037");
  assert.equal(formatMask("0812345678999", "phone"), "081-234-5678");
  assert.equal(formatMask("08a1-2", "phone"), "081-2");
  assert.equal(unmask("081-234-5678"), "0812345678");
  assert.equal(maskMaxLength("id13"), 17);
  assert.equal(maskMaxLength("phone"), 12);
});
