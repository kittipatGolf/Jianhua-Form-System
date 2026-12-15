// รัน: npm test (node:test ในตัว ไม่ต้องติดตั้ง library เพิ่ม)
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { calcAge, daysInMonth, toYMD } from "../assets/js/lib/date.js";

describe("calcAge", () => {
  test("ครบปีพอดีในวันเกิด", () => {
    assert.deepEqual(calcAge("2019-03-05", "2026-03-05"), { years: 7, months: 0 });
  });

  test("วันก่อนวันเกิด 1 วัน ยังไม่ครบปี", () => {
    assert.deepEqual(calcAge("2019-03-05", "2026-03-04"), { years: 6, months: 11 });
  });

  test("นับเดือนเต็ม", () => {
    assert.deepEqual(calcAge("2019-03-05", "2026-12-07"), { years: 7, months: 9 });
  });

  test("วันเดียวกัน = 0 ปี 0 เดือน", () => {
    assert.deepEqual(calcAge("2026-12-07", "2026-12-07"), { years: 0, months: 0 });
  });

  describe("วันสิ้นเดือน", () => {
    test("เกิด 31 ม.ค. → 28 ก.พ. (ไม่ใช่ปีอธิกฯ) = ครบ 1 เดือน", () => {
      assert.deepEqual(calcAge("2025-01-31", "2025-02-28"), { years: 0, months: 1 });
    });

    test("เกิด 31 ม.ค. → 27 ก.พ. = ยังไม่ครบเดือน", () => {
      assert.deepEqual(calcAge("2025-01-31", "2025-02-27"), { years: 0, months: 0 });
    });

    test("เกิด 31 ม.ค. → 29 ก.พ. ปีอธิกฯ = ครบ 1 เดือน", () => {
      assert.deepEqual(calcAge("2024-01-31", "2024-02-29"), { years: 0, months: 1 });
    });

    test("เกิด 31 ม.ค. → 30 เม.ย. (วันสุดท้ายของเดือน) = ครบ 3 เดือน", () => {
      assert.deepEqual(calcAge("2025-01-31", "2025-04-30"), { years: 0, months: 3 });
    });

    test("เกิด 31 ม.ค. → 30 มี.ค. (ไม่ใช่วันสุดท้าย) = ครบ 1 เดือน", () => {
      assert.deepEqual(calcAge("2025-01-31", "2025-03-30"), { years: 0, months: 1 });
    });

    test("เกิด 30 ม.ค. → 28 ก.พ. = ครบ 1 เดือน", () => {
      assert.deepEqual(calcAge("2025-01-30", "2025-02-28"), { years: 0, months: 1 });
    });
  });

  describe("ปีอธิกสุรทิน (เกิด 29 ก.พ.)", () => {
    test("28 ก.พ. ปีถัดไป (ไม่ใช่ปีอธิกฯ) = ครบ 1 ปี", () => {
      assert.deepEqual(calcAge("2020-02-29", "2021-02-28"), { years: 1, months: 0 });
    });

    test("27 ก.พ. ปีถัดไป = ยังไม่ครบปี", () => {
      assert.deepEqual(calcAge("2020-02-29", "2021-02-27"), { years: 0, months: 11 });
    });

    test("1 มี.ค. ปีถัดไป = 1 ปี", () => {
      assert.deepEqual(calcAge("2020-02-29", "2021-03-01"), { years: 1, months: 0 });
    });

    test("28 ก.พ. ปีอธิกฯ ถัดไป = ยังไม่ครบ 4 ปี (เดือน ก.พ. มีวันที่ 29)", () => {
      assert.deepEqual(calcAge("2020-02-29", "2024-02-28"), { years: 3, months: 11 });
    });

    test("29 ก.พ. ปีอธิกฯ ถัดไป = ครบ 4 ปี", () => {
      assert.deepEqual(calcAge("2020-02-29", "2024-02-29"), { years: 4, months: 0 });
    });
  });

  test("รับ Date ได้ (ใช้วันที่ตามเวลาท้องถิ่น)", () => {
    assert.deepEqual(calcAge(new Date(2019, 2, 5), new Date(2026, 11, 7, 23, 59)), {
      years: 7,
      months: 9,
    });
  });

  test("วันเกิดอยู่หลังวันที่คำนวณ = null", () => {
    assert.equal(calcAge("2027-01-01", "2026-12-07"), null);
  });

  test("วันที่ไม่ถูกต้อง = null", () => {
    assert.equal(calcAge("2023-02-30", "2026-12-07"), null);
    assert.equal(calcAge("", "2026-12-07"), null);
    assert.equal(calcAge("2019-03-05", new Date("invalid")), null);
  });
});

describe("daysInMonth / toYMD", () => {
  test("ก.พ. ปีอธิกฯ และปีปกติ", () => {
    assert.equal(daysInMonth(2, 2024), 29);
    assert.equal(daysInMonth(2, 2025), 28);
    assert.equal(daysInMonth(2, 1900), 28);
    assert.equal(daysInMonth(2, 2000), 29);
  });

  test("toYMD ตรวจวันที่จริง", () => {
    assert.deepEqual(toYMD("2024-02-29"), { y: 2024, m: 2, d: 29 });
    assert.equal(toYMD("2025-02-29"), null);
    assert.equal(toYMD("2025-13-01"), null);
  });
});
