import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";
import {
  DRAFT_KEY,
  DRAFT_TTL_MS,
  DRAFT_VERSION,
  clearDraft,
  loadDraft,
  parseDraft,
  saveDraft,
  stripDeadFiles,
} from "./draft.ts";

/** localStorage จำลอง (node ไม่มี window) */
class MemoryStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

const g = globalThis as unknown as { window?: { localStorage: unknown; sessionStorage: unknown } };

describe("draft storage", () => {
  let storage: MemoryStorage;
  beforeEach(() => {
    storage = new MemoryStorage();
    g.window = { localStorage: storage, sessionStorage: new MemoryStorage() };
  });

  test("บันทึกแล้วโหลดกลับได้", () => {
    assert.equal(saveDraft({ a: 1 }, "student"), true);
    const draft = loadDraft<{ a: number }>();
    assert.equal(draft?.version, DRAFT_VERSION);
    assert.deepEqual(draft?.values, { a: 1 });
    assert.equal(draft?.lastStep, "student");
  });

  test("ร่างหมดอายุ (เกิน 7 วัน) ถูกทิ้งและลบออกจาก storage", () => {
    saveDraft({ a: 1 }, "general", new Date(Date.now() - DRAFT_TTL_MS - 1000));
    assert.equal(loadDraft(), null);
    assert.equal(storage.getItem(DRAFT_KEY), null);
  });

  test("version ไม่ตรง / JSON เสีย = ทิ้ง", () => {
    storage.setItem(DRAFT_KEY, JSON.stringify({ version: 999, savedAt: new Date().toISOString(), values: {}, lastStep: "general" }));
    assert.equal(loadDraft(), null);
    storage.setItem(DRAFT_KEY, "{oops");
    assert.equal(loadDraft(), null);
  });

  test("storage ใช้ไม่ได้ (Safari โหมดส่วนตัว) ไม่ throw", () => {
    const broken = {
      getItem() {
        throw new Error("SecurityError");
      },
      setItem() {
        throw new Error("QuotaExceededError");
      },
      removeItem() {
        throw new Error("SecurityError");
      },
    };
    g.window = { localStorage: broken, sessionStorage: broken };
    assert.equal(saveDraft({ a: 1 }, "general"), false);
    assert.equal(loadDraft(), null);
    assert.doesNotThrow(() => clearDraft());
  });

  test("ไม่มี window (ฝั่ง server) ไม่ throw", () => {
    delete g.window;
    assert.equal(loadDraft(), null);
    assert.equal(saveDraft({}, "general"), false);
  });

  test("parseDraft: savedAt ในอนาคตเกินจริง = ทิ้ง", () => {
    const raw = JSON.stringify({
      version: DRAFT_VERSION,
      savedAt: new Date(Date.now() + 86_400_000).toISOString(),
      values: {},
      lastStep: "general",
    });
    assert.equal(parseDraft(raw), null);
  });
});

describe("stripDeadFiles", () => {
  test("ล้าง FileRef ที่เป็น blob: URL และบอก path", () => {
    const values = {
      student: {
        photo: { id: "1", name: "a.jpg", size: 10, mime: "image/jpeg", url: "blob:http://x/1" },
        houseRegFile: { id: "2", name: "b.pdf", size: 10, mime: "application/pdf", url: "https://api/x" },
        name: { firstName: "สมชาย" },
      },
      other: { birthCertFile: { id: "3", name: "c.pdf", size: 1, mime: "application/pdf" } },
    };
    const result = stripDeadFiles(values);
    assert.deepEqual(result.clearedPaths, ["student.photo"]);
    assert.equal(result.values.student.photo, null);
    assert.deepEqual(result.values.student.houseRegFile, values.student.houseRegFile);
    assert.deepEqual(result.values.other.birthCertFile, values.other.birthCertFile);
    assert.equal(result.values.student.name.firstName, "สมชาย");
    // ไม่แก้ค่าเดิม
    assert.notEqual(values.student.photo, null);
  });
});
