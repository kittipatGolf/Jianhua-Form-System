import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { z } from "zod";
import type { ApplicationForm } from "@/types/application";
import { getFirstInvalidStep, guardRedirect, type GuardStep } from "./guard.ts";

// schema ปลอม: แต่ละขั้นต้องมี "ok: true" ใน key ของขั้นนั้น
const ok = z.object({ ok: z.literal(true) });
const steps: GuardStep[] = [
  { slug: "general", schema: z.object({ general: ok }) },
  { slug: "student", schema: z.object({ student: ok }) },
  { slug: "family", schema: z.object({ family: ok }) },
  { slug: "other", schema: z.object({ other: ok }) },
];

const pass = { ok: true };
const fail = { ok: false };
const values = (g: object, s: object, f: object, o: object) =>
  ({ general: g, student: s, family: f, other: o }) as unknown as ApplicationForm;

describe("getFirstInvalidStep", () => {
  test("ผ่านทุกขั้น → null", () => {
    assert.equal(getFirstInvalidStep(values(pass, pass, pass, pass), steps), null);
  });

  test("คืนขั้นแรกที่ไม่ผ่าน แม้ขั้นหลังจะไม่ผ่านด้วย", () => {
    assert.equal(getFirstInvalidStep(values(pass, fail, pass, fail), steps), "student");
    assert.equal(getFirstInvalidStep(values(fail, fail, fail, fail), steps), "general");
  });

  test("upTo ตรวจเฉพาะขั้นก่อนหน้า", () => {
    const v = values(pass, pass, fail, fail);
    assert.equal(getFirstInvalidStep(v, steps, 2), null);
    assert.equal(getFirstInvalidStep(v, steps, 3), "family");
    assert.equal(getFirstInvalidStep(v, steps, 0), null);
  });

  test("ค่าไม่ใช่ object / ขาด key → ขั้นแรก", () => {
    assert.equal(getFirstInvalidStep(undefined, steps), "general");
    assert.equal(getFirstInvalidStep({ general: pass }, steps), "student");
  });
});

describe("guardRedirect", () => {
  const someInvalid = values(pass, fail, pass, pass);

  test("prepare เข้าได้เสมอ", () => {
    assert.equal(guardRedirect("prepare", someInvalid, false, steps), null);
  });

  test("ขั้นฟอร์ม: ขั้นก่อนหน้าไม่ผ่าน → ไปขั้นนั้น", () => {
    assert.equal(guardRedirect("general", someInvalid, false, steps), null);
    assert.equal(guardRedirect("student", someInvalid, false, steps), null);
    assert.equal(guardRedirect("family", someInvalid, false, steps), "/apply/student");
    assert.equal(guardRedirect("other", someInvalid, false, steps), "/apply/student");
  });

  test("review ต้องผ่านทุกขั้น", () => {
    assert.equal(guardRedirect("review", values(pass, pass, pass, fail), false, steps), "/apply/other");
    assert.equal(guardRedirect("review", values(pass, pass, pass, pass), false, steps), null);
  });

  test("หน้าหลังส่ง: ต้องมีใบสมัคร ไม่สนค่าในฟอร์ม", () => {
    for (const page of ["payment", "agreement", "done"] as const) {
      assert.equal(guardRedirect(page, someInvalid, false, steps), "/apply");
      assert.equal(guardRedirect(page, someInvalid, true, steps), null);
    }
  });
});
