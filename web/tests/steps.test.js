import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { APPLY_ROUTES, emptyApplicationForm, getFirstInvalidStep, getPendingStep, guardRedirect, stepHref } from "../assets/js/apply/steps.js";

const slip = { id: "s", name: "slip.jpg", size: 1, mime: "image/jpeg" };

describe("getFirstInvalidStep", () => {
  test("ฟอร์มว่าง → ขั้นแรก", () => {
    assert.equal(getFirstInvalidStep(emptyApplicationForm()), "general");
  });

  test("upTo = 0 ไม่ตรวจขั้นใดเลย", () => {
    assert.equal(getFirstInvalidStep(emptyApplicationForm(), 0), null);
  });
});

describe("guardRedirect", () => {
  const empty = emptyApplicationForm();

  test("prepare และขั้นแรกเข้าได้เสมอ", () => {
    assert.equal(guardRedirect("prepare", empty, false), null);
    assert.equal(guardRedirect("general", empty, false), null);
  });

  test("ขั้นถัดไป / review: ขั้นก่อนหน้าไม่ผ่าน → ไปขั้นแรกที่ไม่ผ่าน", () => {
    assert.equal(guardRedirect("student", empty, false), stepHref("general"));
    assert.equal(guardRedirect("review", empty, false), stepHref("general"));
  });

  test("หน้าหลังส่ง: ต้องมีใบสมัคร ไม่สนค่าในฟอร์ม", () => {
    for (const page of ["payment", "done"]) {
      assert.equal(guardRedirect(page, empty, false), APPLY_ROUTES.prepare);
      assert.equal(guardRedirect(page, empty, true), null);
    }
  });
});

describe("getPendingStep", () => {
  test("ยังไม่ชำระ / สลิปไม่ผ่าน → payment", () => {
    assert.equal(getPendingStep({ status: "submitted" }), "payment");
    assert.equal(getPendingStep({ status: "slip-rejected", slip }), "payment");
    assert.equal(getPendingStep({ status: "slip-pending" }), "payment");
  });

  test("แนบสลิปแล้ว → ไม่ต้องกลับเข้า flow สมัคร (ขั้นมอบตัวเริ่มจากหน้าสถานะ)", () => {
    assert.equal(getPendingStep({ status: "slip-pending", slip }), null);
    assert.equal(getPendingStep({ status: "slip-approved", slip }), null);
    assert.equal(getPendingStep({ status: "handover-done", slip }), null);
  });
});
