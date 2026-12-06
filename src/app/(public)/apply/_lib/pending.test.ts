import assert from "node:assert/strict";
import { test } from "node:test";
import type { Agreement, FileRef } from "@/types/application";
import { getPendingStep } from "./pending.ts";

const slip: FileRef = { id: "s", name: "slip.jpg", size: 1, mime: "image/jpeg" };
const agreement: Agreement = { guardianName: "ก", signature: { mode: "typed", text: "ก" }, date: "2026-12-07" };

test("ยังไม่ชำระ / สลิปไม่ผ่าน → payment", () => {
  assert.equal(getPendingStep({ status: "submitted" }), "payment");
  assert.equal(getPendingStep({ status: "slip-rejected", slip }), "payment");
  assert.equal(getPendingStep({ status: "slip-pending" }), "payment");
});

test("ชำระแล้วแต่ยังไม่มอบตัว → agreement", () => {
  assert.equal(getPendingStep({ status: "slip-pending", slip }), "agreement");
  assert.equal(getPendingStep({ status: "slip-approved", slip }), "agreement");
});

test("ครบแล้ว → null", () => {
  assert.equal(getPendingStep({ status: "slip-pending", slip, agreement }), null);
  assert.equal(getPendingStep({ status: "handover-done" }), null);
});
