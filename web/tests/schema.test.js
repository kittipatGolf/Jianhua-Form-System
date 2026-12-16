import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createDefaultApplicationSchema, normalizeFormSchema, schemaFields, schemaOrder, sectionFields, sectionItems, validateFormSchema } from "../assets/js/form-engine/schema.js";

const field = (id) => ({ id, type: "short-text", label: id, settings: {} });

describe("section.items", () => {
  test("ข้อมูลรุ่นเก่า (fields + groups) → items: ช่องก่อน แล้วตามด้วย Group", () => {
    const legacy = { id: "s1", title: "S", fields: [field("a")], groups: [{ id: "g1", title: "G", fields: [field("b")] }] };
    assert.deepEqual(sectionItems(legacy).map((item) => item.id), ["a", "g1"]);
    assert.equal(sectionItems(legacy)[1].kind, "group");
    assert.deepEqual(sectionFields(legacy).map((item) => item.id), ["a", "b"]);
  });

  test("normalizeFormSchema แปลงในตัว และลบ fields/groups เดิม", () => {
    const schema = { steps: [{ id: "x", title: "X", sections: [{ id: "s1", title: "S", fields: [field("a")], groups: [{ id: "g1", title: "G", fields: [field("b")] }] }] }] };
    normalizeFormSchema(schema);
    const section = schema.steps[0].sections[0];
    assert.deepEqual(section.items.map((item) => item.id), ["a", "g1"]);
    assert.equal("fields" in section, false);
    assert.equal("groups" in section, false);
  });

  test("ลำดับช่องใน items (Group อยู่ก่อนช่องได้) ใช้กับลำดับเงื่อนไขด้วย", () => {
    const schema = { id: "f", name: "F", steps: [{ id: "x", title: "X", sections: [{ id: "s1", title: "S", items: [{ kind: "group", id: "g1", title: "G", fields: [field("b")] }, field("a")] }] }] };
    assert.deepEqual(schemaFields(schema).map((item) => item.id), ["b", "a"]);
    const order = schemaOrder(schema);
    assert.ok(order.get("b") < order.get("a"));
    assert.equal(validateFormSchema(schema).valid, true);
  });

  test("ฟอร์มตั้งต้นใช้ items และผ่านการตรวจ", () => {
    const schema = createDefaultApplicationSchema();
    assert.ok(schema.steps[0].sections.every((section) => Array.isArray(section.items)));
    assert.equal(validateFormSchema(schema).valid, true);
  });
});
